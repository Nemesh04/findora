import API from "./api";

const notificationServices = {
  getNotifications: async (page = 1) => {
    const response = await API.get("/notifications/", {
      params: { page },
    });
    return response.data;
  },

  getNotification: async (id) => {
    const response = await API.get(`/notifications/${id}/`);
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await API.patch(`/notifications/${id}/read/`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await API.patch("/notifications/mark-all-read/");
    return response.data;
  },

  deleteNotification: async (id) => {
    const response = await API.delete(`/notifications/${id}/`);
    return response.data;
  },

  deleteAllNotifications: async () => {
    const response = await API.delete("/notifications/delete-all/");
    return response.data;
  },
};

export default notificationServices;