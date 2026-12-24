import { Router } from "express";

import {
  uploadResume,
  getResumeById,
  deleteResume,
  getAllResumes,
  renameResume,
  downloadResume,
} from "../controllers/resume.controller.js";

import {
  protect,
  requireVerifiedEmail,
} from "../middleware/auth.middleware.js";

import {
  resumeUpload,
  uploadLimiter,
} from "../middleware/upload.middleware.js";

import {
  uploadUserRateLimiter,
} from "../middleware/rateLimiter.middleware.js";

import {
  asyncHandler,
} from "../utils/asyncHandler.js";

const router = Router();

// Authentication
router.use(protect);

router.use(requireVerifiedEmail);

// Get all resumes
router.get(
  "/",
  asyncHandler(getAllResumes)
);

// Upload resume
router.post(
  "/upload",
  uploadLimiter,
  uploadUserRateLimiter,
  resumeUpload.single("resume"),
  asyncHandler(uploadResume)
);

// Download original PDF
router.get(
  "/:id/download",
  asyncHandler(downloadResume)
);

// Rename resume
router.patch(
  "/:id/rename",
  asyncHandler(renameResume)
);

// Get resume details
router.get(
  "/:id",
  asyncHandler(getResumeById)
);

// Delete resume
router.delete(
  "/:id",
  asyncHandler(deleteResume)
);

export default router;