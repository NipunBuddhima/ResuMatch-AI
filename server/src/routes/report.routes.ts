import { Router } from "express";

import {
  protect,
} from "../middleware/auth.middleware.js";

import {
  reportDownloadLimiter,
} from "../middleware/rateLimiter.middleware.js";

import {
  downloadAnalysisPdf,
  downloadJobMatchPdf,
} from "../controllers/report.controller.js";

const router = Router();

router.use(protect);

router.use(reportDownloadLimiter);

router.get(
  "/job-matches/:matchId/pdf",
  downloadJobMatchPdf
);

router.get(
  "/:analysisId/pdf",
  downloadAnalysisPdf
);

export default router;