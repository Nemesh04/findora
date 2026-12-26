import API from "./api";

const authService = {
    register: async (userData) => {
        const response = await API.post("/auth/register/", userData);
        return response.data;
    },

    login: async (credentials) => {
        const response = await API.post("/auth/login/", credentials);
        const result = response.data.data;

        localStorage.setItem("access_token", result.access);
        localStorage.setItem("refresh_token", result.refresh);
        localStorage.setItem("user", JSON.stringify(result.user));

        return result;
    },

    logout: async () => {
        const refreshToken = localStorage.getItem("refresh_token");

        try {
            await API.post("/auth/logout/", { refresh: refreshToken });
        } finally {
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            localStorage.removeItem("user");
        }
    },

    getProfile: async () => {
        const response = await API.get("/auth/profile/");
        return response.data.data;
    },

    updateProfile: async (profileData) => {
        const response = await API.patch("/auth/profile/", profileData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data.data;
    },

    changePassword: async (passwordData) => {
        const response = await API.post("/auth/change-password/", passwordData);
        return response.data;
    },
};

export default authService;