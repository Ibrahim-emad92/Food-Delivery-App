package coreclient

type Envelope struct {
	Data struct {
		Permissions []string `json:"permissions"`
	} `json:"data"`
}
