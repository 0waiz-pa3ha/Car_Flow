import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
// import { Car } from "./Car.js";

export const Expense = sequelize.define("Expense", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type: { type: DataTypes.STRING, allowNull: false },
  amount: { type: DataTypes.FLOAT, allowNull: false },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  notes: { type: DataTypes.TEXT },
  carId: { type: DataTypes.UUID, allowNull: false } // Foreign key to Car
});

// Relations
// Car.hasMany(Expense, { foreignKey: "carId", as: "expenses" });
// Expense.belongsTo(Car, { foreignKey: "carId" });
