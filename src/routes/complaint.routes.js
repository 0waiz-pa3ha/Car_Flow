import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import {
  createComplaint,
  listComplaints,
  updateComplaintStatus,
} from "../controllers/complaint.controller.js";

const router = express.Router();

router.get("/", authenticate, listComplaints);
router.post("/", authenticate, createComplaint);

//  Admin can update complaint status
router.patch("/:id/status", authenticate, allowRoles("admin"), updateComplaintStatus);

export default router;
