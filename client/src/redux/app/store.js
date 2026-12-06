import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../slices/auth/authSlice"
import userReducer from "../slices/user/userSlice"
import departmentReducer from "../slices/Department/departmentSlice"
import designationReducer from "../slices/designation/designationSlice"
import assetReducer from "../slices/Asset/assetSlice"
import leadReducer from "../slices/crm/leadSlice"
import supportReducer from "../slices/support/supportSlice"
import {
    persistStore,
    persistReducer,
} from "redux-persist";

import storageImport from "redux-persist/lib/storage";

const storage = storageImport.default || storageImport;
console.log(storage);

const authPersistConfig = {
    key: "auth",
    storage,
    whitelist: [
        "user",
        "role",
        "isAuthenticated"
    ]
}

const userPersistConfig = {
    key: "user",
    storage,
    whitelist: [
        "AttendanceId",
        "TotalHours",
        "personalInformation",
        "bankDetails",
        "taxCompliance",
        "documents",
    ],
};

const persistedAuthReducer = persistReducer(
    authPersistConfig,
    authReducer
);
const persistedUserReducer = persistReducer(
    userPersistConfig,
    userReducer,
);

export const store = configureStore({
    reducer: {
        auth: persistedAuthReducer,
        user: persistedUserReducer,
        department: departmentReducer,
        designation: designationReducer,
        asset:assetReducer,
        leads:leadReducer,
        support:supportReducer

    },

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});


export const persistor = persistStore(store);

