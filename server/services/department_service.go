package services

import (
	"context"
	"log"
	"myapp/entities"
	repository "myapp/repository/Infra"
)

type DepartmentServices struct {
	repo repository.DepartmentRepository
}

func NewDepartmentServices(repo repository.DepartmentRepository) *DepartmentServices {
	return &DepartmentServices{
		repo: repo,
	}
}

func (department_service *DepartmentServices) CreateDepartmentService(ctx context.Context, department entities.Department) (string, error) {
	err := department_service.repo.Create(ctx, department)

	if err != nil {
		log.Println(err)
		return "", err
	}

	return "department created", nil
}
func (department_service *DepartmentServices) ReadDepartmentService(ctx context.Context) ([]entities.Department, error) {
	data, err := department_service.repo.Read(ctx)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	return data, nil
}

func (department_service *DepartmentServices) UpdateDepartmentService(ctx context.Context, department entities.Department) (string, error) {
	err := department_service.repo.Update(ctx, department)

	if err != nil {
		log.Println(err)
		return "", err
	}

	return "department updated", nil
}

func (department_service *DepartmentServices) DeleteDepartmentService(ctx context.Context, department_id string) (string, error) {
	err := department_service.repo.Delete(ctx, department_id)

	if err != nil {
		log.Println(err)
		return "", err
	}

	return "department deleted", nil
}
func (department_services *DepartmentServices) GetDepartmentServices(ctx context.Context, department_id string) (entities.Department, error) {
	return department_services.repo.GetDepartment(ctx, department_id)
}
