package services

import (
	"context"
	"crypto/rand"
	"log"
	"math/big"
	"myapp/entities"
	"myapp/repository"
	"myapp/utils"

	"golang.org/x/crypto/bcrypt"
)

type LeadServices struct {
	repo repository.LeadRepository
}

func NewLeadServices(repo repository.LeadRepository) *LeadServices {
	return &LeadServices{
		repo: repo,
	}
}

func generateRandomPassword(length int) (string, error) {
	const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%"

	result := make([]byte, length)

	for i := range result {
		n, err := rand.Int(rand.Reader, big.NewInt(int64(len(chars))))
		if err != nil {
			return "", err
		}

		result[i] = chars[n.Int64()]
	}

	return string(result), nil
}

func (customer_service *LeadServices) LeadConversionService(ctx context.Context, client entities.Client) (string, error) {
	password, err := generateRandomPassword(4)

	if err != nil {
		return "", err
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)

	if err != nil {
		return "", err
	}

	client.Password = string(hashed)

	client_id, err := customer_service.repo.Create(ctx, client)

	if err != nil {
		return "", err
	}

	body, err := utils.ParseClientTemplate(
		utils.ClientWelcomeEmailData{
			ClientID:          client_id,
			TemporaryPassword: password,
		})

	if err != nil {
		log.Println(err)
		return "", err
	}

	err = utils.SendEmail(
		client.Email,
		"Welcome to Novexa IT Solutions",
		body,
	)

	if err != nil {
		log.Println(err)
		return "", err
	}

	return "customer created", nil
}

func (customer_service *LeadServices) ReadAllService(ctx context.Context) ([]entities.GetCustomerList, error) {
	data, err := customer_service.repo.ReadAll(ctx)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	return data, nil
}

func (customer_service *LeadServices) LoginService(ctx context.Context, login_cred entities.LoginClient) (string, string, string, error) {
	password, err := customer_service.repo.Login(ctx, login_cred.ClientID)

	if err != nil {
		return "", "", "", err
	}

	err = bcrypt.CompareHashAndPassword([]byte(password), []byte(login_cred.Password))

	if err != nil {
		return "", "", "", err
	}

	access_token, refresh_token, err := utils.GenerateTokens(login_cred.ClientID, "Client")

	if err != nil {
		return "", "", "", err
	}

	return access_token, refresh_token, "Client logined", nil

}

func (customer_service *LeadServices) ReadService(ctx context.Context, customer_id string) (entities.GetCustomer, error) {
	data, err := customer_service.repo.Read(ctx, customer_id)

	if err != nil {
		return entities.GetCustomer{}, err
	}

	return data, nil
}

func (customer_service *LeadServices) UpdateService(ctx context.Context, client entities.Client) (string, error) {
	err := customer_service.repo.Update(ctx, client)

	if err != nil {
		log.Println(err)
		return "", err
	}

	return "customer updated", nil
}

func (customer_service *LeadServices) DeleteService(ctx context.Context, customer_id string) (string, error) {
	err := customer_service.repo.Delete(ctx, customer_id)

	if err != nil {
		return "", err
	}

	return "customer deleted", nil
}

func (customer_service *LeadServices) CreateContractService(ctx context.Context, contract entities.Contract) (string, error) {
	err := customer_service.repo.CreateContract(ctx, contract)

	if err != nil {
		return "", err
	}

	return "contract created", nil
}

func (customer_service *LeadServices) UpdateContractStatusService(ctx context.Context, update_contract entities.ApproveContract) (string, error) {
	err := customer_service.repo.UpdateContractStatus(ctx, update_contract)

	if err != nil {
		return "", err
	}

	return "contract status changed", nil
}

func (customer_service *LeadServices) UpdateContractService(ctx context.Context, update_contract entities.UpdateContract) (string, error) {
	err := customer_service.repo.UpdateContract(ctx, update_contract)

	if err != nil {
		return "", err
	}

	return "contract updated", nil
}

func (customer_service *LeadServices) ReadContractAllService(ctx context.Context) ([]entities.GetContractAll, error) {
	return customer_service.repo.ReadContracts(ctx)

}

func (customer_service *LeadServices) ReadContractIndService(ctx context.Context, client_id string) ([]entities.GetContractIndividual, error) {
	return customer_service.repo.ReadContractsInd(ctx, client_id)

}

func (customer_service *LeadServices) CreateLeadService(ctx context.Context, lead entities.Lead) (string, error) {
	err := customer_service.repo.CreateLeads(ctx, lead)

	if err != nil {
		return "", err
	}

	return "lead created", err
}

func (customer_service *LeadServices) ReadLeadsService(ctx context.Context) ([]entities.Lead, error) {
	return customer_service.repo.ReadLeads(ctx)
}

func (customer_service *LeadServices) ReadLeadService(ctx context.Context, lead_id string) (entities.Lead, error) {
	return customer_service.repo.ReadLead(ctx, lead_id)
}

func (customer_service *LeadServices) UpdateLeadsService(ctx context.Context, lead entities.Lead) (string, error) {
	err := customer_service.repo.UpdateLeads(ctx, lead)

	if err != nil {
		return "", err
	}

	return "lead updated", err
}

func (customer_service *LeadServices) DeleteLeadsService(ctx context.Context, lead_id string) (string, error) {
	err := customer_service.repo.DeleteLead(ctx, lead_id)

	if err != nil {
		return "", err
	}

	return "lead deleted", nil
}
