// src/controllers/maintenance.controller.js
import { Maintenance } from "../models/Maintenance.js";
import { Car } from "../models/Car.js";
import { Op } from "sequelize";
import path from "path";

export const createMaintenance = async (req, res) => {
  try {
    const { type, cost, date, notes, carId } = req.body;
    if (!type || typeof cost === "undefined" || !carId) {
      return res.status(400).json({ message: "type, cost and carId are required" });
    }

    const maintenance = await Maintenance.create({
      type,
      cost,
      date: date ? new Date(date) : undefined,
      notes,
      carId,
      status: "pending",
    });

    // mark car as maintenance if exists
    const car = await Car.findByPk(carId);
    if (car) {
      car.status = "maintenance";
      await car.save();
    }

    res.status(201).json(maintenance);
  } catch (err) {
    console.error("createMaintenance error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const listMaintenance = async (req, res) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.carId) where.carId = req.query.carId;
    if (req.query.month) {
      const start = new Date(`${req.query.month}-01`);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      where.date = { [Op.between]: [start, end] };
    }

    const maintenance = await Maintenance.findAll({
      where,
      include: [{ model: Car }],
      order: [["date", "DESC"]],
    });

    res.json(maintenance);
  } catch (err) {
    console.error("listMaintenance error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const getMaintenance = async (req, res) => {
  try {
    const m = await Maintenance.findByPk(req.params.id, { include: [{ model: Car }] });
    if (!m) return res.status(404).json({ message: "Maintenance not found" });
    res.json(m);
  } catch (err) {
    console.error("getMaintenance error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ------------------ Updated completeMaintenance ------------------
/**
 * PATCH /maintenance/:id/complete
 * Accepts multipart/form-data with an invoice file (field: invoice)
 * Body fields allowed: notes, cost, date
 * Invoice file is REQUIRED when completing maintenance.
 */
// src/controllers/maintenance.controller.js (replace completeMaintenance with the code below)

export const completeMaintenance = async (req, res) => {
  try {
    const m = await Maintenance.findByPk(req.params.id);
    if (!m) return res.status(404).json({ message: "Maintenance not found" });

    // multer should populate req.file
    if (!req.file) {
      console.warn("completeMaintenance: no file received. req.file is undefined");
      // also include diagnostics for easier debugging
      return res.status(400).json({ message: "Invoice file is required to complete maintenance" });
    }

    // Optional updates from body
    const { notes, cost, date } = req.body;
    if (notes) m.notes = notes;
    if (typeof cost !== "undefined" && cost !== "") m.cost = parseFloat(cost);
    if (date) m.date = new Date(date);

    // Save invoice metadata
    const publicPath = `/uploads/invoices/${req.file.filename}`;
    m.invoiceUrl = publicPath;
    m.invoiceName = req.file.originalname;

    m.status = "completed";
    await m.save();

    // set car to free and update lastServiceDate
    const car = await Car.findByPk(m.carId);
    if (car) {
      car.status = "free";
      car.lastServiceDate = new Date();
      await car.save();
    }

    res.json({ message: "Maintenance marked completed", maintenance: m });
  } catch (err) {
    console.error("completeMaintenance error:", err);
    res.status(500).json({ message: err.message });
  }
};


export const maintenanceSummary = async (req, res) => {
  try {
    const { carId, year, month } = req.query;
    const where = {};
    if (carId) where.carId = carId;
    if (year && month) {
      const start = new Date(`${year}-${String(month).padStart(2, "0")}-01`);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      where.date = { [Op.between]: [start, end] };
    }

    const maintenance = await Maintenance.findAll({ where });
    const totalCost = maintenance.reduce((s, it) => s + (it.cost || 0), 0);
    res.json({ total: maintenance.length, totalCost, maintenance });
  } catch (err) {
    console.error("maintenanceSummary error:", err);
    res.status(500).json({ message: err.message });
  }
};
