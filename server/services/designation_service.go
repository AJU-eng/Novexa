package services

import (
	"context"
	"myapp/entities"
	repository "myapp/repository/Infra"
)

type RoleServices struct {
	repo repository.RoleRepository
}

func NewRoleServices(repo repository.RoleRepository) *RoleServices {
	return &RoleServices{
		repo: repo,
	}
}

func (designation_services *RoleServices) CreateRoleServices(ctx context.Context, role entities.Designations) (string, error) {
	err := designation_services.repo.Create(ctx, role)
	if err != nil {
		return "", err
	}

	return "user role created", nil
}

func (designation_services *RoleServices) ReadRoleServices(ctx context.Context) ([]entities.Designations, error) {
	data, err := designation_services.repo.Read(ctx)

	if err != nil {
		return nil, err
	}

	return data, nil

}

func (designation_services *RoleServices) UpdateRoleServices(ctx context.Context, role entities.Designations) (string, error) {
	err := designation_services.repo.Update(ctx, role)

	if err != nil {
		return "", err
	}

	return "designation updated", nil
}

func (designation_services *RoleServices) DeleteRoleServices(ctx context.Context, role_id string) (string, error) {
	err := designation_services.repo.Delete(ctx, role_id)

	if err != nil {
		return "", err
	}

	return "designation deleted", nil
}

func (designation_services *RoleServices) GetRoleServices(ctx context.Context, role_id string) (entities.Designations, error) {
	return designation_services.repo.GetRole(ctx, role_id)
}

func (designation_services *RoleServices) GetDesByDeptServices(ctx context.Context, dept_id string) ([]entities.Designations, error) {
	return designation_services.repo.GetDesByDept(ctx, dept_id)
}
