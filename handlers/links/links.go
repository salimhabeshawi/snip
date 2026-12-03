package links

import (
	"crypto/rand"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/urls"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

const alphabet = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"

type NewLink struct {
	URL string `json:"url"`
}

func (f *NewLink) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.URL, rule.Required, rule.URL, rule.Max(2048)),
	)
}

type LinkView struct {
	ID        int64     `json:"id"`
	Code      string    `json:"code"`
	URL       string    `json:"url"`
	Clicks    int64     `json:"clicks"`
	ShortURL  string    `json:"short_url"`
	CreatedAt time.Time `json:"created_at"`
}

func Index(r *web.Request) *web.Response {
	stored, err := model.Query[models.Link]().Latest("created_at").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	links := make([]LinkView, len(stored))
	for i, link := range stored {
		links[i] = LinkView{
			ID:        link.ID,
			Code:      link.Code,
			URL:       link.URL,
			Clicks:    link.Clicks,
			ShortURL:  shortURL(r, link.Code),
			CreatedAt: link.CreatedAt,
		}
	}

	return inertia.Render("Links/Index", inertia.Props{"links": links})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[NewLink]()
	if err != nil {
		return web.Fail(err)
	}

	link := models.Link{URL: form.URL}
	for range 5 {
		link.Code = newCode()
		err = model.Create(r, &link)
		if err == nil {
			break
		}
		if !db.IsUniqueViolation(err) {
			return web.Fail(err)
		}
	}
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Short link ready!")

	return web.Redirect("/")
}

func Destroy(r *web.Request) *web.Response {
	link, err := model.FromRoute[models.Link](r, "link")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &link); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Link removed.")

	return web.Back()
}

func newCode() string {
	b := make([]byte, 7)
	_, _ = rand.Read(b)

	for i := range b {
		b[i] = alphabet[int(b[i])%len(alphabet)]
	}

	return string(b)
}

func shortURL(r *web.Request, code string) string {
	link, err := urls.Route(r, "links.redirect", "code", code)
	if err != nil {
		return "/" + code
	}

	return link
}
