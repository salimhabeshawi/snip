package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestVisitorsCanCreateAShortLink(t *testing.T) {
	client := tests.New(t)

	client.Post("/links", url.Values{"url": {"https://laravel.com/go/docs"}}).
		AssertRedirect("/")

	client.AssertDatabaseHas("links", db.Values{"url": "https://laravel.com/go/docs"})
}

func TestCreatingALinkRequiresAValidURL(t *testing.T) {
	client := tests.New(t)

	client.From("/").
		Post("/links", url.Values{"url": {"not-a-url"}}).
		AssertRedirectBackWithErrors("url")

	client.AssertDatabaseCount("links", 0)
}

func TestVisitingAShortLinkRedirectsAndCountsTheClick(t *testing.T) {
	client := tests.New(t)
	link := client.Create(factories.Link)

	client.Get("/" + link.Code).AssertRedirect(link.URL)

	updated, err := model.Find[models.Link](client.Context(), link.ID)
	if err != nil {
		t.Fatal(err)
	}

	if updated.Clicks != 1 {
		t.Fatalf("expected 1 click, got %d", updated.Clicks)
	}
}

func TestLinksCanBeDeleted(t *testing.T) {
	client := tests.New(t)
	link := client.Create(factories.Link)

	client.From("/").
		Delete(fmt.Sprintf("/links/%d", link.ID)).
		AssertRedirectBack()

	client.AssertModelMissing(&link)
}
