import API from "./api";

const BASE_URL = "/categories/";

const categoryManagementService = {
    getAll: (params = {}) => API.get(BASE_URL, { params }),

    create: (formData) =>
        API.post(BASE_URL, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        }),

    update: (id, formData) =>
        API.patch(`${BASE_URL}${id}/`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        }),

    delete: (id) => API.delete(`${BASE_URL}${id}/`),
};

export default categoryManagementService;