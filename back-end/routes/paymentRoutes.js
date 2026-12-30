
import express from "express";

import {
  submitPayment,
  getMyPayment,
  getAllPayments,
  updatePaymentStatus
} from "../controllers/paymentController.js";

import {
  protect,
  protectAdmin
} from "../middleware/authMiddleware.js";

import paymentUpload from "../middleware/paymentUpload.js";

const router = express.Router();

// Participant routes
router.post(
  "/submit",
  protect,
  paymentUpload.single("screenshot"),
  submitPayment
);

router.get("/my", protect, getMyPayment);

// Admin routes
router.get("/admin/all", protectAdmin, getAllPayments);

router.patch(
  "/admin/:id/status",
  protectAdmin,
  updatePaymentStatus
);

export default router;
