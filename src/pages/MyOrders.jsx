import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import { ordersAPI } from "../api/orders.js";
import "../styles/MyOrders.css";

export default function MyOrders() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await ordersAPI.getMyOrders();
      setOrders(response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Error loading orders");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    try {
      await ordersAPI.cancelOrder(orderId);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.error || "Error cancelling order");
    }
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="my-orders-container">
      <h1>My Orders</h1>

      {error && <p className="error">{error}</p>}

      {orders.length === 0 ? (
        <p className="no-orders">You haven't placed any orders yet.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <span className="order-id">Order #{order.id}</span>
                <span className={`status ${order.status}`}>{order.status}</span>
              </div>
              <div className="order-details">
                <div className="detail-row">
                  <label>Date:</label>
                  <span>{new Date(order.created_at).toLocaleDateString()}</span>
                </div>
                <div className="detail-row">
                  <label>Amount:</label>
                  <span>${order.total_amount.toFixed(2)}</span>
                </div>
              </div>
              <div className="order-actions">
                <button
                  onClick={() => navigate(`/order-details/${order.id}`)}
                  className="details-btn"
                >
                  View Details
                </button>
                {order.status === "pending" && (
                  <button
                    onClick={() => handleCancelOrder(order.id)}
                    className="cancel-btn"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
