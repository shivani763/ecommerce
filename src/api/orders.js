import api from "./axios.js";

export const ordersAPI = {
  checkout: () => api.post("/orders/checkout"),
  getMyOrders: () => api.get("/orders"),
  getOrderDetails: (orderId) => api.get(`/orders/${orderId}`),
  confirmOrder: (orderId) => api.put(`/orders/${orderId}/confirm`),
  cancelOrder: (orderId) => api.put(`/orders/${orderId}/cancel`),
};
