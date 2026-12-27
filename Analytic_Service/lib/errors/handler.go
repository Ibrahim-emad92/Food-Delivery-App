package errors

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
)

type Handler func(http.ResponseWriter, *http.Request) error

func WrapHandler(log *slog.Logger, h Handler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if err := h(w, r); err != nil {
			var ae *AppError
			if !errors.As(err, &ae) {
				log.Error("request failed", "error", err)
				ae = New("INTERNAL_ERROR", 500, "Internal server error")
			}
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(ae.Status)
			_ = json.NewEncoder(w).Encode(map[string]any{"success": false, "error": map[string]string{"code": ae.Code, "message": ae.Message}})
		}
	}
}
