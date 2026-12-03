package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Link = factory.New(func(fake *factory.Faker) models.Link {
	return models.Link{
		Code: fake.Unique().Alphanumeric(7),
		URL:  fake.URL(),
	}
})
