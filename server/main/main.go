package main

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

func main() {

	err := godotenv.Load()

	if err != nil {
		log.Fatal(err)
	}

	DBConfig := dbConfig{
		addr:           os.Getenv("DATABASE_URI"),
		maxOpenConnecs: 10,
		maxIdleConnecs: 10,
		maxIdleTime:    "15m",
	}
	cnfg := Config{
		addr:     os.Getenv("PORT"),
		dbConfig: DBConfig,
	}

	app := application{
		config: cnfg,
	}

	mux := app.Mount()

	log.Printf("Server started on port %s", cnfg.addr)

	err = app.Run(mux)

	if err != nil {
		log.Println(err)
	}

}
