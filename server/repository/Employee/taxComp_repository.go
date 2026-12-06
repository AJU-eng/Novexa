package repository

import (
	"context"
	"log"
	"myapp/entities"
)

type PostgresTaxCompRepo struct {
	db DBTX
}

func NewTaxCompRepository(tx DBTX) *PostgresTaxCompRepo {
	return &PostgresTaxCompRepo{
		db: tx,
	}
}

type TaxCompRepository interface {
	Create(ctx context.Context, taxComp entities.TaxComp) error
	Read(ctx context.Context, emp_id string) (entities.TaxComp, error)
	Update(ctx context.Context, emp_tax entities.TaxComp) error
}

func (taxComp_repo *PostgresTaxCompRepo) Create(ctx context.Context, taxComp entities.TaxComp) error {
	query := `insert into tax_compliance (emp_id,uan_no,esic_no) values($1,$2,$3)`

	_, err := taxComp_repo.db.ExecContext(ctx, query, taxComp.EmpId, taxComp.Uan_no, taxComp.Esic_no)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (taxComp_repo *PostgresTaxCompRepo) Read(ctx context.Context, emp_id string) (entities.TaxComp, error) {
	query := `select id,uan_no,esic_no from tax_compliance where emp_id=$1`

	row := taxComp_repo.db.QueryRowContext(ctx, query, emp_id)

	var empTax entities.TaxComp

	err := row.Scan(
		&empTax.Id,
		&empTax.Uan_no,
		&empTax.Esic_no,
	)

	if err != nil {
		log.Println(err)
		return entities.TaxComp{}, nil
	}

	return empTax, nil
}

func (taxComp_repo *PostgresTaxCompRepo) Update(ctx context.Context, emp_tax entities.TaxComp) error {
	query := `update  tax_compliance set uan_no=$1,esic_no=$2 where emp_id=$3 and id=$4`

	_, err := taxComp_repo.db.ExecContext(ctx, query, emp_tax.Uan_no, emp_tax.Esic_no, emp_tax.EmpId, emp_tax.Id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}
