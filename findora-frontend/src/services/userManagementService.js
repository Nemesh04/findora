
import API from "./api";

const userManagementService = {
    getUsers: async (params = {}) => {
        const response = await API.get("/auth/users/", { params });
        return response.data;
    },

    getUser: async (id) => {
        const response = await API.get(`/auth/users/${id}/`);
        return response.data;
    },

    updateUser: async (id, data) => {
        const response = await API.patch(
            `/auth/users/${id}/update/`,
            data
        );
        return response.data;
    },

    updateStatus: async (id, is_active) => {
        const response = await API.patch(
            `/auth/users/${id}/status/`,
            { is_active }
        );
        return response.data;
    },

    updateRole: async (id, role) => {
        const response = await API.patch(
            `/auth/users/${id}/role/`,
            { role }
        );
        return response.data;
    },

    deleteUser: async (id) => {
        const response = await API.delete(
            `/auth/users/${id}/delete/`
        );
        return response.data;
    },

    getStats: async () => {
        const response = await API.get("/auth/users/stats/");
        return response.data;
    }
};

export default userManagementService;
