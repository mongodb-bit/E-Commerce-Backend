import express from "express";
import {
  createRazorpayOrder,
  razorpayWebhook,
  getPaymentStatus,
} from "../controller/paymentcontroller.js";

import authMiddleware from "../middleware/middleware.js";

const router = express.Router();

/**
 * ------------------------------------
 * USER AUTHENTICATED ROUTES
 * ------------------------------------
 */

// Step 1: Create Razorpay order (before checkout)
router.post(
  "/razorpay/create-order",
  authMiddleware,
  createRazorpayOrder
);

// Step 2: Get payment status for an order
router.get(
  "/status/:orderId",
  authMiddleware,
  getPaymentStatus
);

/**
 * ------------------------------------
 * RAZORPAY WEBHOOK (NO AUTH)
 * ------------------------------------
 * This route is called by Razorpay servers
 */
router.post(
  "/razorpay/webhook",
  express.raw({ type: "application/json" }),
  razorpayWebhook
);

export default router;
