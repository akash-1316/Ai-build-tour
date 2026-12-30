
import express from "express";

import {
  createTeam,
  getMyTeam,
  getAllTeams
} from "../controllers/teamController.js";

import {
  protect,
  protectAdmin
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createTeam);
router.get("/my", protect, getMyTeam);

router.get("/admin/all", protectAdmin, getAllTeams);

export default router;
