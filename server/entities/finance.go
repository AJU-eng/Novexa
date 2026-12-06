package entities

import (
	"time"

	"github.com/google/uuid"
)

// =========================
// INVOICE
// =========================

type Invoice struct {
	ID          uuid.UUID  `json:"id" db:"id"`
	InvoiceNo   string     `json:"invoice_no" db:"invoice_no"`
	ClientID    uuid.UUID  `json:"client_id" db:"client_id"`
	ProjectID   *uuid.UUID `json:"project_id" db:"project_id"`
	ContractID  *uuid.UUID `json:"contract_id" db:"contract_id"`
	InvoiceDate time.Time  `json:"invoice_date" db:"invoice_date"`
	DueDate     *time.Time `json:"due_date" db:"due_date"`
	Amount      float64    `json:"amount" db:"amount"`
	TaxAmount   *float64   `json:"tax_amount" db:"tax_amount"`
	TotalAmount *float64   `json:"total_amount" db:"total_amount"`
	Status      *string    `json:"status" db:"status"`
	CreatedAt   *time.Time `json:"created_at" db:"created_at"`
	UpdatedAt   *time.Time `json:"updated_at" db:"updated_at"`
}

// =========================
// PAYMENT
// =========================

type Payment struct {
	ID            uuid.UUID  `json:"id" db:"id"`
	InvoiceID     uuid.UUID  `json:"invoice_id" db:"invoice_id"`
	PaymentDate   *time.Time `json:"payment_date" db:"payment_date"`
	Amount        *float64   `json:"amount" db:"amount"`
	PaymentMethod *string    `json:"payment_method" db:"payment_method"`
	ReferenceNo   *string    `json:"reference_no" db:"reference_no"`
	Notes         *string    `json:"notes" db:"notes"`
	CreatedAt     *time.Time `json:"created_at" db:"created_at"`
}

// =========================
// EXPENSE CATEGORY
// =========================

type ExpenseCategory struct {
	ID   uuid.UUID `json:"id" db:"id"`
	Name string    `json:"name" db:"name"`
}

// =========================
// EXPENSE
// =========================

type Expense struct {
	ID          uuid.UUID  `json:"id" db:"id"`
	ExpenseDate time.Time  `json:"expense_date" db:"expense_date"`
	CategoryID  *uuid.UUID `json:"category_id" db:"category_id"`
	Amount      *float64   `json:"amount" db:"amount"`
	Description *string    `json:"description" db:"description"`
	PaidBy      *string    `json:"paid_by" db:"paid_by"`
	ReceiptURL  *string    `json:"receipt_url" db:"receipt_url"`
	CreatedAt   *time.Time `json:"created_at" db:"created_at"`
	UpdatedAt   *time.Time `json:"updated_at" db:"updated_at"`
}
