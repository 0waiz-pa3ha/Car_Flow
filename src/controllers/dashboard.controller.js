import { Car } from "../models/Car.js";
import { User } from "../models/User.js";
import { Role } from "../models/Role.js";
import { Mission } from "../models/Mission.js";
import { Maintenance } from "../models/Maintenance.js";
import { Expense } from "../models/Expense.js";
import { Op } from "sequelize";

// 📊 Dashboard Overview for Admin
export const getOverview = async (req, res) => {
  try {
    const totalCars = await Car.count();
    const carsOnMission = await Car.count({ where: { status: "onMission" } });
    const carsFree = totalCars - carsOnMission;

    // 🔹 Find driver role ID
    const driverRole = await Role.findOne({ where: { name: "driver" } });

    const totalDrivers = await User.count({ where: { roleId: driverRole?.id } });

    const driversOnMission = await Mission.count({
      where: { status: "in_progress" },
    });

    const driversFree = totalDrivers - driversOnMission;

    const totalMissions = await Mission.count();
    const missionsActive = await Mission.count({ where: { status: "in_progress" } });
    const missionsCompleted = await Mission.count({ where: { status: "completed" } });

    res.json({
      cars: { total: totalCars, onMission: carsOnMission, free: carsFree },
      drivers: { total: totalDrivers, onMission: driversOnMission, free: driversFree },
      missions: { total: totalMissions, active: missionsActive, completed: missionsCompleted },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🚗 Car-wise maintenance & expenses
export const getCarStats = async (req, res) => {
  try {
    const cars = await Car.findAll({
      include: [
        { model: Maintenance, as: "maintenances", attributes: ["id", "type", "cost", "date", "status"] },
        { model: Expense, as: "expenses", attributes: ["id", "type", "amount", "date"] },
      ],
    });

    const result = cars.map((car) => ({
      id: car.id,
      plateNumber: car.plateNumber,
      status: car.status,
      maintenances: car.maintenances,
      expenses: car.expenses,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🧭 Missions filtered by driver/date
export const getMissions = async (req, res) => {
  try {
    const { driverId, startDate, endDate } = req.query;
    const where = {};

    if (driverId) where.driverId = driverId;
    if (startDate || endDate) where.createdAt = {};
    if (startDate) where.createdAt[Op.gte] = new Date(startDate);
    if (endDate) where.createdAt[Op.lte] = new Date(endDate);

    const missions = await Mission.findAll({
      where,
      include: [
        { model: Car, attributes: ["id", "plateNumber"] },
        { model: User, attributes: ["id", "name", "email"] },
      ],
    });

    res.json(missions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 🧩 NEW: Car Details (combined dashboard view)
export const getCarDetails = async (req, res) => {
  try {
    const cars = await Car.findAll({
      include: [
        { model: User, as: "assignedTo", attributes: ["id", "name", "email"] },
        {
          model: Mission,
          where: { status: "in_progress" },
          required: false,
        },
        {
          model: Maintenance,
          as: "maintenances",
          attributes: ["id", "type", "cost", "status", "date"],
        },
        {
          model: Expense,
          as: "expenses",
          attributes: ["id", "type", "amount", "date"],
        },
      ],
    });

    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Get all drivers (Admin only)
export const getDrivers = async (req, res) => {
  try {
    const driverRole = await Role.findOne({ where: { name: "driver" } });

    if (!driverRole) return res.json([]);

    const drivers = await User.findAll({
      where: { roleId: driverRole.id },
      attributes: ["id", "name", "email", "phone"]
    });

    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
