import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import {
  createMission,
  assignMission,
  updateMissionStatus,
  listMissions,
  generateMissionHistoryPDF,
  getActiveMissions
} from "../controllers/mission.controller.js";

const router = express.Router();

// Admin
router.post("/", authenticate, allowRoles("admin"), createMission);
router.post("/:id/assign", authenticate, allowRoles("admin"), assignMission);

// Driver
router.patch("/:id/status", authenticate, allowRoles("driver"), updateMissionStatus);

// Admin & Driver
router.get("/", authenticate, allowRoles("admin", "driver"), listMissions);
router.get("/history/pdf", authenticate, allowRoles("admin"), generateMissionHistoryPDF);

// Active missions (used by dashboard)
router.get("/active", authenticate, allowRoles("admin","driver"), getActiveMissions);
export default router;
