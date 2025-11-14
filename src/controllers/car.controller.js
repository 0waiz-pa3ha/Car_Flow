import { Car } from "../models/Car.js";
import { User } from "../models/User.js";

export const createCar = async (req, res) => {
  try {
    const car = await Car.create(req.body);
    res.status(201).json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listCars = async (req, res) => {
  try {
    const cars = await Car.findAll({ include: { model: User, as: "assignedTo", attributes: ["id", "name", "email"] } });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// export const getCar = async (req, res) => {
//   try {
//     const car = await Car.findByPk(req.params.id);
//     if (!car) return res.status(404).json({ message: "Car not found" });
//     res.json(car);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

export const getCarById = async (req, res) => {
  try {
    const car = await Car.findByPk(req.params.id, {
      include: [{ model: User, as: "assignedTo", attributes: ["id", "name", "email"] }],
    });
    if (!car) return res.status(404).json({ message: "Car not found" });
    res.json(car);
  } catch (err) {
    console.error("getCarById error:", err);
    res.status(500).json({ message: "Failed to fetch car" });
  }
};


export const updateCar = async (req, res) => {
  try {
    const car = await Car.findByPk(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });
    await car.update(req.body);
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteCar = async (req, res) => {
  try {
    const car = await Car.findByPk(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });
    await car.destroy();
    res.json({ message: "Car deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const assignCar = async (req, res) => {
  try {
    // admin assigns car to driver
    const { driverId } = req.body;
    const car = await Car.findByPk(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });
    const driver = await User.findByPk(driverId);
    if (!driver) return res.status(404).json({ message: "Driver not found" });
    car.assignedToId = driverId;
    await car.save();
    res.json({ message: "Car assigned", car });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }

};


export const listFreeCars = async (req, res) => {
  try {
    const cars = await Car.findAll({ where: { status: "free" } });
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
