package http

import (
	"encoding/json"
	"net/http"
)

func SendSuccess(w http.ResponseWriter, data any) {
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]any{"success": true, "data": data})
}
func SendPaginated(w http.ResponseWriter, data any) { SendSuccess(w, data) }
