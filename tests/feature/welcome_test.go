package feature_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestTheShortlyPageRenders(t *testing.T) {
	client := tests.New(t)
	link := client.Create(factories.Link)

	client.Get("/").
		AssertOK().
		AssertInertia("Links/Index").
		AssertProp("links.0.code", link.Code).
		AssertProp("links.0.url", link.URL)
}
