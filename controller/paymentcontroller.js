

import pool from "../db/pool.js";
import razorpay from "../config/razorpay.js";
import crypto from "crypto";

export const createRazorpayOrder = async (req, res) => {
  const { orderId } = req.body;
  const userId = req.body.user.userId;

  try {
    // Verify order ownership
    const orderResult = await pool.query(
      "SELECT total_amount FROM orders WHERE order_id = $1 AND user_id = $2",
      [orderId, userId]
    );

    if (orderResult.rowCount === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const amountInPaise = Math.round(orderResult.rows[0].total_amount * 100);

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `order_${orderId}`,
    });

    // Create DB payment entry (PENDING)
    await pool.query(
      `INSERT INTO payments
       (order_id, provider, status, gateway_order_id, amount)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        orderId,
        "razorpay",
        "pending",
        razorpayOrder.id,
        orderResult.rows[0].total_amount, // store in rupees
      ]
    );

    res.status(201).json({
      razorpayOrderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: "INR",
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Create Razorpay Order Error:", err);
    res.status(500).json({ message: "Failed to create Razorpay order" });
  }
};


export const razorpayWebhook = async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  try {
    const signature = req.headers["x-razorpay-signature"];
    const body = req.body; // RAW BUFFER

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    if (expectedSignature !== signature) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    const event = JSON.parse(body.toString());

    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;

      await pool.query(
        `UPDATE payments
         SET status = 'success',
             method = $1,
             gateway_payment_id = $2,
             paid_at = CURRENT_TIMESTAMP
         WHERE gateway_order_id = $3`,
        [
          payment.method,       // upi / card / netbanking
          payment.id,
          payment.order_id,
        ]
      );

      await pool.query(
        `UPDATE orders
         SET status = 'paid'
         WHERE order_id = (
           SELECT order_id FROM payments WHERE gateway_order_id = $1
         )`,
        [payment.order_id]
      );
    }

    if (event.event === "payment.failed") {
      const payment = event.payload.payment.entity;

      await pool.query(
        `UPDATE payments
         SET status = 'failed',
             gateway_payment_id = $1
         WHERE gateway_order_id = $2`,
        [payment.id, payment.order_id]
      );
    }

    res.json({ status: "ok" });
  } catch (err) {
    console.error("Webhook Error:", err);
    res.status(500).json({ message: "Webhook processing failed" });
  }
};

export const getPaymentStatus = async (req, res) => {
  const { orderId } = req.params;
  const userId = req.body.user.userId;

  try {
    const result = await pool.query(
      `SELECT p.*
       FROM payments p
       JOIN orders o ON p.order_id = o.order_id
       WHERE p.order_id = $1 AND o.user_id = $2`,
      [orderId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json({ payment: result.rows[0] });
  } catch (err) {
    console.error("Get Payment Status Error:", err);
    res.status(500).json({ message: "Failed to fetch payment status" });
  }
};


