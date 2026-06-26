import { createContext, useState, useEffect } from "react";
import { cartAPI } from "../api/cart.js";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoading(true);
    try {
      const response = await cartAPI.getCart();
      setCart(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [localStorage.getItem("token")]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      await cartAPI.addToCart({ product_id: productId, quantity });
      await fetchCart();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const updateItemQuantity = async (cartItemId, quantity) => {
    try {
      await cartAPI.updateItem(cartItemId, { quantity });
      await fetchCart();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      await cartAPI.removeItem(cartItemId);
      await fetchCart();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        addToCart,
        updateItemQuantity,
        removeFromCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
