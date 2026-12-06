package repository

import (
	"context"
	"log"
	"myapp/entities"
)

type PostgresEmpDocRepo struct {
	db DBTX
}

func NewEmpDocRepository(db DBTX) *PostgresEmpDocRepo {
	return &PostgresEmpDocRepo{
		db: db,
	}
}

type EmpDocRepository interface {
	Create(ctx context.Context, empDoc entities.EmpDocu) error
	Read(ctx context.Context, emp_id string) ([]entities.EmpDocu, error)
	Update(ctx context.Context, empDoc entities.EmpDocu) error
}

func (emp_doc *PostgresEmpDocRepo) Create(ctx context.Context, empDoc entities.EmpDocu) error {
	query := `insert into employee_documents (employee_id,document_type,file_url) values($1,$2,$3)`

	_, err := emp_doc.db.ExecContext(ctx, query, empDoc.EmpId, empDoc.DocType, empDoc.FileUrl)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (emp_doc *PostgresEmpDocRepo) Read(ctx context.Context, emp_id string) ([]entities.EmpDocu, error) {
	query := `select document_type,file_url from employee_documents where employee_id=$1`

	rows, err := emp_doc.db.QueryContext(ctx, query, emp_id)

	if err != nil {
		log.Println(err)
	}

	var empDocs []entities.EmpDocu

	for rows.Next() {
		var empDoc entities.EmpDocu

		err := rows.Scan(
			&empDoc.DocType,
			&empDoc.FileUrl,
		)

		if err != nil {
			log.Println(err)
			return nil, err
		}

		empDocs = append(empDocs, empDoc)
	}

	return empDocs, nil
}

func (emp_doc *PostgresEmpDocRepo) Update(ctx context.Context, empDoc entities.EmpDocu) error {
	query := `update employee_documents set document_type=$1,file_url=$2 where employee_id=$3 and id =$4`

	_, err := emp_doc.db.ExecContext(ctx, query, empDoc.DocType, empDoc.FileUrl, empDoc.EmpId, empDoc.Id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}
