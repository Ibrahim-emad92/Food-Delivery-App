package dto

type RestaurantDaysRequest struct {
	RestaurantID string `validate:"required"`
	From         string `validate:"required,datetime=2006-01-02"`
	To           string `validate:"required,datetime=2006-01-02"`
}
