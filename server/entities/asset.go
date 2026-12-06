package entities

import "database/sql"

type AssetCategory struct {
	Id   string `json:"id"`
	Name string `json:"name"`
}

type Asset struct {
	Id             string         `json:"id"`
	CategoryId     string         `json:"category_id"`
	Brand          string         `json:"brand"`
	Model          string         `json:"model"`
	Warrant_expiry string         `json:"warrant_expiry"`
	Asset_code     string         `json:"asset_code"`
	Asset_name     string         `json:"asset_name"`
	Asset_number   string         `json:"asset_number"`
	Serial_number  string         `json:"serial_number"`
	Purchased_Date string         `json:"purchased_date"`
	Purchased_Cost float64        `json:"purchased_cost"`
	Status         string         `json:"status"`
	Assignment_id  sql.NullString `json:"assignment_id"`
}

type AssetAllocation struct {
	Id         string `json:"id"`
	AssetId    string `json:"asset_id"`
	EmpId      string `json:"employee_id"`
	AssignedAt string `json:"assigned_at"`
}
type AssetDeallocation struct {
	Id         string `json:"id"`
	AssetId    string `json:"asset_id"`
	EmpId      string `json:"employee_id"`
	ReturnedAt string `json:"returned_at"`
	Remarks    string `json:"remarks"`
}
