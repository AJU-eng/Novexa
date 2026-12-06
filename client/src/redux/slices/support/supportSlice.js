import { createSlice } from "@reduxjs/toolkit";
import {
    claimSupportTicket,
    createSupportTicket,
    getSlaMonitoring,
    getSupportChat,
    markSupportThreadRead,
    sendSupportMessage,
    setSupportTicketStatus,
} from "./supportThunk";

const initialState = {
    conversations: [],
    agents: [],
    sla: null,
    chatLoading: false,
    slaLoading: false,
    sending: false,
    error: null,
};

const supportSlice = createSlice({
    name: "support",
    initialState,

    reducers: {
        clearSupportError: (state) => {
            state.error = null;
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(getSupportChat.pending, (state) => {
                state.chatLoading = true;
                state.error = null;
            })
            .addCase(getSupportChat.fulfilled, (state, action) => {
                state.chatLoading = false;
                state.conversations = action.payload?.conversations || [];
                state.agents = action.payload?.agents || [];
            })
            .addCase(getSupportChat.rejected, (state, action) => {
                state.chatLoading = false;
                state.error = action.payload || "Could not load the queue";
            })

            .addCase(getSlaMonitoring.pending, (state) => {
                state.slaLoading = true;
                state.error = null;
            })
            .addCase(getSlaMonitoring.fulfilled, (state, action) => {
                state.slaLoading = false;
                state.sla = action.payload;
            })
            .addCase(getSlaMonitoring.rejected, (state, action) => {
                state.slaLoading = false;
                state.error = action.payload || "Could not load SLA data";
            })

            .addCase(sendSupportMessage.pending, (state) => {
                state.sending = true;
                state.error = null;
            })
            .addCase(sendSupportMessage.fulfilled, (state, action) => {
                state.sending = false;

                // Appended in place rather than refetching the whole queue, so
                // a reply does not make the list the agent is reading flicker
                // or lose the open conversation.
                const message = action.payload;

                if (!message?.ticket_id) return;

                const conversation = state.conversations.find(
                    (item) => item.id === message.ticket_id,
                );

                if (!conversation) return;

                const already = conversation.messages.some(
                    (item) => item.id === message.id,
                );

                if (already) return;

                conversation.messages.push({ ...message, mine: true });
                conversation.preview = message.message;
                conversation.last_message_at = message.created_at
                    ? formatStamp(message.created_at)
                    : conversation.last_message_at;
            })
            .addCase(sendSupportMessage.rejected, (state, action) => {
                state.sending = false;
                state.error = action.payload || "Could not send that reply";
            })

            .addCase(setSupportTicketStatus.fulfilled, (state, action) => {
                const { ticketId, status } = action.payload;

                const conversation = state.conversations.find(
                    (item) => item.id === ticketId,
                );

                if (conversation) {
                    conversation.status = status;
                }
            })

            .addCase(claimSupportTicket.fulfilled, (state, action) => {
                const conversation = state.conversations.find(
                    (item) => item.id === action.payload,
                );

                if (conversation) {
                    conversation.agent_id = action.payload;
                }
            })

            .addCase(markSupportThreadRead.fulfilled, (state, action) => {
                const conversation = state.conversations.find(
                    (item) => item.id === action.payload,
                );

                if (conversation) {
                    conversation.unread = 0;
                    conversation.messages = conversation.messages.map(
                        (message) => ({ ...message, read: true }),
                    );
                }
            })

            .addCase(createSupportTicket.fulfilled, (state) => {
                // The queue is re-read rather than spliced in, so the new
                // ticket arrives with its ticket number, deadlines and agent
                // list exactly as the server computed them.
                state.chatLoading = true;
            });
    },
});

// Mirrors the server's short stamp, so a reply's time matches the ones the
// queue was rendered with.
const formatStamp = (value) =>
    new Date(value).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

export const { clearSupportError } = supportSlice.actions;

export default supportSlice.reducer;
