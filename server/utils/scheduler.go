package utils

import (
	"context"
	"database/sql"
	"log"

	"github.com/robfig/cron/v3"
)

func StartCron(db *sql.DB) {

	c := cron.New()

	_, err := c.AddFunc("0 0 * * *", func() {
		tx, err := db.BeginTx(context.Background(), nil)

		if err != nil {
			return
		}

		defer tx.Rollback()

		_, err = tx.ExecContext(context.Background(), `
    UPDATE employees
    SET status = 'Leave'
    WHERE id IN (
        SELECT employee_id
        FROM leaves
        WHERE status = 'APPROVED'
          AND CURRENT_DATE BETWEEN from_date AND to_date
    )
`)

		if err != nil {
			return
		}

		_, err = tx.ExecContext(context.Background(), `
    UPDATE employees
    SET status = 'Active'
    WHERE status = 'Leave'
      AND id NOT IN (
          SELECT employee_id
          FROM leaves
          WHERE status = 'APPROVED'
            AND CURRENT_DATE BETWEEN from_date AND to_date
      )
`)

		if err != nil {
			return
		}

		tx.Commit()
	})

	if err != nil {
		log.Println("Failed to register cron:", err)
		return
	}

	c.Start()
	log.Println("Cron scheduler started")
}
