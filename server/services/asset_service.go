package services

import (
	"context"
	"myapp/entities"
	"myapp/repository"
)

type AssetServices struct {
	repo repository.AssetRepository
}

func NewAssetServices(repo repository.AssetRepository) *AssetServices {
	return &AssetServices{
		repo: repo,
	}
}

func (asset_services *AssetServices) CreateCategoryService(ctx context.Context, asset_category entities.AssetCategory) (string, error) {
	err := asset_services.repo.CreateCategory(ctx, asset_category)

	if err != nil {
		return "", err
	}

	return "asset category created", nil
}
func (asset_services *AssetServices) ReadCategoryService(ctx context.Context) ([]entities.AssetCategory, error) {
	return asset_services.repo.ReadCategories(ctx)

}
func (asset_services *AssetServices) UpdateCategoryService(ctx context.Context, asset_category entities.AssetCategory) (string, error) {
	err := asset_services.repo.UpdateCategory(ctx, asset_category)

	if err != nil {
		return "", err
	}
	return "category updated", nil
}
func (asset_services *AssetServices) DeleteCategoryService(ctx context.Context, category_id string) (string, error) {
	err := asset_services.repo.DeleteCategory(ctx, category_id)

	if err != nil {
		return "", err
	}
	return "category updated", nil
}
func (asset_services *AssetServices) CreateAssetService(ctx context.Context, asset entities.Asset) (string, error) {
	err := asset_services.repo.CreateAsset(ctx, asset)

	if err != nil {
		return "", err
	}
	return "asset creted", nil
}
func (asset_services *AssetServices) ReadAssetService(ctx context.Context) ([]entities.Asset, error) {
	return asset_services.repo.ReadAssets(ctx)

}
func (asset_services *AssetServices) UpdateAssetService(ctx context.Context, asset entities.Asset) (string, error) {
	err := asset_services.repo.UpdateAsset(ctx, asset)

	if err != nil {
		return "", err
	}

	return "asset updated", nil

}
func (asset_services *AssetServices) DeleteAssetService(ctx context.Context, asset_id string) (string, error) {
	err := asset_services.repo.DeleteAsset(ctx, asset_id)

	if err != nil {
		return "", err
	}
	return "asset deleted", nil
}

func (asset_services *AssetServices) AllocateAssetServices(ctx context.Context, allocate_asset entities.AssetAllocation) (string, error) {

	err := asset_services.repo.AllocateAsset(ctx, allocate_asset)

	if err != nil {
		return "", err
	}

	return "asset allocated", nil
}

func (asset_services *AssetServices) DeallocateAssetServices(ctx context.Context, deallocate_asset entities.AssetDeallocation) (string, error) {
	err := asset_services.repo.Deallocation(ctx, deallocate_asset)

	if err != nil {
		return "", err
	}
	return "asset deallocated", nil
}
