import api from "./axios.js";

export const cartAPI = {
  getCart: () => api.get("/cart"),
  addToCart: (data) => api.post("/cart/add", data),
  updateItem: (cartItemId, data) => api.put(`/cart/item/${cartItemId}`, data),
  removeItem: (cartItemId) => api.delete(`/cart/item/${cartItemId}`),
};
