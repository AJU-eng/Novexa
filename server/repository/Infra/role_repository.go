package repository

import (
	"context"
	"database/sql"
	"log"
	"myapp/entities"
)

type PostgresRoleRepo struct {
	db *sql.DB
}

func NewRoleRepository(db *sql.DB) *PostgresRoleRepo {
	return &PostgresRoleRepo{
		db: db,
	}
}

type RoleRepository interface {
	Create(ctx context.Context, role entities.Designations) error
	Read(ctx context.Context) ([]entities.Designations, error)
	Update(ctx context.Context, role entities.Designations) error
	Delete(ctx context.Context, role_id string) error
	GetRole(ctx context.Context, role_id string) (entities.Designations, error)
	GetDesByDept(ctx context.Context, department_id string) ([]entities.Designations, error)
}

func (role_repo *PostgresRoleRepo) Create(ctx context.Context, role entities.Designations) error {
	query := `insert into designations (name,department_id) values($1,$2)`
	_, err := role_repo.db.ExecContext(ctx, query, role.Name, role.DepartmentID)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (role_repo *PostgresRoleRepo) Read(ctx context.Context) ([]entities.Designations, error) {
	query := `select id,name from designations`

	row, err := role_repo.db.QueryContext(ctx, query)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	var designations []entities.Designations

	for row.Next() {

		var designation entities.Designations

		err := row.Scan(
			&designation.Id,
			&designation.Name,
		)

		if err != nil {
			log.Println(err)
			return nil, err
		}

		designations = append(designations, designation)
	}

	return designations, nil

}

func (role_repo *PostgresRoleRepo) GetDesByDept(ctx context.Context, department_id string) ([]entities.Designations, error) {
	query := `select id,name from designations where department_id=$1`

	rows, err := role_repo.db.QueryContext(ctx, query, department_id)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	var desingations []entities.Designations

	for rows.Next() {
		var desingation entities.Designations

		err := rows.Scan(
			&desingation.Id,
			&desingation.Name,
		)

		if err != nil {
			log.Println(err)
			return nil, err
		}

		desingations = append(desingations, desingation)
	}

	err = rows.Err()

	if err != nil {
		return nil, err
	}

	return desingations, nil

}

func (role_repo *PostgresRoleRepo) Update(ctx context.Context, role entities.Designations) error {
	query := `UPDATE designations SET name = $1 WHERE id = $2;`
	_, err := role_repo.db.ExecContext(ctx, query, role.Name, role.Id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (role_repo *PostgresRoleRepo) Delete(ctx context.Context, role_id string) error {
	query := `Delete from designations  WHERE id = $1;`
	_, err := role_repo.db.ExecContext(ctx, query, role_id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (role_repo *PostgresRoleRepo) GetRole(ctx context.Context, role_id string) (entities.Designations, error) {
	query := `select id,name from designations where id=$1;`

	row := role_repo.db.QueryRowContext(ctx, query, role_id)

	var role entities.Designations

	err := row.Scan(&role.Id, &role.Name)

	if err != nil {
		log.Println(err)
		return entities.Designations{}, err
	}

	return role, nil

}
