package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/links"
	"app/handlers/linkvisits"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", links.Index).Name("home")
	route.Post("/links", links.Store).Name("links.store")
	route.Delete("/links/{link}", links.Destroy).Name("links.destroy")

	route.Get("/{code}", linkvisits.Store).
		Name("links.redirect").
		Where("code", routing.Matches(`[A-Za-z0-9]{4,12}`))

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
