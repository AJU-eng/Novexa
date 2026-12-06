import { createSlice } from "@reduxjs/toolkit";
import { readAsset, readAssetCat } from "./assetThunk";
import { act } from "react";

const initialState = {
    loading: "",
    error: "",
    assetCategory: [],
    assets: []
}

const assetSlice = createSlice({
    name: "asset",
    initialState,
    reducers: {

        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setError: (state, action) => {
            state.error = action.payload;
        },

        clearError: (state) => {
            state.error = "";
        },

        setAssetCategories: (state, action) => {
            state.assetCategories = action.payload;
        },

        addAssetCategory: (state, action) => {
            state.assetCategories.push(action.payload);
        },

        updateAssetCategory: (state, action) => {
            state.assetCategories = state.assetCategories.map((category) =>
                category.id === action.payload.id ? action.payload : category
            );
        },

        removeAssetCategory: (state, action) => {
            state.assetCategories = state.assetCategories.filter(
                (category) => category.id !== action.payload
            );
        },

        setAssets: (state, action) => {
            state.assets = action.payload;
        },

        addAsset: (state, action) => {
            state.assets.unshift(action.payload);
        },

        updateAsset: (state, action) => {
            state.assets = state.assets.map((asset) =>
                asset.id === action.payload.id ? action.payload : asset
            );
        },

        removeAsset: (state, action) => {
            state.assets = state.assets.filter(
                (asset) => asset.id !== action.payload
            );
        },

        resetAssetState: (state) => {
            state.loading = false;
            state.error = "";
            state.assetCategories = [];
            state.assets = [];
        },



    },

    extraReducers: (builder) => {
        builder.addCase(readAssetCat.pending, (state, action) => {
            state.loading = true,
                state.assetCategory = null,
                state.error = null
        })

            .addCase(readAssetCat.fulfilled, (state, action) => {
                state.loading = false,
                    state.assetCategory = action.payload,
                    state.error = null
            })
            .addCase(readAssetCat.rejected, (state, action) => {
                state.loading = false,
                    state.error = action.payload
            })
            .addCase(readAsset.pending, (state, action) => {
                state.loading = true,
                    state.assets = null,
                    state.error = null
            })
            .addCase(readAsset.fulfilled, (state, action) => {
                state.loading = false,
                    state.assets = action.payload
                    state.error=null
            })
            .addCase(readAsset.rejected, (state, action) => {
                state.loading = false,
                    
                    state.error=action.payload
            })



    }


});

export const {
    setLoading,
    setError,
    clearError,
    setAssetCategories,
    addAssetCategory,
    updateAssetCategory,
    removeAssetCategory,
    setAssets,
    addAsset,
    updateAsset,
    removeAsset,
    resetAssetState,
} = assetSlice.actions;

export default assetSlice.reducer;