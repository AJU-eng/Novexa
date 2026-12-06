import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

// The support section reads the whole queue in one request, because the chat
// tab lists every thread it shows and a request per thread would be a round
// trip per conversation. The SLA tab is the same shape: one request per
// reporting period, so changing the dropdown re-fetches one payload rather
// than one per card on the screen.

const messageFrom = (error) =>
    error?.response?.data?.message || error?.message || "Request failed";

export const getSupportChat = createAsyncThunk(
    "support/getChat",
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await api.get("/readSupportChat");

            return data.data;
        } catch (error) {
            return rejectWithValue(messageFrom(error));
        }
    },
);

export const getSlaMonitoring = createAsyncThunk(
    "support/getSla",
    async (period, { rejectWithValue }) => {
        try {
            const { data } = await api.get("/readSlaMonitoring", {
                params: period ? { period } : {},
            });

            return data.data;
        } catch (error) {
            return rejectWithValue(messageFrom(error));
        }
    },
);

export const sendSupportMessage = createAsyncThunk(
    "support/sendMessage",
    async ({ ticketId, message }, { rejectWithValue }) => {
        try {
            const { data } = await api.post("/sendSupportMessage", {
                ticket_id: ticketId,
                message,
            });

            return data.data;
        } catch (error) {
            return rejectWithValue(messageFrom(error));
        }
    },
);

export const setSupportTicketStatus = createAsyncThunk(
    "support/setStatus",
    async ({ ticketId, status }, { rejectWithValue }) => {
        try {
            await api.post("/updateSupportTicketStatus", {
                ticket_id: ticketId,
                status,
            });

            return { ticketId, status };
        } catch (error) {
            return rejectWithValue(messageFrom(error));
        }
    },
);

export const claimSupportTicket = createAsyncThunk(
    "support/claim",
    async ({ ticketId, agentId }, { rejectWithValue }) => {
        try {
            await api.post("/claimSupportTicket", {
                ticket_id: ticketId,
                agent_id: agentId,
            });

            return ticketId;
        } catch (error) {
            return rejectWithValue(messageFrom(error));
        }
    },
);

export const markSupportThreadRead = createAsyncThunk(
    "support/markRead",
    async (ticketId, { rejectWithValue }) => {
        try {
            await api.post("/markSupportThreadRead", {
                ticket_id: ticketId,
            });

            return ticketId;
        } catch (error) {
            return rejectWithValue(messageFrom(error));
        }
    },
);

export const createSupportTicket = createAsyncThunk(
    "support/createTicket",
    async (payload, { rejectWithValue }) => {
        try {
            const { data } = await api.post("/createSupportTicket", payload);

            return data.data;
        } catch (error) {
            return rejectWithValue(messageFrom(error));
        }
    },
);
