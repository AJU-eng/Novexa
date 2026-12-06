package handler

import (
	"encoding/json"
	"myapp/entities"
	"myapp/services"
	"net/http"
)

type AssetHandler struct {
	services services.AssetServices
}

func NewAssetHandler(services *services.AssetServices) *AssetHandler {
	return &AssetHandler{
		services: *services,
	}
}

func (a *AssetHandler) CreateAssetCategory(w http.ResponseWriter, r *http.Request) {
	var asset_category entities.AssetCategory

	err := json.NewDecoder(r.Body).Decode(&asset_category)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := a.services.CreateCategoryService(r.Context(), asset_category)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}
func (a *AssetHandler) ReadAssetCategory(w http.ResponseWriter, r *http.Request) {

	data, err := a.services.ReadCategoryService(r.Context())

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)

}

func (a *AssetHandler) UpdateAssetCategory(w http.ResponseWriter, r *http.Request) {
	var asset_category entities.AssetCategory

	err := json.NewDecoder(r.Body).Decode(&asset_category)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := a.services.UpdateCategoryService(r.Context(), asset_category)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}

func (a *AssetHandler) DeleteAssetCategory(w http.ResponseWriter, r *http.Request) {
	type req struct {
		Id string `json:"id"`
	}
	var asset_category req

	err := json.NewDecoder(r.Body).Decode(&asset_category)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := a.services.DeleteCategoryService(r.Context(), asset_category.Id)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}
func (a *AssetHandler) CreateAsset(w http.ResponseWriter, r *http.Request) {
	var asset entities.Asset

	err := json.NewDecoder(r.Body).Decode(&asset)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := a.services.CreateAssetService(r.Context(), asset)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}

func (a *AssetHandler) ReadAssets(w http.ResponseWriter, r *http.Request) {

	data, err := a.services.ReadAssetService(r.Context())

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(data)

}

func (a *AssetHandler) UpdateAsset(w http.ResponseWriter, r *http.Request) {
	var asset entities.Asset

	err := json.NewDecoder(r.Body).Decode(&asset)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := a.services.UpdateAssetService(r.Context(), asset)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}

func (a *AssetHandler) DeleteAsset(w http.ResponseWriter, r *http.Request) {
	type req struct {
		Id string `json:"id"`
	}
	var asset req

	err := json.NewDecoder(r.Body).Decode(&asset)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := a.services.DeleteAssetService(r.Context(), asset.Id)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}

func (a *AssetHandler) AssetAllocate(w http.ResponseWriter, r *http.Request) {
	var asset_allocate entities.AssetAllocation

	err := json.NewDecoder(r.Body).Decode(&asset_allocate)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := a.services.AllocateAssetServices(r.Context(), asset_allocate)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}
func (a *AssetHandler) AssetDeallocate(w http.ResponseWriter, r *http.Request) {
	var asset_deaallocate entities.AssetDeallocation

	err := json.NewDecoder(r.Body).Decode(&asset_deaallocate)

	if err != nil {
		w.WriteHeader(400)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})

		return
	}

	message, err := a.services.DeallocateAssetServices(r.Context(), asset_deaallocate)

	if err != nil {
		w.WriteHeader(504)
		json.NewEncoder(w).Encode(map[string]string{
			"err": err.Error(),
		})
	}

	w.WriteHeader(200)
	json.NewEncoder(w).Encode(map[string]string{
		"message": message,
	})

}
