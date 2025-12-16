import axios from "axios";
require("dotenv").config();

const instance = axios.create({
    baseURL: process.env.REACT_APP_BACKEND_URL,
    // withCredentials: true
});

// Always attach latest token if available
    instance.interceptors.request.use(
        (config) => {
        try {
            const rawToken = localStorage.getItem("token");
            if (rawToken) {
                const token = rawToken.replaceAll('"', "");
                config.headers.authorization = `Bearer ${token}`;
            }
        } catch (e) {
            // ignore token errors, proceed without auth header
        }
            return config;
        },
    (error) => Promise.reject(error)
    );

instance.interceptors.response.use((response) => {
    // Thrown error for request with OK status code
    return response.data;
});

export default instance;
