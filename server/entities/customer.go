package entities

type Lead struct {
	Id              string `json:"id"`
	Name            string `json:"name"`
	Email           string `json:"email"`
	PhoneNo         string `json:"phone_number"`
	Source          string `json:"source"`
	Status          string `json:"status"`
	Institution     string `json:"institution"`
	InstitutionType string `json:"institutionType"`
}

type Client struct {
	ID     string `json:"id"`
	LeadID string `json:"lead_id"`

	Email               string  `json:"email"`
	Password            string  `json:"password"`
	PAN                 *string `json:"pan"`
	GSTIN               *string `json:"gstin"`
	BillingAddress      *string `json:"billing_address"`
	State               *string `json:"state"`
	District            *string `json:"district"`
	Pincode             *string `json:"pincode"`
	GSTRegistrationType *string `json:"gst_registration_type"`

	ContractStartDate *string  `json:"contract_start_date"`
	ContractEndDate   *string  `json:"contract_end_date"`
	ContractValue     *float64 `json:"contract_value"`
	BillingCycle      *string  `json:"billing_cycle"`
	PaymentTerms      *string  `json:"payment_terms"`
	RenewalDate       *string  `json:"renewal_date"`
	CustomerStatus    string   `json:"customer_status"`

	Remarks *string `json:"remarks"`
}

type LoginClient struct {
	ClientID string `json:"client_id"`
	Password string `json:"password"`
}

type GetCustomerList struct {
	ID                string  `json:"id"`
	Name              string  `json:"name"`
	Institution       string  `json:"institution"`
	InstitutionType   string  `json:"institution_type"`
	Email             string  `json:"email"`
	Phone             string  `json:"phone"`
	ContractValue     float64 `json:"contract_value"`
	BillingCycle      string  `json:"billing_cycle"`
	ContractStartDate *string `json:"contract_start_date"`
	RenewalDate       *string `json:"renewal_date"`
	Status            string  `json:"status"`
}

type GetCustomer struct {
	// Client / Lead identification
	ID     string `json:"id"`
	LeadID string `json:"lead_id"`

	// Institution details
	Name            string `json:"name"`
	Institution     string `json:"institution"`
	InstitutionType string `json:"institution_type"`
	Website         string `json:"website"`

	// Primary contact
	ContactPerson string `json:"contact_person"`
	Designation   string `json:"designation"`
	Email         string `json:"email"`
	Phone         string `json:"phone"`

	// Tax details
	PAN                 string `json:"pan"`
	GSTIN               string `json:"gstin"`
	GSTRegistrationType string `json:"gst_registration_type"`

	// Billing address
	BillingAddress string `json:"billing_address"`
	State          string `json:"state"`
	District       string `json:"district"`
	Pincode        string `json:"pincode"`

	// Contract details
	ContractStartDate string  `json:"contract_start_date"`
	ContractEndDate   string  `json:"contract_end_date"`
	ContractValue     float64 `json:"contract_value"`
	BillingCycle      string  `json:"billing_cycle"`
	PaymentTerms      string  `json:"payment_terms"`
	RenewalDate       string  `json:"renewal_date"`

	// Status
	Status string `json:"status"`
}

type Contract struct {
	Id          string `json:"id"`
	Client_id   string `json:"client_id"`
	Contract_no string `json:"contract_no"`
	Title       string `json:"title"`
	StartDate   string `json:"start_date"`
	EndDate     string `json:"end_date"`
	Amount      string `json:"amount"`
	Status      string `json:"status"`
	DocUrl      string `json:"doc_url"`
	CreatedBy   string `json:"created_by"`
}
type UpdateContract struct {
	Id          string `json:"id"`
	Client_id   string `json:"client_id"`
	Contract_no string `json:"contract_no"`
	Title       string `json:"title"`
	StartDate   string `json:"start_date"`
	EndDate     string `json:"end_date"`
	Amount      string `json:"amount"`
	Status      string `json:"status"`
	DocUrl      string `json:"doc_url"`
	CreatedBy   string `json:"created_by"`
	SignedDate  string `json:"signed_date"`
}

type ApproveContract struct {
	Id     string `json:"id"`
	Status string `json:"status"`
}

type GetContractAll struct {
	ClientName  string `json:"client_name"`
	Contract_no string `json:"contract_no"`
	Title       string `json:"title"`
	StartDate   string `json:"start_date"`
	EndDate     string `json:"end_date"`
	Amount      string `json:"amount"`
	Status      string `json:"status"`
	DocUrl      string `json:"doc_url"`
	SignedDate  string `json:"signed_date"`
	Created_by  string `json:"created_by"`
}

type GetContractIndividual struct {
	ClientName  string `json:"client_name"`
	Contract_no string `json:"contract_no"`
	Title       string `json:"title"`
	StartDate   string `json:"start_date"`
	EndDate     string `json:"end_date"`
	Amount      string `json:"amount"`
	Status      string `json:"status"`
	DocUrl      string `json:"doc_url"`
	SignedDate  string `json:"signed_date"`
	Approved_by string `json:"approved_by"`
}
