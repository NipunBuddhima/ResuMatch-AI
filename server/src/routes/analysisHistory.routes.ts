import { Router } from "express";

import { protect } from
  "../middleware/auth.middleware.js";

import {
  getHistory,
  getReportById,
  deleteReport,
} from "../controllers/analysisHistory.controller.js";

const router = Router();

router.use(protect);

router.get("/", getHistory);

router.get("/:id", getReportById);

router.delete("/:id", deleteReport);

export default router;