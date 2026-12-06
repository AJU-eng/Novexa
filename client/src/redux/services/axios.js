

import axios from "axios";
export const imageUrl =  "http://localhost:8080";
;

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
});

export default api;