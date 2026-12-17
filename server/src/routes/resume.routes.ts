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
  asyncHandler,
} from "../utils/asyncHandler.js";

const router = Router();

router.use(protect);
router.use(requireVerifiedEmail);

router.get(
  "/",
  asyncHandler(getAllResumes)
);

router.post(
  "/upload",
  uploadLimiter,
  resumeUpload.single("resume"),
  asyncHandler(uploadResume)
);

router.get(
  "/:id/download",
  asyncHandler(downloadResume)
);

router.patch(
  "/:id/rename",
  asyncHandler(renameResume)
);

router.get(
  "/:id",
  asyncHandler(getResumeById)
);

router.delete(
  "/:id",
  asyncHandler(deleteResume)
);

export default router;