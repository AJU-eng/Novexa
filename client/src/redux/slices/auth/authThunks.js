import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"
import api from "../../services/axios";

export const login = createAsyncThunk(
    "auth/login",
    async (credentials, thunkAPI) => {
        try {
            const response = await api.post("/login", credentials);
            return response.data;
        } catch (error) {
            console.log(error.response.data);
            
            return thunkAPI.rejectWithValue(
                error.response?.data?.error || "Login failed"
            );
        }
    }
);

export const LoginClient = createAsyncThunk(
    "leads/LoginClient",
    async (payload, { rejectWithValue }) => {
        try {
            const response = await api.post("/clientLogin", payload);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);
