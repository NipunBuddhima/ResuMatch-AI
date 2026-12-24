import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

// Liveness check
router.get("/live", (_req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

// Database connection readiness
router.get("/ready", (_req, res) => {
  const isConnected =
    mongoose.connection.readyState === 1;

  res.status(
    isConnected ? 200 : 503
  ).json({
    status: isConnected
      ? "ready"
      : "not_ready",
  });
});

export default router;