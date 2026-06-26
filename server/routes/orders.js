import express from "express";
import pool from "../db.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Checkout - Create order from cart
router.post("/checkout", verifyToken, async (req, res) => {
  try {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Get user's cart
      const cartResult = await client.query("SELECT * FROM cart WHERE user_id = $1", [req.user.userId]);
      if (cartResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ error: "Cart not found" });
      }

      const cartId = cartResult.rows[0].id;

      // Get cart items
      const itemsResult = await client.query(
        "SELECT ci.*, p.price, p.stock FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.cart_id = $1",
        [cartId]
      );

      if (itemsResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: "Cart is empty" });
      }

      // Calculate total and check stock
      let totalAmount = 0;
      for (const item of itemsResult.rows) {
        if (item.quantity > item.stock) {
          await client.query("ROLLBACK");
          return res.status(400).json({ error: `Insufficient stock for product ${item.product_id}` });
        }
        totalAmount += item.price * item.quantity;
      }

      // Create order
      const orderResult = await client.query(
        "INSERT INTO orders (user_id, total_amount, status) VALUES ($1, $2, $3) RETURNING *",
        [req.user.userId, totalAmount, "pending"]
      );

      const orderId = orderResult.rows[0].id;

      // Create order items and update product stock
      for (const item of itemsResult.rows) {
        await client.query(
          "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)",
          [orderId, item.product_id, item.quantity, item.price]
        );

        await client.query(
          "UPDATE products SET stock = stock - $1 WHERE id = $2",
          [item.quantity, item.product_id]
        );
      }

      // Clear cart
      await client.query("DELETE FROM cart_items WHERE cart_id = $1", [cartId]);

      await client.query("COMMIT");

      res.status(201).json({
        message: "Order created successfully",
        order: orderResult.rows[0],
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Confirm order (mark as confirmed)
router.put("/:orderId/confirm", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3 RETURNING *",
      ["confirmed", req.params.orderId, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ message: "Order confirmed", order: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get my orders
router.get("/", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get order details
router.get("/:orderId", verifyToken, async (req, res) => {
  try {
    const orderResult = await pool.query(
      "SELECT * FROM orders WHERE id = $1 AND user_id = $2",
      [req.params.orderId, req.user.userId]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const itemsResult = await pool.query(
      "SELECT oi.*, p.name, p.image_url FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = $1",
      [req.params.orderId]
    );

    res.json({
      order: orderResult.rows[0],
      items: itemsResult.rows,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel order
router.put("/:orderId/cancel", verifyToken, async (req, res) => {
  try {
    const orderResult = await pool.query(
      "SELECT * FROM orders WHERE id = $1 AND user_id = $2",
      [req.params.orderId, req.user.userId]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (orderResult.rows[0].status !== "pending") {
      return res.status(400).json({ error: "Can only cancel pending orders" });
    }

    // Return stock
    const itemsResult = await pool.query(
      "SELECT * FROM order_items WHERE order_id = $1",
      [req.params.orderId]
    );

    for (const item of itemsResult.rows) {
      await pool.query(
        "UPDATE products SET stock = stock + $1 WHERE id = $2",
        [item.quantity, item.product_id]
      );
    }

    const result = await pool.query(
      "UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *",
      ["cancelled", req.params.orderId]
    );

    res.json({ message: "Order cancelled", order: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
