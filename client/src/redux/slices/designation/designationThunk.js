import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";
import { toast } from "react-toastify";

// Get all designations
export const getDesignations = createAsyncThunk(
  "designation/getDesignations",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/getDes");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Get designations by department
export const getDesignationsByDepartment = createAsyncThunk(
  "designation/getDesignationsByDepartment",
  async (departmentId, { rejectWithValue }) => {
    try {
      const res = await api.post("/getDesByDept",{"dept_id":departmentId});
      console.log(res.data);
      
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Create designation
export const createDesignation = createAsyncThunk(
  "designation/createDesignation",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post("/createDes", data);
      return res.data;
      if (res.status==200) {
        toast.success("designation added")
      }
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Update designation
export const updateDesignation = createAsyncThunk(
  "designation/updateDesignation",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/designations/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Delete designation
export const deleteDesignation = createAsyncThunk(
  "designation/deleteDesignation",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/designations/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);