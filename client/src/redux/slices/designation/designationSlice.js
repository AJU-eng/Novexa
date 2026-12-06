import { createSlice } from "@reduxjs/toolkit";
import {
  getDesignations,
  getDesignationsByDepartment,
  createDesignation,
  updateDesignation,
  deleteDesignation,
} from "./designationThunk";

const initialState = {
  designations: [],
  loading: false,
  success: false,
  error: null,
};

const designationSlice = createSlice({
  name: "designation",
  initialState,

  reducers: {
    clearDesignationState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Get All Designations
      .addCase(getDesignations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDesignations.fulfilled, (state, action) => {
        state.loading = false;
        state.designations = action.payload;
      })
      .addCase(getDesignations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Designations By Department
      .addCase(getDesignationsByDepartment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDesignationsByDepartment.fulfilled, (state, action) => {
        state.loading = false;
        state.designations = action.payload;
      })
      .addCase(getDesignationsByDepartment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create Designation
      .addCase(createDesignation.pending, (state) => {
        state.loading = true;
        state.success = false;
      })
      .addCase(createDesignation.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.designations.push(action.payload);
      })
      .addCase(createDesignation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Designation
      .addCase(updateDesignation.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        const index = state.designations.findIndex(
          (designation) => designation.id === action.payload.id
        );

        if (index !== -1) {
          state.designations[index] = action.payload;
        }
      })

      // Delete Designation
      .addCase(deleteDesignation.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        state.designations = state.designations.filter(
          (designation) => designation.id !== action.payload
        );
      });
  },
});

export const { clearDesignationState } = designationSlice.actions;

export default designationSlice.reducer;