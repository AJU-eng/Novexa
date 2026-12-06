import { createSlice } from "@reduxjs/toolkit";
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "./departmentThunk";

const initialState = {
  departments: [],
  loading: false,
  success: false,
  error: null,
};

const departmentSlice = createSlice({
  name: "department",
  initialState,

  reducers: {
    clearDepartmentState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Get Departments
      .addCase(getDepartments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDepartments.fulfilled, (state, action) => {
        console.log(action.payload,"fullfilled");
        
        state.loading = false;
        state.departments = action.payload;
      })
      .addCase(getDepartments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create Department
      .addCase(createDepartment.pending, (state) => {
        state.loading = true;
        state.success = false;
      })
      .addCase(createDepartment.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.departments.push(action.payload);
      })
      .addCase(createDepartment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Department
      .addCase(updateDepartment.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        const index = state.departments.findIndex(
          (dept) => dept.id === action.payload.id
        );

        if (index !== -1) {
          state.departments[index] = action.payload;
        }
      })

      // Delete Department
      .addCase(deleteDepartment.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        state.departments = state.departments.filter(
          (dept) => dept.id !== action.payload
        );
      });
  },
});

export const { clearDepartmentState } = departmentSlice.actions;

export default departmentSlice.reducer;