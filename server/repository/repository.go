package repository

import (
	"context"
	"database/sql"
	"log"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
)

func New(addr string, maxOpenConnecs, maxIdleConnecs int, maxIdleTime string) (*sql.DB, error) {
	db, err := sql.Open("pgx", addr)
	// db, err := sql.Open("pgx", addr+"?default_query_exec_mode=simple_protocol")
	if err != nil {
		log.Println(err)
		return nil, err
	}

	duration, err := time.ParseDuration(maxIdleTime)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	db.SetMaxOpenConns(maxOpenConnecs)
	db.SetMaxIdleConns(maxIdleConnecs)
	db.SetConnMaxIdleTime(duration)

	context, cancel := context.WithTimeout(context.Background(), duration)

	defer cancel()

	err = db.PingContext(context)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	return db, nil
}
