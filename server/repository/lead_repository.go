package repository

import (
	"context"
	"database/sql"
	"fmt"
	"log"

	"crypto/rand"
	"math/big"
	"myapp/entities"
)

type PostgresLeadRepo struct {
	db *sql.DB
}

func NewLeadRepository(db *sql.DB) *PostgresLeadRepo {
	return &PostgresLeadRepo{
		db: db,
	}
}

type LeadRepository interface {

	// =========================
	// CLIENT
	// =========================

	Create(ctx context.Context, client entities.Client) (string, error)
	ReadAll(ctx context.Context) ([]entities.GetCustomerList, error)
	Read(ctx context.Context, clientID string) (entities.GetCustomer, error)
	Update(ctx context.Context, client entities.Client) error
	Delete(ctx context.Context, clientID string) error
	Login(ctx context.Context, client_id string) (string, error)

	// =========================
	// CONTRACT
	// =========================

	CreateContract(ctx context.Context, contract entities.Contract) error
	UpdateContractStatus(
		ctx context.Context,
		updateContract entities.ApproveContract,
	) error

	ReadContracts(
		ctx context.Context,
	) ([]entities.GetContractAll, error)

	ReadContractsInd(
		ctx context.Context,
		clientID string,
	) ([]entities.GetContractIndividual, error)

	UpdateContract(
		ctx context.Context,
		contract entities.UpdateContract,
	) error

	// =========================
	// LEADS
	// =========================

	CreateLeads(
		ctx context.Context,
		lead entities.Lead,
	) error

	UpdateLeads(
		ctx context.Context,
		lead entities.Lead,
	) error

	ReadLeads(
		ctx context.Context,
	) ([]entities.Lead, error)

	ReadLead(
		ctx context.Context,
		leadID string,
	) (entities.Lead, error)

	DeleteLead(
		ctx context.Context,
		leadID string,
	) error
}

func GenerateUniqueClientID(db *sql.DB) (string, error) {

	const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

	for {
		b := make([]byte, 8)

		for i := range b {
			n, err := rand.Int(rand.Reader, big.NewInt(int64(len(charset))))
			if err != nil {
				return "", err
			}

			b[i] = charset[n.Int64()]
		}

		clientID := "CLT" + string(b)

		var exists bool

		err := db.QueryRow(
			`SELECT EXISTS(
				SELECT 1 FROM clients WHERE id = $1
			)`,
			clientID,
		).Scan(&exists)

		if err != nil {
			return "", err
		}

		if !exists {
			return clientID, nil
		}
	}
}

func (customerRepo *PostgresLeadRepo) Create(
	ctx context.Context,
	client entities.Client,
) (string, error) {

	tx, err := customerRepo.db.BeginTx(ctx, nil)

	if err != nil {
		return "", err
	}

	defer tx.Rollback()

	clientID, err := GenerateUniqueClientID(customerRepo.db)

	if err != nil {
		log.Println("Generate client ID error:", err)
		return "", err
	}

	log.Printf("clientID: %v", clientID)
	log.Printf("leadID: %v", client.LeadID)

	log.Printf("PAN: %v", client.PAN)
	log.Printf("GSTIN: %v", client.GSTIN)
	log.Printf("BillingAddress: %v", client.BillingAddress)
	log.Printf("State: %v", client.State)
	log.Printf("District: %v", client.District)
	log.Printf("Pincode: %v", client.Pincode)
	log.Printf("GSTRegistrationType: %v", client.GSTRegistrationType)

	log.Printf("ContractStartDate: %v", client.ContractStartDate)
	log.Printf("ContractEndDate: %v", client.ContractEndDate)
	log.Printf("ContractValue: %v", client.ContractValue)
	log.Printf("BillingCycle: %v", client.BillingCycle)
	log.Printf("PaymentTerms: %v", client.PaymentTerms)
	log.Printf("RenewalDate: %v", client.RenewalDate)
	log.Printf("CustomerStatus: %v", client.CustomerStatus)

	query := `
		INSERT INTO clients (
			id,
			lead_id,
			pan,
			gstin,
			billing_address,
			state,
			district,
			pincode,
			gst_registration_type,
			contract_start_date,
			contract_end_date,
			contract_value,
			billing_cycle,
			payment_terms,
			renewal_date,
			customer_status,
			password
		)
		VALUES (
			$1,
			$2,
			$3,
			$4,
			$5,
			$6,
			$7,
			$8,
			$9,
			$10,
			$11,
			$12,
			$13,
			$14,
			$15,
			$16,
			$17
		)
	`

	_, err = tx.ExecContext(
		ctx,
		query,

		clientID,
		client.LeadID,

		client.PAN,
		client.GSTIN,
		client.BillingAddress,
		client.State,
		client.District,
		client.Pincode,
		client.GSTRegistrationType,

		client.ContractStartDate,
		client.ContractEndDate,
		client.ContractValue,
		client.BillingCycle,
		client.PaymentTerms,
		client.RenewalDate,
		client.CustomerStatus,
		client.Password,
	)

	if err != nil {
		log.Println("Create client error:", err)
		return "", err
	}

	updateStatsQuery := `update leads set status='CONVERTED' where id=$1`

	_, err = tx.ExecContext(ctx, updateStatsQuery, client.LeadID)

	if err != nil {
		return "", err
	}

	err = tx.Commit()

	if err != nil {
		return "", nil
	}

	log.Println("Client created:", clientID)

	return clientID, nil
}

// ============================================================
// READ ALL CLIENTS
// ============================================================

func (customerRepo *PostgresLeadRepo) ReadAll(
	ctx context.Context,
) ([]entities.GetCustomerList, error) {

	query := `
		SELECT
			c.id,
			l.name,
			l.institution,
			l.institution_type,
			l.email,
			l.phone_no,
			c.contract_value,
			c.billing_cycle,
			c.renewal_date,
			c.contract_start_date,
			c.customer_status
		FROM clients c
		JOIN leads l
			ON l.id = c.lead_id
		ORDER BY c.created_at DESC
	`

	rows, err := customerRepo.db.QueryContext(ctx, query)
	if err != nil {
		log.Println("Read clients error:", err)
		return nil, err
	}

	defer rows.Close()

	var clients []entities.GetCustomerList

	for rows.Next() {

		var customer entities.GetCustomerList

		err := rows.Scan(
			&customer.ID,
			&customer.Name,
			&customer.Institution,
			&customer.InstitutionType,
			&customer.Email,
			&customer.Phone,
			&customer.ContractValue,
			&customer.BillingCycle,
			&customer.ContractStartDate,
			&customer.RenewalDate,
			&customer.Status,
		)

		if err != nil {
			log.Println("Scan client error:", err)
			return nil, err
		}

		clients = append(clients, customer)
	}

	if err := rows.Err(); err != nil {
		log.Println("Read clients rows error:", err)
		return nil, err
	}

	return clients, nil
}

func (customerRepo *PostgresLeadRepo) Login(ctx context.Context, client_id string) (string, error) {
	log.Println(client_id)
	query := `select password from clients where id=$1`

	row := customerRepo.db.QueryRowContext(ctx, query, client_id)

	var password string

	err := row.Scan(&password)

	if err != nil {
		log.Println(err)
		return "", err
	}

	return password, nil
}

func (customerRepo *PostgresLeadRepo) Read(
	ctx context.Context,
	clientID string,
) (entities.GetCustomer, error) {

	query := `

    SELECT
        c.id,
        c.lead_id,

        l.name,
        l.institution,
        l.institution_type,
        l.email,
        l.phone_no,

        c.pan,
        c.gstin,
        c.billing_address,
        c.state,
        c.district,
        c.pincode,
        c.gst_registration_type,

        c.contract_start_date,
        c.contract_end_date,
        c.contract_value,
        c.billing_cycle,
        c.payment_terms,
        c.renewal_date,
        c.customer_status

    FROM clients c

    INNER JOIN leads l
        ON c.lead_id = l.id

    WHERE c.id = $1

	`

	var customer entities.GetCustomer

	row := customerRepo.db.QueryRowContext(ctx, query, clientID)

	err := row.Scan(
		&customer.ID,
		&customer.LeadID,

		&customer.Name,
		&customer.Institution,
		&customer.InstitutionType,
		&customer.Email,
		&customer.Phone,

		&customer.PAN,
		&customer.GSTIN,
		&customer.BillingAddress,
		&customer.State,
		&customer.District,
		&customer.Pincode,
		&customer.GSTRegistrationType,

		&customer.ContractStartDate,
		&customer.ContractEndDate,
		&customer.ContractValue,
		&customer.BillingCycle,
		&customer.PaymentTerms,
		&customer.RenewalDate,

		&customer.Status,
	)

	if err != nil {
		log.Println("Read client error:", err)
		return entities.GetCustomer{}, err
	}

	return customer, nil
}

func (customerRepo *PostgresLeadRepo) Update(
	ctx context.Context,
	client entities.Client,
) error {

	log.Println(client.ID)

	query := `
		UPDATE clients
		SET
			pan = $1,
			gstin = $2,
			billing_address = $3,
			state = $4,
			district = $5,
			pincode = $6,
			gst_registration_type = $7,

			contract_start_date = $8,
			contract_end_date = $9,
			contract_value = $10,
			billing_cycle = $11,
			payment_terms = $12,
			renewal_date = $13,
			customer_status = $14,

			updated_at = CURRENT_TIMESTAMP

		WHERE id = $15
	`

	result, err := customerRepo.db.ExecContext(
		ctx,
		query,

		client.PAN,
		client.GSTIN,
		client.BillingAddress,
		client.State,
		client.District,
		client.Pincode,
		client.GSTRegistrationType,

		client.ContractStartDate,
		client.ContractEndDate,
		client.ContractValue,
		client.BillingCycle,
		client.PaymentTerms,
		client.RenewalDate,
		client.CustomerStatus,

		client.ID,
	)

	if err != nil {
		log.Println("Update client error:", err)
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		log.Println("Rows affected error:", err)
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf("client not found with id: %s", client.ID)
	}

	log.Printf("Client %s updated successfully. Rows affected: %d\n",
		client.ID, rowsAffected)

	return nil
}

func (customerRepo *PostgresLeadRepo) Delete(
	ctx context.Context,
	clientID string,
) error {

	query := `
		DELETE FROM clients
		WHERE id = $1
	`

	_, err := customerRepo.db.ExecContext(
		ctx,
		query,
		clientID,
	)

	if err != nil {
		log.Println("Delete client error:", err)
		return err
	}

	return nil
}

func (customerRepo *PostgresLeadRepo) CreateContract(
	ctx context.Context,
	contract entities.Contract,
) error {

	query := `
		INSERT INTO contracts (
			client_id,
			contract_no,
			title,
			start_date,
			end_date,
			amount,
			status,
			document_url,
			created_by
		)
		VALUES (
			$1,
			$2,
			$3,
			$4,
			$5,
			$6,
			$7,
			$8,
			$9
		)
	`

	_, err := customerRepo.db.ExecContext(
		ctx,

		query,

		contract.Client_id,
		contract.Contract_no,
		contract.Title,
		contract.StartDate,
		contract.EndDate,
		contract.Amount,
		contract.Status,
		contract.DocUrl,
		contract.CreatedBy,
	)

	if err != nil {
		log.Println("Create contract error:", err)
		return err
	}

	return nil
}

func (customerRepo *PostgresLeadRepo) UpdateContractStatus(
	ctx context.Context,
	updateContract entities.ApproveContract,
) error {

	query := `
		UPDATE contracts
		SET status = $1
		WHERE id = $2
	`

	_, err := customerRepo.db.ExecContext(
		ctx,
		query,
		updateContract.Status,
		updateContract.Id,
	)

	if err != nil {
		log.Println("Update contract status error:", err)
		return err
	}

	return nil
}

func (customerRepo *PostgresLeadRepo) ReadContracts(
	ctx context.Context,
) ([]entities.GetContractAll, error) {

	query := `
		SELECT
			l.name AS client_name,
			co.contract_no,
			co.title,
			co.start_date,
			co.end_date,
			co.amount,
			co.status,
			co.document_url,
			co.signed_date,

			CONCAT_WS(
				' ',
				e.first_name,
				e.middle_name,
				e.last_name
			) AS created_by

		FROM contracts co

		INNER JOIN clients c
			ON co.client_id = c.id

		INNER JOIN leads l
			ON c.lead_id = l.id

		INNER JOIN employees e
			ON e.id = co.created_by

		ORDER BY co.start_date DESC
	`

	rows, err := customerRepo.db.QueryContext(ctx, query)

	if err != nil {
		log.Println("Read contracts error:", err)
		return nil, err
	}

	defer rows.Close()

	var contracts []entities.GetContractAll

	for rows.Next() {

		var contract entities.GetContractAll

		err := rows.Scan(
			&contract.ClientName,
			&contract.Contract_no,
			&contract.Title,
			&contract.StartDate,
			&contract.EndDate,
			&contract.Amount,
			&contract.Status,
			&contract.DocUrl,
			&contract.SignedDate,
			&contract.Created_by,
		)

		if err != nil {
			log.Println("Scan contract error:", err)
			return nil, err
		}

		contracts = append(contracts, contract)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return contracts, nil
}

func (customerRepo *PostgresLeadRepo) ReadContractsInd(
	ctx context.Context,
	clientID string,
) ([]entities.GetContractIndividual, error) {

	query := `
		SELECT
			l.name AS client_name,
			co.contract_no,
			co.title,
			co.start_date,
			co.end_date,
			co.amount,
			co.status,
			co.document_url,
			co.signed_date,

			CONCAT_WS(
				' ',
				e.first_name,
				e.middle_name,
				e.last_name
			) AS approved_by

		FROM contracts co

		INNER JOIN clients c
			ON co.client_id = c.id

		INNER JOIN leads l
			ON c.lead_id = l.id

		INNER JOIN employees e
			ON e.id = co.approved_by

		WHERE co.client_id = $1

		ORDER BY co.start_date DESC
	`

	rows, err := customerRepo.db.QueryContext(
		ctx,
		query,
		clientID,
	)

	if err != nil {
		log.Println("Read individual contracts error:", err)
		return nil, err
	}

	defer rows.Close()

	var contracts []entities.GetContractIndividual

	for rows.Next() {

		var contract entities.GetContractIndividual

		err := rows.Scan(
			&contract.ClientName,
			&contract.Contract_no,
			&contract.Title,
			&contract.StartDate,
			&contract.EndDate,
			&contract.Amount,
			&contract.Status,
			&contract.DocUrl,
			&contract.SignedDate,
			&contract.Approved_by,
		)

		if err != nil {
			log.Println("Scan individual contract error:", err)
			return nil, err
		}

		contracts = append(contracts, contract)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return contracts, nil
}

func (customerRepo *PostgresLeadRepo) UpdateContract(
	ctx context.Context,
	contract entities.UpdateContract,
) error {

	query := `
		UPDATE contracts
		SET
			contract_no = $1,
			title = $2,
			start_date = $3,
			end_date = $4,
			amount = $5,
			document_url = $6,
			signed_date = $7
		WHERE id = $8
	`

	_, err := customerRepo.db.ExecContext(
		ctx,

		query,

		contract.Contract_no,
		contract.Title,
		contract.StartDate,
		contract.EndDate,
		contract.Amount,
		contract.DocUrl,
		contract.SignedDate,
		contract.Id,
	)

	if err != nil {
		log.Println("Update contract error:", err)
		return err
	}

	return nil
}

func (customerRepo *PostgresLeadRepo) CreateLeads(
	ctx context.Context,
	lead entities.Lead,
) error {

	query := `
		INSERT INTO leads (
			name,
			email,
			phone_no,
			source,
			status,
			institution,
			institution_type
		)
		VALUES (
			$1,
			$2,
			$3,
			$4,
			$5,
			$6,
			$7
		)
	`

	_, err := customerRepo.db.ExecContext(
		ctx,
		query,

		lead.Name,
		lead.Email,
		lead.PhoneNo,
		lead.Source,
		lead.Status,
		lead.Institution,
		lead.InstitutionType,
	)

	if err != nil {
		log.Println("Create lead error:", err)
		return err
	}

	return nil
}

func (customerRepo *PostgresLeadRepo) UpdateLeads(
	ctx context.Context,
	lead entities.Lead,
) error {

	query := `
		UPDATE leads
		SET
			name = $1,
			email = $2,
			phone_no = $3,
			source = $4,
			status = $5,
			institution = $6,
			institution_type = $7
		WHERE id = $8
	`

	_, err := customerRepo.db.ExecContext(
		ctx,
		query,

		lead.Name,
		lead.Email,
		lead.PhoneNo,
		lead.Source,
		lead.Status,
		lead.Institution,
		lead.InstitutionType,
		lead.Id,
	)

	if err != nil {
		log.Println("Update lead error:", err)
		return err
	}

	return nil
}

func (customerRepo *PostgresLeadRepo) ReadLeads(
	ctx context.Context,
) ([]entities.Lead, error) {

	query := `
		SELECT
			id,
			name,
			institution,
			institution_type,
			email,
			phone_no,
			source,
			status

		FROM leads

		ORDER BY created_at DESC
	`

	rows, err := customerRepo.db.QueryContext(ctx, query)

	if err != nil {
		log.Println("Read leads error:", err)
		return nil, err
	}

	defer rows.Close()

	var leads []entities.Lead

	for rows.Next() {

		var lead entities.Lead

		err := rows.Scan(
			&lead.Id,
			&lead.Name,
			&lead.Institution,
			&lead.InstitutionType,
			&lead.Email,
			&lead.PhoneNo,
			&lead.Source,
			&lead.Status,
		)

		if err != nil {
			log.Println("Scan lead error:", err)
			return nil, err
		}

		leads = append(leads, lead)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return leads, nil
}

func (customerRepo *PostgresLeadRepo) ReadLead(
	ctx context.Context,
	leadID string,
) (entities.Lead, error) {

	query := `
		SELECT
			id,
			name,
			institution,
			institution_type,
			email,
			phone_no,
			source,
			status

		FROM leads

		WHERE id = $1
	`

	var lead entities.Lead

	err := customerRepo.db.QueryRowContext(
		ctx,
		query,
		leadID,
	).Scan(
		&lead.Id,
		&lead.Name,
		&lead.Institution,
		&lead.InstitutionType,
		&lead.Email,
		&lead.PhoneNo,
		&lead.Source,
		&lead.Status,
	)

	if err != nil {
		log.Println("Read lead error:", err)
		return entities.Lead{}, err
	}

	return lead, nil
}

func (customerRepo *PostgresLeadRepo) DeleteLead(
	ctx context.Context,
	leadID string,
) error {

	query := `
		DELETE FROM leads
		WHERE id = $1
	`

	_, err := customerRepo.db.ExecContext(
		ctx,
		query,
		leadID,
	)

	if err != nil {
		log.Println("Delete lead error:", err)
		return err
	}

	return nil
}
