import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import { ordersAPI } from "../api/orders.js";
import "../styles/OrderDetails.css";

export default function OrderDetails() {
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

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    try {
      await ordersAPI.cancelOrder(orderId);
      await fetchOrderDetails();
    } catch (err) {
      alert(err.response?.data?.error || "Error cancelling order");
    }
  };

  if (loading) return <p className="loading">Loading...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!order) return <p className="error">Order not found</p>;

  return (
    <div className="order-details-container">
      <button onClick={() => navigate("/my-orders")} className="back-btn">
        ← Back to Orders
      </button>

      <div className="order-details-card">
        <h1>Order Details</h1>

        <div className="order-info">
          <div className="info-section">
            <h2>Order Information</h2>
            <div className="info-row">
              <label>Order ID:</label>
              <span>#{order.id}</span>
            </div>
            <div className="info-row">
              <label>Status:</label>
              <span className={`status ${order.status}`}>{order.status}</span>
            </div>
            <div className="info-row">
              <label>Order Date:</label>
              <span>{new Date(order.created_at).toLocaleDateString()}</span>
            </div>
            <div className="info-row">
              <label>Last Updated:</label>
              <span>{new Date(order.updated_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="items-section">
            <h2>Items</h2>
            <div className="items-table">
              <div className="table-header">
                <span>Product</span>
                <span>Quantity</span>
                <span>Price</span>
                <span>Total</span>
              </div>
              {items.map((item) => (
                <div key={item.id} className="table-row">
                  <span>{item.name}</span>
                  <span>{item.quantity}</span>
                  <span>${item.price.toFixed(2)}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="order-total">
            <span>Total Amount:</span>
            <span>${order.total_amount.toFixed(2)}</span>
          </div>
        </div>

        {order.status === "pending" && (
          <div className="order-actions">
            <button onClick={handleCancelOrder} className="cancel-btn">
              Cancel Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
