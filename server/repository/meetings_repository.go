package repository

import (
	"context"
	"database/sql"
	"myapp/entities"
)

type PostgresMeetingsRepo struct {
	db *sql.DB
}

func NewMeetingsRepository(db *sql.DB) *PostgresMeetingsRepo {
	return &PostgresMeetingsRepo{
		db: db,
	}
}

type MeetingRepository interface {
	Create(ctx context.Context, meeting entities.CreateMeeting) error
}

// func (meeting_repo *PostgresMeetingsRepo) Create(ctx context.Context, meeting entities.CreateMeeting) error {
// 	query := `insert into meetings(client_id,title,meeting_type,meeting_date,location,status) values(
// 	$1,$2,$3,$4,$5,$6)`

// 	_, err := meeting_repo.db.ExecContext(ctx, query, meeting.ClientID, meeting.Title, meeting.Meeting_Type, meeting.Meeting_Date, meeting.Location, meeting.Status)

// 	if err != nil {
// 		log.Println(err)
// 		return err
// 	}

// }
