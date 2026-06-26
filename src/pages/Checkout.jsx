import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext.jsx";
import { AuthContext } from "../context/AuthContext.jsx";
import { ordersAPI } from "../api/orders.js";
import "../styles/Checkout.css";

export default function Checkout() {
  const { user } = useContext(AuthContext);
  const { cart, fetchCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!user) {
    navigate("/login");
    return null;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="checkout-container">
        <p>Your cart is empty</p>
        <button onClick={() => navigate("/")}>Continue Shopping</button>
      </div>
    );
  }

  const handleCheckout = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await ordersAPI.checkout();
      await fetchCart();
      navigate(`/order-confirmation/${response.data.order.id}`);
    } catch (err) {
      setError(err.response?.data?.error || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      {error && <p className="error">{error}</p>}

      <div className="checkout-content">
        <div className="order-review">
          <h2>Order Review</h2>
          {cart.items.map((item) => (
            <div key={item.id} className="review-item">
              <span>{item.name}</span>
              <span>x{item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="review-total">
            <span>Total:</span>
            <span>${cart.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="shipping-info">
          <h2>Shipping Address</h2>
          <div className="info-group">
            <label>Name</label>
            <p>{user.name}</p>
          </div>
          <div className="info-group">
            <label>Email</label>
            <p>{user.email}</p>
          </div>
          <p className="note">Note: Add full shipping address functionality in production</p>
        </div>
      </div>

      <div className="checkout-actions">
        <button
          onClick={() => navigate("/cart")}
          className="back-btn"
        >
          Back to Cart
        </button>
        <button
          onClick={handleCheckout}
          disabled={loading}
          className="confirm-btn"
        >
          {loading ? "Processing..." : "Confirm Order"}
        </button>
      </div>
    </div>
  );
}
