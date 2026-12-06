import { createSlice } from "@reduxjs/toolkit";
import { getEmployee, getEmployeeAttendances, getEmployeeAttendanceLog, getEmployees, getLeaveTypes, getMyLeaves, GetLeaveRequestData, getPendingLeaves, LeaveStatsData, PunchAttendance, PunchGetData, requestLeave } from "./userThunk";
import { act } from "react";
const initialState = {
    employees: [],
    loading: false,
    error: null,
    AttendanceId: "",
    TotalHours: "",
    PunchData: {},
    pending_leaves: [],
    attendances: [],
    leaves: [],
    leaveStatsData: null,
    // The employee's own leave list and the leave types to apply for. These
    // carry their own loading and error keys instead of the shared `loading`
    // flag, which every thunk in this slice also sets and which would otherwise
    // blank out an unrelated screen.
    myLeaves: [],
    leaveTypes: [],
    myLeavesLoading: false,
    leaveTypesLoading: false,
    requestingLeave: false,
    myLeavesError: null,
    leaveRequestError: null,
    attendanceLog: [],
    personalInformation: {
        photo: "",
        first_name: "",
        middle_name: "",
        last_name: "",
        phone_number: "",
        email: "",
        password: "",
        department_id: "",
        designation_id: "",
        date_of_birth: "",
        gender: "",
        marital_status: "",
        nationality: "",
        address_line1: "",
        city: "",
        state: "",
        postal_code: "",
        country: "",
    },

    bankDetails: {
        bank_name: "",
        account_holder_name: "",
        account_number: "",
        ifsc_code: "",
        branch_name: "",
        account_type: "",
    },

    taxCompliance: {
        pan_number: "",
        aadhaar_number: "",
        uan_number: "",
        esi_number: "",
        pf_number: "",
        tax_regime: "",
    },

    documents: {
        pan_card: null,
        aadhaar_card: null,
        passport_photo: null,
        degree_certificate: null,
        experience_certificate: null,
        resume: null,
    },

    profile: {
        personal: {},
        emergencyContact: {},
        bank: {},
        tax: {},
        documents: [],
        statistics: {
            attendance: 0,
            experience: "",
            performance: 0,
        },
    },

};

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        setPersonalInformation: (state, action) => {
            state.personalInformation = {
                ...state.personalInformation,
                ...action.payload,
            };
        },

        setBankDetails: (state, action) => {
            state.bankDetails = {
                ...state.bankDetails,
                ...action.payload,
            };
        },

        setTaxCompliance: (state, action) => {
            state.taxCompliance = {
                ...state.taxCompliance,
                ...action.payload,
            };
        },

        setDocuments: (state, action) => {
            state.documents = {
                ...state.documents,
                ...action.payload,
            };
        },
        clearAttendanceId: (state, action) => {
            state.AttendanceId = "";
        },

        // Clears the reason the server gave for refusing the last leave request,
        // so the apply form does not reopen showing a complaint about an attempt
        // that has already been closed.
        clearLeaveRequestError: (state) => {
            state.leaveRequestError = null;
        },

        clearUser: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(getEmployees.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getEmployees.fulfilled, (state, action) => {
                state.loading = false;
                state.employees = action.payload;
            })
            .addCase(getEmployees.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(getEmployee.pending, (state, action) => {
                state.loading = true,
                    state.error = null
            })
            .addCase(getEmployee.fulfilled, (state, action) => {
                state.loading = false;

                const data = action.payload;
                console.log(data, "hellooooo");


                state.profile.personal = data.PersonalDetails;
                state.profile.emergencyContact = data.PersonalDetails.emg_contact;
                state.profile.bank = data.BankDetails;
                state.profile.documents = data.DocumentDetails;
                state.profile.tax = data.TaxDetails;

                state.error = null;
            })
            .addCase(getEmployee.rejected, (state, action) => {
                state.loading = false,
                    state.error = action.payload
            })
            .addCase(getEmployeeAttendances.pending, (state, action) => {
                state.loading = true;
            })
            .addCase(getEmployeeAttendances.fulfilled, (state, action) => {
                state.loading = false;
                state.attendances = action.payload;
            })
            .addCase(getEmployeeAttendances.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload
            })
            .addCase(PunchAttendance.pending, (state, action) => {
                state.loading = true
            })
            .addCase(PunchAttendance.fulfilled, ((state, action) => {
                state.loading = false
                state.AttendanceId = action.payload
            }))

            .addCase(PunchAttendance.rejected, (state, action) => {
                state.error = action.payload
            })
            .addCase(PunchGetData.pending, (state, action) => {
                state.loading = true
            })
            .addCase(PunchGetData.fulfilled, (state, action) => {
                let data = action.payload
                // console.log(date, "data is here");

                if (data.check_in?.Valid && data.check_out?.Valid) {
                    const diffMs =
                        new Date(data.check_out.String) -
                        new Date(data.check_in.String);

                    const hours = Math.floor(diffMs / (1000 * 60 * 60));
                    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

                    state.TotalHours = `${hours}h ${minutes}m`;
                } else {
                    state.TotalHours = "--";
                }


                state.loading = false;
                state.PunchData = action.payload
            })
            .addCase(PunchGetData.rejected, (state, action) => {
                state.error = action.payload
            })
            .addCase(getEmployeeAttendanceLog.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(getEmployeeAttendanceLog.fulfilled, (state, action) => {
                state.loading = false
                state.attendanceLog = action.payload
            })
            .addCase(getEmployeeAttendanceLog.rejected, (state, action) => {
                state.loading = false
                state.attendanceLog = []
                state.error = action.payload
            })
            .addCase(GetLeaveRequestData.pending, (state, action) => {
                state.loading = true

            })
            .addCase(GetLeaveRequestData.fulfilled, (state, action) => {
                state.loading = false
                state.leaves = action.payload
                state.error = null
            })
            .addCase(GetLeaveRequestData.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            .addCase(LeaveStatsData.pending, (state, action) => {
                state.loading = true,
                    state.leaveStatsData = null
                state.error = null
            })
            .addCase(LeaveStatsData.fulfilled, (state, action) => {
                state.loading = false,
                    state.leaveStatsData = action.payload
                state.error = null
            })
            .addCase(LeaveStatsData.rejected, (state, action) => {
                state.loading = false,
                    state.leaveStatsData = null
                state.error = action.payload
            })
            .addCase(getPendingLeaves.pending, (state, action) => {
                state.loading = true,
                    state.pending_leaves = null
                state.error = null
            })
            .addCase(getPendingLeaves.fulfilled, (state, action) => {
                state.loading = false,
                    state.pending_leaves = action.payload
                state.error = null
            })
            .addCase(getPendingLeaves.rejected, (state, action) => {
                state.loading = false,
                    state.pending_leaves = null
                state.error = action.payload
            })
            .addCase(getMyLeaves.pending, (state) => {
                state.myLeavesLoading = true
                state.myLeavesError = null
            })
            .addCase(getMyLeaves.fulfilled, (state, action) => {
                state.myLeavesLoading = false
                state.myLeaves = action.payload
            })
            .addCase(getMyLeaves.rejected, (state, action) => {
                state.myLeavesLoading = false
                state.myLeaves = []
                state.myLeavesError = action.payload
            })
            .addCase(getLeaveTypes.pending, (state) => {
                state.leaveTypesLoading = true
            })
            .addCase(getLeaveTypes.fulfilled, (state, action) => {
                state.leaveTypesLoading = false
                state.leaveTypes = action.payload
            })
            .addCase(getLeaveTypes.rejected, (state) => {
                state.leaveTypesLoading = false
                state.leaveTypes = []
            })
            .addCase(requestLeave.pending, (state) => {
                state.requestingLeave = true
                state.leaveRequestError = null
            })
            .addCase(requestLeave.fulfilled, (state) => {
                state.requestingLeave = false
            })
            .addCase(requestLeave.rejected, (state, action) => {
                state.requestingLeave = false
                // Kept as the server's sentence, so the modal can show exactly
                // why the request was refused.
                state.leaveRequestError = action.payload
            })


    },
});

export const {
    setPersonalInformation,
    setBankDetails,
    setTaxCompliance,
    setDocuments,
    clearAttendanceId,
    clearLeaveRequestError,
    clearUser,
} = userSlice.actions;

export default userSlice.reducer;