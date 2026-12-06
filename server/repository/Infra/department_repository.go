package repository

import (
	"context"
	"database/sql"
	"log"
	"myapp/entities"
)

type PostgresDepartmentRepo struct {
	db *sql.DB
}

func NewDepartmentRepo(db *sql.DB) *PostgresDepartmentRepo {
	return &PostgresDepartmentRepo{
		db: db,
	}
}

type DepartmentRepository interface {
	Create(ctx context.Context, department entities.Department) error
	Read(ctx context.Context) ([]entities.Department, error)
	Update(ctx context.Context, department entities.Department) error
	Delete(ctx context.Context, department_id string) error
	GetDepartment(ctx context.Context, department_id string) (entities.Department, error)
}

func (department_repo *PostgresDepartmentRepo) Create(ctx context.Context, department entities.Department) error {
	query := `insert into departments (name) values($1)`

	_, err := department_repo.db.ExecContext(ctx, query, department.Name)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil

}
func (department_repo *PostgresDepartmentRepo) Read(ctx context.Context) ([]entities.Department, error) {
	query := `select id,name from departments`

	row, err := department_repo.db.QueryContext(ctx, query)

	if err != nil {
		log.Println(err)
		return nil, err
	}
	var departments []entities.Department

	for row.Next() {
		var department entities.Department

		err := row.Scan(
			&department.Id,
			&department.Name,
		)

		if err != nil {
			log.Println(err)
			return nil, err
		}

		departments = append(departments, department)
	}

	return departments, nil

}

func (department_repo *PostgresDepartmentRepo) Update(ctx context.Context, department entities.Department) error {
	query := `UPDATE departments SET name = $1 WHERE id = $2;`

	_, err := department_repo.db.ExecContext(ctx, query, department.Name, department.Id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil

}
func (department_repo *PostgresDepartmentRepo) Delete(ctx context.Context, department_id string) error {
	query := `DELETE FROM departments WHERE id = $1;`

	_, err := department_repo.db.ExecContext(ctx, query, department_id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil

}

func (role_repo *PostgresDepartmentRepo) GetDepartment(ctx context.Context, department_id string) (entities.Department, error) {
	query := `select id,name from departments where id=$1;`

	row := role_repo.db.QueryRowContext(ctx, query, department_id)

	var role entities.Department

	err := row.Scan(&role.Id, &role.Name)

	if err != nil {
		log.Println(err)
		return entities.Department{}, err
	}

	return role, nil

}
