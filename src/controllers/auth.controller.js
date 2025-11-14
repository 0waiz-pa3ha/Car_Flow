import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Car } from "../models/Car.js";
import { Role } from "../models/Role.js";
import { sendEmail } from "../utils/email.js";
import { io } from "../server.js";


const JWT_SECRET = process.env.JWT_SECRET || "secret123";

// Register
export const register = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);

    let roleRecord = null;
    if (role) {
      roleRecord = await Role.findOne({ where: { name: role } });
      if (!roleRecord) {
        roleRecord = await Role.create({ name: role });
      }
    }

    const user = await User.create({
      name,
      email,
      password: hashed,
      phone,
      roleId: roleRecord ? roleRecord.id : null,
    });

    const { password: _p, ...userSafe } = user.toJSON();

    res.status(201).json({ message: "User registered successfully", user: userSafe });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email }, include: Role });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const roleName = user.Role ? user.Role.name : null;
    const token = jwt.sign({ id: user.id, role: roleName }, JWT_SECRET, { expiresIn: "1d" });

    res.json({ message: "Login successful", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Forgot Password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "15m" });

    // Create a reset link (frontend would handle this link)
    const resetLink = `http://localhost:3000/reset-password?token=${token}`;

    // Send email
    await sendEmail({
      to: user.email,
      subject: "Password Reset Request",
      text: `Click the link to reset your password: ${resetLink}`,
      html: `<p>Click the link to reset your password:</p><a href="${resetLink}">${resetLink}</a>`,
    });

    res.json({ message: "Password reset email sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


// Reset Password
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const payload = jwt.verify(token, JWT_SECRET);

    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    await user.save();

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Invalid or expired token" });
  }
};

// Get all drivers (Admin only)
export const getDrivers = async (req, res) => {
  try {
    const driverRole = await Role.findOne({ where: { name: "driver" } });

    if (!driverRole) return res.json([]);

    const drivers = await User.findAll({
      where: { roleId: driverRole.id },
      attributes: ["id", "name", "email", "phone", "status"]
    });

    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ----------------------------------------------------------------------------------------------------------------------------------------
// =============================
// Update Driver Status / Info
// =============================
// =============================
// Update Driver Status / Info (with live socket emit)
// =============================
export const updateDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, status } = req.body;

    const driver = await User.findByPk(id);
    if (!driver) return res.status(404).json({ message: "Driver not found" });

    if (name) driver.name = name;
    if (phone) driver.phone = phone;
    if (status) driver.status = status;

    await driver.save();

    //  Emit socket event to notify the driver instantly
    if (status) {
      io.emit("driverStatusUpdated", {
        driverId: driver.id,
        newStatus: driver.status,
      });
      console.log(`📡 Emitted driverStatusUpdated → ${driver.name} is now ${driver.status}`);
    }

    res.json({ message: "Driver updated successfully", driver });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// =============================
// Delete Driver
// =============================
export const deleteDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await User.findByPk(id);
    if (!driver) return res.status(404).json({ message: "Driver not found" });

    await driver.destroy();
    res.json({ message: "Driver deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =============================
// Get Driver Profile (Self)
// =============================
export const getProfile = async (req, res) => {
  try {
    // Find the user (driver/admin)
    const user = await User.findByPk(req.user.id, {
      include: [{ model: Role, attributes: ["name"] }],
      attributes: ["id", "name", "email", "phone", "status"],
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    // If the user is a driver, fetch their assigned car
    let assignedCar = null;
    if (user.Role?.name === "driver") {
      assignedCar = await Car.findOne({
        where: { assignedToId: user.id },
        attributes: ["id", "plateNumber", "model", "manufacturer", "status"],
      });
    }

    res.json({
      ...user.toJSON(),
      assignedTo: assignedCar,
    });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ message: "Failed to load profile", error: err.message });
  }
};

// ------------------------------------------------------------------------------------------------------------------------------------------