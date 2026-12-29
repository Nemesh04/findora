
import axios from "axios";

const API = axios.create({
    baseURL: process.env.REACT_APP_API_BASE_URL,
});

// Request Interceptor
API.interceptors.request.use(
    (config) => {
        const accessToken = localStorage.getItem("access_token");

        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        // FormData ke liye browser ko Content-Type set karne do.
        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];
            delete config.headers["content-type"];
        } else {
            config.headers["Content-Type"] = "application/json";
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor
API.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("/auth/login/") &&
            !originalRequest.url?.includes("/auth/token/refresh/")
        ) {
            originalRequest._retry = true;

            const refreshToken = localStorage.getItem("refresh_token");

            if (refreshToken) {
                try {
                    const response = await axios.post(
                        `${process.env.REACT_APP_API_BASE_URL}/auth/token/refresh/`,
                        { refresh: refreshToken }
                    );

                    const newAccessToken =
                        response.data.data?.access || response.data.access;

                    if (!newAccessToken) {
                        throw new Error("Access token not received.");
                    }

                    localStorage.setItem("access_token", newAccessToken);

                    originalRequest.headers.Authorization =
                        `Bearer ${newAccessToken}`;

                    return API(originalRequest);
                } catch (refreshError) {
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh_token");
                    localStorage.removeItem("user");

                    window.location.href = "/login";

                    return Promise.reject(refreshError);
                }
            }
        }

        return Promise.reject(error);
    }
);

export default API;
