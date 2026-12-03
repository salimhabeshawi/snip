package linkvisits

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	link, err := model.FromRouteBy[models.Link](r, "code", "code")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Increment(r, &link, "clicks", 1); err != nil {
		return web.Fail(err)
	}

	return web.Redirect(link.URL)
}
