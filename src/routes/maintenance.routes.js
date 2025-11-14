// src/routes/maintenance.routes.js
import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import {
  createMaintenance,
  listMaintenance,
  getMaintenance,
  completeMaintenance,
  maintenanceSummary,
} from "../controllers/maintenance.controller.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

// Admin creates maintenance (no invoice yet)
router.post("/", authenticate, allowRoles("admin"), createMaintenance);

// Complete maintenance -> requires invoice upload (multipart)
router.patch("/:id/complete", authenticate, allowRoles("admin"), upload.single("invoice"), completeMaintenance);

// Admin & Driver can list / view maintenance
router.get("/", authenticate, allowRoles("admin", "driver"), listMaintenance);
router.get("/summary", authenticate, allowRoles("admin"), maintenanceSummary);
router.get("/:id", authenticate, allowRoles("admin", "driver"), getMaintenance);

export default router;
