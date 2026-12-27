package analytics

import apperr "quickbite/analytics-service/lib/errors"

var ErrInvalidDateRange = apperr.New("ANALYTICS_INVALID_DATE_RANGE", 400, "from must be on or before to")
var ErrInvalidRestaurantID = apperr.New("VALIDATION_ERROR", 400, "restaurantId must be a positive integer")
