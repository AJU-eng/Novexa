package repository

import (
	"context"
	"log"
	"myapp/entities"
)

type PostgresEmpBankRepo struct {
	db DBTX
}

func NewEmpBankRepository(db DBTX) *PostgresEmpBankRepo {
	return &PostgresEmpBankRepo{
		db: db,
	}
}

type EmpBankRepistory interface {
	Create(ctx context.Context, empBank entities.EmpBank) error
	Read(ctx context.Context, emp_id string) (entities.EmpBank, error)
	Update(ctx context.Context, emp_bank entities.EmpBank) error
}

func (empBank_repo *PostgresEmpBankRepo) Create(ctx context.Context, empBank entities.EmpBank) error {
	query := `insert into bank_details (emp_id,acc_no,ifsc_code,bank_name,account_type) values($1,$2,$3,$4,$5)`

	_, err := empBank_repo.db.ExecContext(ctx, query,
		empBank.Emp_id,
		empBank.Acc_no,
		empBank.Ifsc_code,
		empBank.Bank_name,
		empBank.Acc_type)

	if err != nil {
		return err
	}

	return nil
}

func (empBank_repo *PostgresEmpBankRepo) Read(ctx context.Context, emp_id string) (entities.EmpBank, error) {
	query := `select id,acc_no,ifsc_code,bank_name,account_type from bank_details where emp_id=$1 `

	row := empBank_repo.db.QueryRowContext(ctx, query, emp_id)

	var emp_bank entities.EmpBank

	err := row.Scan(
		&emp_bank.Id,
		&emp_bank.Acc_no,
		&emp_bank.Ifsc_code,
		&emp_bank.Bank_name,
		&emp_bank.Acc_type,
	)

	if err != nil {
		log.Println(err)
		return entities.EmpBank{}, err
	}

	return emp_bank, nil
}

func (empBank_repo *PostgresEmpBankRepo) Update(ctx context.Context, emp_bank entities.EmpBank) error {
	query := `update bank_details set acc_no=$1,ifsc_code=$2,bank_name=$3,account_type=$4 where emp_id=$5 and id=$6`

	_, err := empBank_repo.db.ExecContext(ctx, query, emp_bank.Acc_no, emp_bank.Ifsc_code, emp_bank.Bank_name, emp_bank.Acc_type, emp_bank.Emp_id, emp_bank.Id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}
