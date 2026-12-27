package errors

import "net/http"

type AppError struct {
	Code    string
	Status  int
	Message string
	Cause   error
}

func (e *AppError) Error() string {
	if e.Cause != nil {
		return e.Cause.Error()
	}
	return e.Message
}
func New(code string, status int, message string) *AppError {
	return &AppError{Code: code, Status: status, Message: message}
}
func Wrap(err error, code string, status int, message string) *AppError {
	return &AppError{Code: code, Status: status, Message: message, Cause: err}
}

var ErrUnauthenticated = New("UNAUTHENTICATED", http.StatusUnauthorized, "Authentication required")
var ErrForbidden = New("FORBIDDEN", http.StatusForbidden, "Permission denied")
var ErrValidation = New("VALIDATION_ERROR", http.StatusBadRequest, "Request validation failed")
