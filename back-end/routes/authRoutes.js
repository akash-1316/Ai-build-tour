
import express from "express";

import {
  registerUser,
  loginUser,
  getMe,
  getAdminMe,
  updateProfile,
  logoutUser,
  logoutAdmin,
  getAllParticipants
} from "../controllers/authController.js";

import {
  protect,
  protectAdmin
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Participant session
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);
router.post("/logout", logoutUser);

// Admin session
router.get("/admin/me", protectAdmin, getAdminMe);
router.post("/admin/logout", logoutAdmin);

// Admin participant management
router.get(
  "/admin/participants",
  protectAdmin,
  getAllParticipants
);

export default router;
