import express from "express";
import pool from "../db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Get cart
router.get("/", verifyToken, async (req, res) => {
  try {
    let cartResult = await pool.query("SELECT * FROM cart WHERE user_id = $1", [req.user.userId]);

    let cartId = null;
    if (cartResult.rows.length === 0) {
      const newCart = await pool.query(
        "INSERT INTO cart (user_id) VALUES ($1) RETURNING id",
        [req.user.userId]
      );
      cartId = newCart.rows[0].id;
    } else {
      cartId = cartResult.rows[0].id;
    }

    const itemsResult = await pool.query(
      "SELECT ci.id, ci.quantity, p.id as product_id, p.name, p.price, p.image_url, p.stock FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.cart_id = $1",
      [cartId]
    );

    const items = itemsResult.rows;
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    res.json({
      cartId,
      items,
      total,
      itemCount: items.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add to cart
router.post("/add", verifyToken, async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    if (!product_id || quantity < 1) {
      return res.status(400).json({ error: "Invalid product_id or quantity" });
    }

    // Get or create cart
    let cartResult = await pool.query("SELECT * FROM cart WHERE user_id = $1", [req.user.userId]);
    let cartId = null;

    if (cartResult.rows.length === 0) {
      const newCart = await pool.query(
        "INSERT INTO cart (user_id) VALUES ($1) RETURNING id",
        [req.user.userId]
      );
      cartId = newCart.rows[0].id;
    } else {
      cartId = cartResult.rows[0].id;
    }

    // Check if product exists in cart
    const existingItem = await pool.query(
      "SELECT * FROM cart_items WHERE cart_id = $1 AND product_id = $2",
      [cartId, product_id]
    );

    let result;
    if (existingItem.rows.length > 0) {
      result = await pool.query(
        "UPDATE cart_items SET quantity = quantity + $1, updated_at = CURRENT_TIMESTAMP WHERE cart_id = $2 AND product_id = $3 RETURNING *",
        [quantity, cartId, product_id]
      );
    } else {
      result = await pool.query(
        "INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *",
        [cartId, product_id, quantity]
      );
    }

    res.json({ message: "Item added to cart", cartItem: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update cart item quantity
router.put("/item/:cartItemId", verifyToken, async (req, res) => {
  try {
    const { quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ error: "Quantity must be at least 1" });
    }

    const result = await pool.query(
      "UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *",
      [quantity, req.params.cartItemId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    res.json({ message: "Cart item updated", cartItem: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove from cart
router.delete("/item/:cartItemId", verifyToken, async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM cart_items WHERE id = $1 RETURNING *", [req.params.cartItemId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    res.json({ message: "Item removed from cart", cartItem: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
