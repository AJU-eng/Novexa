import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

export const getDepartments = createAsyncThunk(
    "department/getDepartments",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/readDepts");
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Create department
export const createDepartment = createAsyncThunk(
    "department/createDepartment",
    async (data, { rejectWithValue }) => {
        try {
            console.log(data);
            
            const response = await api.post("/createDept", data);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Update department
export const updateDepartment = createAsyncThunk(
    "department/updateDepartment",
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await api.put(`/departments/${id}`, data);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Delete department
export const deleteDepartment = createAsyncThunk(
    "department/deleteDepartment",
    async (id, { rejectWithValue }) => {
        try {
            await api.delete(`/departments/${id}`);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);