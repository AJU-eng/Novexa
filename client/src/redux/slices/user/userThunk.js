import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

export const onboardEmployee = createAsyncThunk(
    "user/onboardEmployee",
    async (formData, { rejectWithValue }) => {
        try {
            const response = await api.post(
                "/onBoard",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            return response.data;
        } catch (err) {
            return rejectWithValue(
                err.response?.data || err.message
            );
        }
    }
);

export const getEmployees = createAsyncThunk(
    "user/getEmployees",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/getEmployees");

            return response.data;
        } catch (err) {
            return rejectWithValue(
                err.response?.data || err.message
            );
        }
    }
);
export const getPendingLeaves = createAsyncThunk(
    "user/getPendingLeaves",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/PendingLeaves");

            return response.data;
        } catch (err) {
            return rejectWithValue(
                err.response?.data || err.message
            );
        }
    }
);

export const getEmployee = createAsyncThunk(
    "user/getEmployee",
    async (emp_id, { rejectWithValue }) => {
        try {
            console.log("api is calling");
            console.log("Sending ID:", emp_id);

            const response = await api.post("/getEmployee", {
                id: emp_id,
            });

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

export const suspendEmployee = createAsyncThunk(
    "user/suspendEmployee",
    async (emp_id, { rejectWithValue }) => {
        try {
            console.log("api is calling");
            console.log("Sending ID:", emp_id);

            const response = await api.post("/suspendEmployee", {
                emp_id: emp_id,
            });

            console.log("Response:", response);

            return response;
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
export const ApproveLeave = createAsyncThunk(
    "user/approveLeave",
    async (id, { rejectWithValue }) => {
        try {
            console.log("api is calling");
            console.log("Sending ID:", id);

            const response = await api.post("/approveLeave", {
                id: id,
                status:"APPROVED"
            });

            console.log("Response:", response);

            return response;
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

export const RejectLeave = createAsyncThunk(
    "user/rejectLeave",
    async (payload ,{ rejectWithValue }) => {
        try {
            
            const response = await api.post("/rejectLeave", payload);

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

// The employee's own leave, every status, including the rejection reason HR left
// behind. Takes no id: the server reads the employee from the token, so there is
// nothing on the client that could ask for somebody else's list.
export const getMyLeaves = createAsyncThunk(
    "user/getMyLeaves",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/myLeaves");

            return Array.isArray(response.data) ? response.data : [];
        } catch (err) {
            return rejectWithValue(
                err.response?.data || err.message
            );
        }
    }
);

// Backs the leave type dropdown on the apply form. This endpoint existed but
// nothing on the client called it, so the dropdown used to be built out of the
// leave types that happened to appear in the HR list.
export const getLeaveTypes = createAsyncThunk(
    "user/getLeaveTypes",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("/readLeaveTypes");

            return Array.isArray(response.data) ? response.data : [];
        } catch (err) {
            return rejectWithValue(
                err.response?.data || err.message
            );
        }
    }
);

// Files a leave request. The employee and the status are decided by the server,
// so only the fields HR would need to judge the request are sent.
export const requestLeave = createAsyncThunk(
    "user/requestLeave",
    async (form, { rejectWithValue }) => {
        try {
            const response = await api.post("/requestLeave", {
                leavetype_id: form.leavetype_id,
                from_date: form.from_date,
                to_date: form.to_date,
                is_half_day: Boolean(form.is_half_day),
                reason: form.reason,
            });

            return response.data;
        } catch (err) {
            // The server answers a rejected request with {"err": "a sentence"},
            // so the reason is kept whole rather than reduced to a status code.
            return rejectWithValue(
                err.response?.data || err.message
            );
        }
    }
);

export const LeaveStatsData = createAsyncThunk(
    "user/leavestatsData",
    async (_ ,{ rejectWithValue }) => {
        try {
            
            const response = await api.get("/leaveStatsData");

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


export const getEmployeeAttendances = createAsyncThunk(
    "user/getEmployeeAttendances",
    async (_, { rejectWithValue }) => {
        try {

            const response = await api.get("/attendanceDisplay");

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
export const PunchAttendance = createAsyncThunk(
    "user/punchAttendance",
    async (data, { rejectWithValue }) => {
        try {

            const response = await api.post("/attendanceRegister", data);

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
export const PunchGetData = createAsyncThunk(
    "user/punchgetData",
    async (emp_id, { rejectWithValue }) => {
        try {

            const response = await api.post("/attendanceDash", { emp_id: emp_id });

            console.log("Response:", response.data);
            console.log(response.data.data, "from the thunk");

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
// The attendance log of one employee, newest day first. The endpoint answers
// with a bare array rather than an envelope, so there is no data key to unwrap.
export const getEmployeeAttendanceLog = createAsyncThunk(
    "user/getEmployeeAttendanceLog",
    async (id, { rejectWithValue }) => {
        try {
            if (!id) return [];

            const response = await api.post("/attendanceLog", { id });

            return Array.isArray(response.data) ? response.data : [];
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);
export const GetLeaveRequestData = createAsyncThunk(
    "user/getLeaveRequestData",
    async (_, { rejectWithValue }) => {
        try {
            console.log("jkjfdjfl");

            const response = await api.get("/displayLeave");

            console.log("Response:", response.data);
            console.log(response.data.data, "from the thunk");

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
export const ApproveLeaveRequest = createAsyncThunk(
    "user/approveLeave",
    async (id, { rejectWithValue }) => {
        try {
            console.log("jkjfdjfl");

            const response = await api.get("/displayLeave");

            console.log("Response:", response.data);
            console.log(response.data.data, "from the thunk");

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