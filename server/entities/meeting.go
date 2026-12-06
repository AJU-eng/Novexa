package entities

type CreateMeeting struct {
	ClientID     string `json:"client_id"`
	Title        string `json:"title"`
	Meeting_Type string `json:"meeting_type"`
	Meeting_Date string `json:"meeting_date"`
	Location     string `json:"location"`
	Status       string `json:"status"`
}
