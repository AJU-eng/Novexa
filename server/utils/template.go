package utils

import (
	"bytes"
	"fmt"
	"html/template"
)

type WelcomeEmailData struct {
	CompanyName    string
	CompanyTagline string

	EmployeeName string
	Department   string

	OfficialEmail     string
	TemporaryPassword string

	LoginURL string

	BannerImage  string
	SystemStatus string

	SupportURL       string
	KnowledgeBaseURL string
	ComplianceURL    string

	Year       int
	FooterText string
}

type ClientWelcomeEmailData struct {
	ClientID          string
	TemporaryPassword string
}

func ParseWelcomeTemplate(data WelcomeEmailData) (string, error) {

	tmpl, err := template.ParseFiles("templates/email-template.html")
	if err != nil {
		return "", err
	}

	var body bytes.Buffer

	err = tmpl.Execute(&body, data)
	if err != nil {
		return "", err
	}

	return body.String(), nil
}
func ParseClientTemplate(data ClientWelcomeEmailData) (string, error) {

	tmpl, err := template.ParseFiles("templates/client-welcome.html")
	if err != nil {
		return "", fmt.Errorf("failed to parse client email template: %w", err)
	}

	var body bytes.Buffer

	err = tmpl.ExecuteTemplate(
		&body,
		"client-welcome.html",
		data,
	)
	if err != nil {
		return "", fmt.Errorf("failed to execute client email template: %w", err)
	}

	return body.String(), nil
}
