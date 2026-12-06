import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

export const createLeads = createAsyncThunk(
    "leads/createLeads",
    async (payload, { rejectWithValue }) => {
        try {
            const response = await api.post("/createLead", payload);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);
export const getLeads = createAsyncThunk(
    "leads/getLeads",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/readLeads");
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);
export const getClients = createAsyncThunk(
    "leads/getClients",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/readCustomers");
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);
export const getClient = createAsyncThunk(
    "leads/getClient",
    async (client_id, { rejectWithValue }) => {
        try {
            const response = await api.post("/readCustomer", { id: client_id });
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

export const editLeads = createAsyncThunk(
    "leads/editLeads",
    async (payload, { rejectWithValue }) => {
        try {
            const response = await api.post("/updateLead", payload);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);
export const leadConversion = createAsyncThunk(
    "leads/leadConversion",
    async (payload, { rejectWithValue }) => {
        try {
            const response = await api.post("/createCustomer", payload);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);
export const updateClient = createAsyncThunk(
    "leads/updateClient",
    async (payload, { rejectWithValue }) => {
        try {
            const response = await api.post("/updateCustomer", payload);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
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

