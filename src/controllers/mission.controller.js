// src/controllers/mission.controller.js
import { Mission } from "../models/Mission.js";
import { User } from "../models/User.js";
import { Car } from "../models/Car.js";
import { Role } from "../models/Role.js";
import { Op } from "sequelize";
import PDFDocument from "pdfkit";
import { sendEmail } from "../utils/email.js";  // ✅ already exists

// ====================== CREATE MISSION ======================
export const createMission = async (req, res) => {
  try {
    const { title, pickupLocation, dropLocation, description } = req.body;
    if (!title || !pickupLocation || !dropLocation) {
      return res.status(400).json({ message: "Title, pickup, and drop are required" });
    }
    const mission = await Mission.create({ title, pickupLocation, dropLocation, description });
    res.status(201).json({ message: "Mission created", mission });
  } catch (err) {
    console.error("Create mission error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ====================== ASSIGN MISSION ======================
export const assignMission = async (req, res) => {
  try {
    const { driverId, carId } = req.body;
    const mission = await Mission.findByPk(req.params.id);
    if (!mission) return res.status(404).json({ message: "Mission not found" });

    mission.driverId = driverId;
    mission.carId = carId;
    mission.status = "pending";
    await mission.save();

    // Mail Notify driver about new assignment
    const driver = await User.findByPk(driverId);
    if (driver) {
      await sendEmail({
        to: driver.email,
        subject: "New Mission Assigned",
        html: `<p>Dear ${driver.name},</p>
        <p>You have been assigned a new mission: <b>${mission.title}</b></p>
        <p>Pickup: ${mission.pickupLocation}<br/>Drop: ${mission.dropLocation}</p>`,
      });
    }

    res.json({ message: "Mission assigned", mission });
  } catch (err) {
    console.error("Assign mission error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ====================== UPDATE MISSION STATUS ======================
export const updateMissionStatus = async (req, res) => {
  try {
    const mission = await Mission.findByPk(req.params.id, { include: [User, Car] });
    if (!mission) return res.status(404).json({ message: "Mission not found" });

    const { status, tripDistance, fuelUsed, accidentInfo, emergencyInfo } = req.body;

    const allowed = ["pending", "accepted", "rejected", "in_progress", "completed"];
    if (status && !allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    if (status) mission.status = status;
    if (typeof tripDistance !== "undefined") mission.tripDistance = tripDistance;
    if (typeof fuelUsed !== "undefined") mission.fuelUsed = fuelUsed;
    if (accidentInfo) mission.accidentInfo = accidentInfo;
    if (emergencyInfo) mission.emergencyInfo = emergencyInfo;

    // ===== Car availability + timing =====
    if (status === "in_progress") {
      mission.startTime = new Date();
      if (mission.carId) {
        const car = await Car.findByPk(mission.carId);
        if (car) {
          car.status = "onMission";
          await car.save();
        }
      }
    }

    if (status === "completed") {
      mission.endTime = new Date();
      if (mission.carId) {
        const car = await Car.findByPk(mission.carId);
        if (car) {
          car.status = "free";
          await car.save();
        }
      }

      // Mail Notify Admin(s) on mission completion
      const adminRole = await Role.findOne({ where: { name: "admin" } });
      if (adminRole) {
        const admins = await User.findAll({ where: { roleId: adminRole.id } });
        for (const admin of admins) {
          await sendEmail({
            to: admin.email,
            subject: `Mission Completed: ${mission.title}`,
            html: `<p>Driver <b>${mission.User?.name || "Unknown"}</b> has completed the mission <b>${mission.title}</b>.</p>
                   <p>Pickup: ${mission.pickupLocation}<br/>Drop: ${mission.dropLocation}</p>`,
          });
        }
      }
    }

    // Mail Emergency Notification
    if (emergencyInfo) {
      const adminRole = await Role.findOne({ where: { name: "admin" } });
      if (adminRole) {
        const admins = await User.findAll({ where: { roleId: adminRole.id } });
        for (const admin of admins) {
          await sendEmail({
            to: admin.email,
            subject: "🚨 Emergency Alert - Mission",
            html: `<p>Driver <b>${mission.User?.name || "Unknown"}</b> reported an emergency during mission <b>${mission.title}</b>.</p>
                   <p>Details: ${emergencyInfo}</p>`,
          });
        }
      }
    }

    await mission.save();
    res.json({ message: "Mission updated", mission });
  } catch (err) {
    console.error("Mission update error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ====================== LIST MISSIONS (FILTERS) ======================
export const listMissions = async (req, res) => {
  try {
    const where = {};

    // ✅ Filter by driver name (admin only)
    if (req.query.driverName && req.user.role === "admin") {
      const drivers = await User.findAll({
        where: { name: { [Op.iLike]: `%${req.query.driverName}%` } },
        attributes: ["id"],
      });
      const driverIds = drivers.map((d) => d.id);
      where.driverId = { [Op.in]: driverIds };
    }

    // ✅ Filter by driverId (optional direct filter)
    if (req.query.driverId && req.user.role === "admin") {
      where.driverId = req.query.driverId;
    }

    // ✅ Filter by status
    if (req.query.status) {
      where.status = req.query.status;
    }

    // ✅ Filter by month
    if (req.query.month) {
      const month = req.query.month;
      const start = new Date(`${month}-01`);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      where.createdAt = { [Op.between]: [start, end] };
    }

    // ✅ Completed-only mode (for driver complaints)
    if (req.query.completedOnly === "true") {
      where.status = "completed";
      if (req.user.role === "driver") where.driverId = req.user.id;
    } else if (req.user.role === "driver") {
      where.driverId = req.user.id;
    }

    const missions = await Mission.findAll({
      where,
      include: [
        { model: Car, attributes: ["id", "plateNumber", "model", "manufacturer"] },
        { model: User, attributes: ["id", "name", "email", "phone"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(missions);
  } catch (err) {
    console.error("List missions error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ====================== ACTIVE MISSIONS ======================
export const getActiveMissions = async (req, res) => {
  try {
    const missions = await Mission.findAll({
      where: { status: "in_progress" },
      include: [{ model: Car }, { model: User }],
    });
    res.json(missions);
  } catch (error) {
    console.error("Error fetching active missions:", error);
    res.status(500).json({ error: "Failed to fetch active missions" });
  }
};

// ====================== PDF EXPORT ======================
export const generateMissionHistoryPDF = async (req, res) => {
  try {
    const { month, driverId } = req.query;
    if (!month) return res.status(400).json({ message: "Month (YYYY-MM) is required" });
    if (!driverId) return res.status(400).json({ message: "Driver ID is required for admin PDF" });

    const start = new Date(`${month}-01`);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);

    const driver = await User.findByPk(driverId, {
      attributes: ["id", "name", "email"],
    });
    if (!driver) return res.status(404).json({ message: "Driver not found" });

    const missions = await Mission.findAll({
      where: {
        driverId,
        status: "completed",
        createdAt: { [Op.between]: [start, end] },
      },
      include: [
        { model: Car, attributes: ["plateNumber", "model"] },
        { model: User, attributes: ["name"] },
      ],
      order: [["createdAt", "ASC"]],
    });

    if (missions.length === 0) {
      return res.status(404).json({ message: "No completed missions found for this driver and month" });
    }

    // ✅ Create the PDF
    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${driver.name}-mission-history-${month}.pdf`
    );
    doc.pipe(res);

    doc.fontSize(20).text("Mission History Report", { align: "center" });
    doc.moveDown();
    doc.fontSize(14).text(`Driver: ${driver.name}`);
    doc.text(`Email: ${driver.email}`);
    doc.text(`Month: ${month}`);
    doc.moveDown().moveDown();

    doc.fontSize(12);
    doc.text("Title", 50, doc.y);
    doc.text("Car", 200, doc.y);
    doc.text("Distance (km)", 300, doc.y);
    doc.text("Fuel (L)", 400, doc.y);
    doc.moveDown();

    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);

    missions.forEach((m) => {
      doc.text(m.title, 50, doc.y);
      doc.text(m.Car?.plateNumber || "-", 200, doc.y);
      doc.text(m.tripDistance ?? "-", 300, doc.y);
      doc.text(m.fuelUsed ?? "-", 400, doc.y);
      doc.moveDown();
    });

    doc.end();
  } catch (err) {
    console.error("PDF error:", err);
    res.status(500).json({ message: err.message });
  }
};
