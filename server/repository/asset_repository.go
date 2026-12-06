package repository

import (
	"context"
	"database/sql"
	"log"
	"myapp/entities"
)

type PostgresAssetRepo struct {
	db *sql.DB
}

func NewAssetRepository(db *sql.DB) *PostgresAssetRepo {
	return &PostgresAssetRepo{
		db: db,
	}
}

type AssetRepository interface {
	CreateCategory(ctx context.Context, asset_category entities.AssetCategory) error
	ReadCategories(ctx context.Context) ([]entities.AssetCategory, error)
	UpdateCategory(ctx context.Context, asset entities.AssetCategory) error
	DeleteCategory(ctx context.Context, category_id string) error
	CreateAsset(ctx context.Context, asset_category entities.Asset) error
	ReadAssets(ctx context.Context) ([]entities.Asset, error)
	UpdateAsset(ctx context.Context, asset entities.Asset) error
	DeleteAsset(ctx context.Context, asset_id string) error
	AllocateAsset(ctx context.Context, allocate_asset entities.AssetAllocation) error
	Deallocation(ctx context.Context, allocate_asset entities.AssetDeallocation) error
}

func (asset_tb *PostgresAssetRepo) CreateCategory(ctx context.Context, asset_category entities.AssetCategory) error {
	query := `insert into asset_categories (name) values($1)`

	_, err := asset_tb.db.ExecContext(ctx, query, asset_category.Name)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}
func (asset_tb *PostgresAssetRepo) ReadCategories(ctx context.Context) ([]entities.AssetCategory, error) {
	query := `select id,name from asset_categories `

	rows, err := asset_tb.db.QueryContext(ctx, query)

	if err != nil {
		log.Println(err)
		return nil, err
	}
	var asset_categories []entities.AssetCategory

	for rows.Next() {
		var asset_category entities.AssetCategory

		er := rows.Scan(&asset_category.Id, &asset_category.Name)

		if er != nil {
			return nil, er
		}

		asset_categories = append(asset_categories, asset_category)
	}
	return asset_categories, nil
}

func (asset_tb *PostgresAssetRepo) UpdateCategory(ctx context.Context, asset entities.AssetCategory) error {
	query := `update asset_categories set name=$1`

	_, err := asset_tb.db.ExecContext(ctx, query, asset.Name)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}
func (asset_tb *PostgresAssetRepo) DeleteCategory(ctx context.Context, category_id string) error {
	query := `delete from asset_categories where id=$1`

	_, err := asset_tb.db.ExecContext(ctx, query, category_id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}

func (asset_tb *PostgresAssetRepo) CreateAsset(ctx context.Context, asset entities.Asset) error {
	query := `insert into assets (category_id,
	brand,model,
	warranty_expiry,
	asset_code,asset_name,
	serial_number,
	purchase_date,
	purchase_cost,status) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`

	_, err := asset_tb.db.ExecContext(ctx, query, asset.CategoryId,
		asset.Brand,
		asset.Model,
		asset.Warrant_expiry,
		asset.Asset_code,
		asset.Asset_name,
		asset.Serial_number,
		asset.Purchased_Date,
		asset.Purchased_Cost,
		asset.Status)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}
func (asset_tb *PostgresAssetRepo) ReadAssets(ctx context.Context) ([]entities.Asset, error) {
	// query := `select id,category_id,brand,model,warranty_expiry,asset_code,asset_name,serial_number,purchase_date,purchase_cost,status from assets `
	query := `
		SELECT
			a.id,
			a.category_id,
			a.brand,
			a.model,
			a.warranty_expiry,
			a.asset_code,
			a.asset_name,
			a.serial_number,
			a.purchase_date,
			a.purchase_cost,
			a.status,
			aa.id AS assignment_id
		FROM assets a
		LEFT JOIN asset_assignments aa
			ON aa.asset_id = a.id
			AND aa.deallocated IS NULL
	`

	rows, err := asset_tb.db.QueryContext(ctx, query)

	if err != nil {
		log.Println(err)
		return nil, err
	}

	var assets []entities.Asset

	for rows.Next() {
		var asset entities.Asset

		err := rows.Scan(
			&asset.Id,
			&asset.CategoryId,
			&asset.Brand,
			&asset.Model,
			&asset.Warrant_expiry,
			&asset.Asset_code,
			&asset.Asset_name,
			&asset.Serial_number,
			&asset.Purchased_Date,
			&asset.Purchased_Cost,
			&asset.Status,
			&asset.Assignment_id,
		)

		if err != nil {
			return nil, err
		}

		assets = append(assets, asset)
	}

	return assets, nil
}

func (asset_tb *PostgresAssetRepo) UpdateAsset(ctx context.Context, asset entities.Asset) error {
	query := `update assets  set category_id=$1,
	brand=$2,model=$3,
	warranty_expiry=$4,
	asset_code=$5,asset_name=$6,
	serial_number=$7,
	purchase_date=$8,
	purchase_cost=$9,status=$10 where id=$11`

	_, err := asset_tb.db.ExecContext(ctx, query, asset.CategoryId,
		asset.Brand,
		asset.Model,
		asset.Warrant_expiry,
		asset.Asset_code,
		asset.Asset_name,
		asset.Serial_number,
		asset.Purchased_Date,
		asset.Purchased_Cost,
		asset.Status, asset.Id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}
func (asset_tb *PostgresAssetRepo) DeleteAsset(ctx context.Context, asset_id string) error {
	query := `delete from assets where id=$1`

	_, err := asset_tb.db.ExecContext(ctx, query, asset_id)

	if err != nil {
		log.Println(err)
		return err
	}

	return nil
}
func (asset_tb *PostgresAssetRepo) AllocateAsset(ctx context.Context, allocate_asset entities.AssetAllocation) error {
	query := `insert into asset_assignments (asset_id,employee_id,allocated) values(
	$1,$2,$3)`

	tx, err := asset_tb.db.BeginTx(ctx, nil)

	if err != nil {
		return err
	}

	defer tx.Rollback()

	if err != nil {
		return err
	}

	_, err = tx.ExecContext(ctx, query, allocate_asset.AssetId, allocate_asset.EmpId, allocate_asset.AssignedAt)

	if err != nil {
		log.Println(err)
		return err
	}

	updateQuery := `update assets set status='Assigned' where id=$1`

	_, err = tx.ExecContext(ctx, updateQuery, allocate_asset.AssetId)

	if err != nil {
		return err
	}

	err = tx.Commit()

	if err != nil {
		return err
	}

	return nil
}
func (asset_tb *PostgresAssetRepo) Deallocation(ctx context.Context, deallocate_asset entities.AssetDeallocation) error {
	query := `update asset_assignments set deallocated=CURRENT_TIMESTAMP, remarks=$2 where id=$1`

	tx, err := asset_tb.db.BeginTx(ctx, nil)

	if err != nil {
		return err
	}

	defer tx.Rollback()

	if err != nil {
		return err
	}

	_, err = tx.ExecContext(ctx, query, deallocate_asset.Id, deallocate_asset.Remarks)

	if err != nil {
		log.Println(err)
		return err
	}

	updateQuery := `update assets set status='Available' where id=$1`

	_, err = tx.ExecContext(ctx, updateQuery, deallocate_asset.AssetId)

	if err != nil {
		return err
	}

	err = tx.Commit()

	if err != nil {
		return err
	}

	return nil
}
