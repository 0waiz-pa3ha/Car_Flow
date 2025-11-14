// src/models/Maintenance.js
import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Maintenance = sequelize.define("Maintenance", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type: { type: DataTypes.STRING, allowNull: false },
  cost: { type: DataTypes.FLOAT, allowNull: false },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  notes: { type: DataTypes.TEXT },
  status: {
    type: DataTypes.ENUM("pending", "completed"),
    defaultValue: "pending"
  },
  carId: { type: DataTypes.UUID, allowNull: false }, // Foreign key to Car
  // New fields for invoice (Option A: store URL/path)
  invoiceUrl: { type: DataTypes.STRING, allowNull: true },
  invoiceName: { type: DataTypes.STRING, allowNull: true },
});



// import { Car } from "./Car.js";

// // Relations
// Car.hasMany(Maintenance, { foreignKey: "carId", as: "maintenances" });
// Maintenance.belongsTo(Car, { foreignKey: "carId" });
