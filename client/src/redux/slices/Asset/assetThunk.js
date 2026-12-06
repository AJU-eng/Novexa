import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";


export const readAssetCat = createAsyncThunk(
    "asset/readCatAsset",
    async (_,{ rejectWithValue }) => {
        try {
            
            const response = await api.get("/readAssetCat");

            console.log("Response:", response);

            return response.data;
        } catch (error) {
            console.error("Axios error:", error);
            console.error("Response:", error.response);
            console.error("Request:", error.request);

            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);
export const createAsset = createAsyncThunk(
    "asset/createAsset",
    async (payload,{ rejectWithValue }) => {
        try {
            
            const response = await api.post("/createAsset",payload);

            console.log("Response:", response);

            return response.data;
        } catch (error) {
            console.error("Axios error:", error);
            console.error("Response:", error.response);
            console.error("Request:", error.request);

            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);
export const readAsset = createAsyncThunk(
    "asset/readeAsset",
    async (_,{ rejectWithValue }) => {
        try {
            
            const response = await api.get("/readAsset");

            console.log("Response:", response.data);

            return response.data;
        } catch (error) {
            console.error("Axios error:", error);
            console.error("Response:", error.response);
            console.error("Request:", error.request);

            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);
export const allocateAsset = createAsyncThunk(
    "asset/allocateAsset",
    async (payload,{ rejectWithValue }) => {
        try {
            
            const response = await api.post("/allocateAsset",payload);

            console.log("Response:", response.data);

            return response.data;
        } catch (error) {
            console.error("Axios error:", error);
            console.error("Response:", error.response);
            console.error("Request:", error.request);

            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);
export const deallocateAsset = createAsyncThunk(
    "asset/deallocateAsset",
    async (payload,{ rejectWithValue }) => {
        try {
            
            const response = await api.post("/deallocateAsset",payload);

            console.log("Response:", response.data);

            return response.data;
        } catch (error) {
            console.error("Axios error:", error);
            console.error("Response:", error.response);
            console.error("Request:", error.request);

            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);
