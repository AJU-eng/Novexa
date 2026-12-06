import { createSlice } from "@reduxjs/toolkit";
import { getClient, getClients, getLeads } from "./leadThunk";

const initialState = {
  leads: [],
  clients: [],
  client:{},
  loading: false,
  success: false,
  error: null,
};

const leadSlice = createSlice({
  name: "leads",
  initialState,

  reducers: {
    clearleadState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Get Departments
      .addCase(getLeads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLeads.fulfilled, (state, action) => {
        state.loading = false;
        state.leads = action.payload
        state.error = null;
      })
      .addCase(getClients.pending, (state) => {
        state.loading = true;
        state.error = ""
      })
      .addCase(getClients.fulfilled, (state, action) => {
        state.loading = false;
        state.clients = action.payload;
        state.leads = []
        state.error = null
      })
      .addCase(getClients.rejected, (state, action) => {
        state.loading = false;
        state.clients = [];
        state.leads = []
        state.error = action.payload
      })
      .addCase(getClient.pending,(state)=>{
        state.loading=true,
        state.error=null
      })
      .addCase(getClient.fulfilled,(state,action)=>{
        
        state.loading=false;
        state.client=action.payload;
        state.clients = [];
        state.leads = [];
        state.error=null
      })
      .addCase(getClient.rejected,(state,action)=>{
        
        state.loading=false;
        state.client=null;
        state.clients = [];
        state.leads = [];
        state.error=action.payload;
      })

  },
});

export const { clearleadState } = leadSlice.actions;

export default leadSlice.reducer;