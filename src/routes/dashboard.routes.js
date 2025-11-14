import express from "express";
import { Op } from "sequelize";
import { Mission } from "../models/Mission.js";
import { Complaint } from "../models/Complaint.js";
import { Maintenance } from "../models/Maintenance.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { Car } from "../models/Car.js";
import { User } from "../models/User.js";
import {
  getOverview,
  getCarStats,
  getMissions,
  getCarDetails
} from "../controllers/dashboard.controller.js";

const router = express.Router();

// Admin only
router.get("/overview", authenticate, allowRoles("admin"), getOverview);

// Admin only
router.get("/car-stats", authenticate, allowRoles("admin"), getCarStats);

// Admin & Driver
router.get("/missions", authenticate, allowRoles("admin", "driver"), getMissions);

// New route: Admin only - full car details view
router.get("/car-details", authenticate, allowRoles("admin"), getCarDetails);

/**
 * 🟢 Active Missions
 * For dashboard "Active Missions" section
 */
router.get("/missions/active", authenticate, allowRoles("admin", "driver"), async (req, res) => {
  try {
    const activeMissions = await Mission.findAll({
      where: { status: "in_progress" },
      include: [
        { model: Car, attributes: ["id", "plateNumber"] },
        { model: User, attributes: ["id", "name"] }
      ],
      order: [["updatedAt", "DESC"]],
      limit: 5,
    });

    const formatted = activeMissions.map(m => ({
      id: m.id,
      status: m.status,
      car: m.Car,
      driver: m.User,
      destination: m.dropLocation
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching active missions:", error);
    res.status(500).json({ message: "Failed to fetch active missions" });
  }
});


/**
 * 🟡 Recent Alerts
 * Includes complaints, pending maintenance, and maintenance due soon (within 3 days)
 */
router.get("/alerts/recent", async (req, res) => {
  try {
    const complaints = await Complaint.findAll({
      order: [["createdAt", "DESC"]],
      limit: 5,
    });

    const maintenance = await Maintenance.findAll({
      where: { status: "pending" },
      order: [["date", "ASC"]],
      limit: 5,
    });

    const alerts = [
      ...complaints.map(c => ({
        id: c.id,
        type: "Complaint",
        message: c.title || "Issue reported",
        createdAt: c.createdAt
      })),
      ...maintenance.map(m => ({
        id: m.id,
        type: "Pending Maintenance",
        message: `${m.type} due`,
        createdAt: m.date
      }))
    ];

    // ✅ NEW: Maintenance due soon (within 3 days)
    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);

    const dueSoonMaintenances = await Maintenance.findAll({
      where: {
        status: "pending",
        date: { [Op.between]: [today, threeDaysFromNow] },
      },
      order: [["date", "ASC"]],
    });

    res.json({
      complaints,
      maintenance,
      alerts,
      dueSoonMaintenances, // 👈 added field for dashboard alerts
    });
  } catch (error) {
    console.error("Error fetching recent alerts:", error);
    res.status(500).json({ message: "Failed to fetch recent alerts" });
  }
});

// // Get all drivers
// router.get("/drivers", authenticate, allowRoles("admin"), getDrivers);

export default router;
