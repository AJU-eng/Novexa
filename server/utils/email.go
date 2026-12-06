package utils

import (
	"log"
	"os"

	"gopkg.in/mail.v2"
)

func SendEmail(to, subject, body string) error {

	m := mail.NewMessage()

	m.SetHeader("From", os.Getenv("EMAIL"))
	m.SetHeader("To", to)
	m.SetHeader("Subject", subject)

	m.SetBody("text/html", body)

	log.Println("EMAIL:", os.Getenv("EMAIL"))
	log.Println("APP_PASSWORD length:", len(os.Getenv("APP_PASSWORD")))

	d := mail.NewDialer(
		"smtp.gmail.com",
		587,
		os.Getenv("EMAIL"),
		os.Getenv("APP_PASSWORD"),
	)

	return d.DialAndSend(m)
}
