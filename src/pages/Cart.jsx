import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext.jsx";
import { AuthContext } from "../context/AuthContext.jsx";
import "../styles/Cart.css";

export default function Cart() {
  const { user } = useContext(AuthContext);
  const { cart, updateItemQuantity, removeFromCart } = useContext(CartContext);
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="cart-container">
        <p>
          Please <a href="/login">login</a> to view your cart
        </p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="cart-container">
        <h1>Shopping Cart</h1>
        <p className="empty-cart">Your cart is empty</p>
        <button onClick={() => navigate("/")} className="continue-btn">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h1>Shopping Cart</h1>

      <div className="cart-content">
        <div className="cart-items">
          {cart.items.map((item) => (
            <div key={item.id} className="cart-item">
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="item-image"
                />
              )}
              <div className="item-info">
                <h3>{item.name}</h3>
                <p className="item-price">${item.price}</p>
              </div>

              <div className="item-controls">
                <div className="quantity-controls">
                  <button
                    onClick={() =>
                      updateItemQuantity(
                        item.id,
                        Math.max(1, item.quantity - 1),
                      )
                    }
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>
                  <input type="number" value={item.quantity} readOnly />
                  <button
                    onClick={() =>
                      updateItemQuantity(item.id, item.quantity + 1)
                    }
                    disabled={item.quantity >= item.stock}
                  >
                    +
                  </button>
                </div>

                <p className="item-total">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="remove-btn"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>${cart.total.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping:</span>
            <span>Free</span>
          </div>
          <div className="summary-row total">
            <span>Total:</span>
            <span>${cart.total.toFixed(2)}</span>
          </div>

          <button
            onClick={() => navigate("/checkout")}
            className="checkout-btn"
          >
            Proceed to Checkout
          </button>

          <button
            onClick={() => navigate("/")}
            className="continue-shopping-btn"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
