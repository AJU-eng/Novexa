package repository

import (
	"context"
	"log"
	"myapp/entities"
)

type PostgresEmpEmgRepo struct {
	db DBTX
}

func NewEmpEmgRepository(db DBTX) *PostgresEmpEmgRepo {
	return &PostgresEmpEmgRepo{
		db: db,
	}
}

type EmpEmgRepository interface {
	Create(ctx context.Context, emgContact entities.EmgContact) error
	Get(ctx context.Context, emp_id string) (entities.EmgContact, error)
}

func (emg_repo *PostgresEmpEmgRepo) Create(ctx context.Context, emgContact entities.EmgContact) error {
	query := `insert into emergency_contacts (
	emp_id,
	emg_contact_name,
	emg_contact_number,
	alternate_phone_no,
	blood_group,
	nationality) values($1,$2,$3,$4,$5,$6)`

	_, err := emg_repo.db.ExecContext(ctx, query,
		emgContact.EmpId,
		emgContact.Emg_contact_name,
		emgContact.Emg_contact_number,
		emgContact.Alt_phoneNumber,
		emgContact.BloodGroup,
		emgContact.Nationality)

	if err != nil {
		log.Println(err, "here is the error")
		return err
	}

	return nil
}

func (emg_repo *PostgresEmpEmgRepo) Get(ctx context.Context, emp_id string) (entities.EmgContact, error) {
	query := `select emg_contact_name,emg_contact_number,alternate_phone_no,blood_group,nationality from emergency_contacts where emp_id=$1`

	row := emg_repo.db.QueryRowContext(ctx, query, emp_id)

	var emg_contact entities.EmgContact

	err := row.Scan(
		&emg_contact.Emg_contact_name,
		&emg_contact.Emg_contact_number,
		&emg_contact.Alt_phoneNumber,
		&emg_contact.BloodGroup,
		&emg_contact.Nationality,
	)

	if err != nil {
		log.Println(err, "here is the error")
		return entities.EmgContact{}, err
	}

	return emg_contact, nil
}
