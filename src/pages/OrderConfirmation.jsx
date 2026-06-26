import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import { ordersAPI } from "../api/orders.js";
import { AuthContext } from "../context/AuthContext.jsx";
import "../styles/OrderConfirmation.css";

export default function OrderConfirmation() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchOrderDetails();
  }, [orderId, user]);

  const fetchOrderDetails = async () => {
    try {
      const response = await ordersAPI.getOrderDetails(orderId);
      setOrder(response.data.order);
      setItems(response.data.items);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Error loading order");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="loading">Loading...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!order) return <p className="error">Order not found</p>;

  return (
    <div className="confirmation-container">
      <div className="confirmation-card">
        <div className="success-badge">✓</div>
        <h1>Order Confirmed!</h1>
        <p className="confirmation-message">
          Thank you for your order. Your order has been successfully placed.
        </p>

        <div className="order-info">
          <div className="info-row">
            <label>Order ID:</label>
            <span>#{order.id}</span>
          </div>
          <div className="info-row">
            <label>Status:</label>
            <span className="status">{order.status}</span>
          </div>
          <div className="info-row">
            <label>Total Amount:</label>
            <span className="amount">${order.total_amount.toFixed(2)}</span>
          </div>
          <div className="info-row">
            <label>Date:</label>
            <span>{new Date(order.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="order-items">
          <h2>Order Items</h2>
          {items.map((item) => (
            <div key={item.id} className="confirmation-item">
              <span>{item.name}</span>
              <span>x{item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="confirmation-actions">
          <button onClick={() => navigate("/my-orders")} className="my-orders-btn">
            View All Orders
          </button>
          <button onClick={() => navigate("/")} className="continue-btn">
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
