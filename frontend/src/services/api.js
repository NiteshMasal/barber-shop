import apiClient from "./apiClient";

// Auth APIs
export const authAPI = {
  signup: (data) => apiClient.post("/auth/signup", data),
  login: (data) => apiClient.post("/auth/login", data),
  logout: () => apiClient.post("/auth/logout"),
  getCurrentUser: () => apiClient.get("/auth/me"),
  updateProfile: (data) => apiClient.put("/auth/profile", data),
};

// Barber Shop APIs
export const barberShopAPI = {
  getAllShops: (params) => apiClient.get("/barber-shops", { params }),
  getShopById: (id) => apiClient.get(`/barber-shops/${id}`),
  createShop: (data) => apiClient.post("/barber-shops", data),
  updateShop: (id, data) => apiClient.put(`/barber-shops/${id}`, data),
  deleteShop: (id) => apiClient.delete(`/barber-shops/${id}`),
  getOwnerShop: () => apiClient.get("/barber-shops/owner/my-shop"),
};

// Barber APIs
export const barberAPI = {
  getBarbersByShop: (shopId) => apiClient.get(`/barbers/shop/${shopId}`),
  getBarberById: (id) => apiClient.get(`/barbers/${id}`),
  addBarber: (data) => apiClient.post("/barbers", data),
  updateProfile: (id, data) => apiClient.put(`/barbers/${id}`, data),
  updateAvailability: (id, data) =>
    apiClient.put(`/barbers/${id}/availability`, data),
  removeBarber: (id) => apiClient.delete(`/barbers/${id}`),
  getAppointments: (id) => apiClient.get(`/barbers/${id}/appointments`),
  resetPassword: (id) => apiClient.post(`/barbers/${id}/reset-password`),
  getMyProfile: () => {
    // Get current user's barber profile by finding from shop barbers
    return apiClient.get("/auth/me").then((userRes) => {
      const user = userRes.data.data;
      if (!user.barberShopId) {
        throw new Error("User is not associated with a barber shop");
      }
      return apiClient
        .get(`/barbers/shop/${user.barberShopId}`)
        .then((barbersRes) => {
          const barbers = barbersRes.data.data || [];
          const myBarber = barbers.find(
            (b) => b.userId?._id === user._id || b.userId === user._id,
          );
          if (!myBarber) {
            throw new Error("Barber profile not found");
          }
          return { data: { data: myBarber } };
        });
    });
  },
};

// Service APIs
export const serviceAPI = {
  getServicesByShop: (shopId) => apiClient.get(`/services/shop/${shopId}`),
  getServiceById: (id) => apiClient.get(`/services/${id}`),
  createService: (data) => apiClient.post("/services", data),
  updateService: (id, data) => apiClient.put(`/services/${id}`, data),
  deleteService: (id) => apiClient.delete(`/services/${id}`),
};

// Appointment APIs
export const appointmentAPI = {
  getAvailableSlots: (params) =>
    apiClient.get("/appointments/slots", { params }),
  createAppointment: (data) => apiClient.post("/appointments", data),
  getCustomerAppointments: () =>
    apiClient.get("/appointments/customer/my-appointments"),
  getShopAppointments: (shopId) =>
    apiClient.get(`/appointments/shop/${shopId}`),
  updateStatus: (id, data) => apiClient.put(`/appointments/${id}/status`, data),
  cancelAppointment: (id, data) =>
    apiClient.put(`/appointments/${id}/cancel`, data),
  rescheduleAppointment: (id, data) =>
    apiClient.put(`/appointments/${id}/reschedule`, data),
};

// Review APIs
export const reviewAPI = {
  getShopReviews: (shopId, params) =>
    apiClient.get(`/reviews/shop/${shopId}`, { params }),
  getBarberReviews: (barberId, params) =>
    apiClient.get(`/reviews/barber/${barberId}`, { params }),
  getMyReviews: () => apiClient.get("/reviews/customer/my"),
  createReview: (data) => apiClient.post("/reviews", data),
  updateReview: (id, data) => apiClient.put(`/reviews/${id}`, data),
  deleteReview: (id) => apiClient.delete(`/reviews/${id}`),
  markHelpful: (id) => apiClient.put(`/reviews/${id}/helpful`),
};
