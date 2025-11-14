import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";


export const Car = sequelize.define("Car", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  plateNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
  model: { type: DataTypes.STRING },
  manufacturer: { type: DataTypes.STRING },
  mileage: { type: DataTypes.FLOAT, defaultValue: 0 }, // total KM
  lastServiceDate: { type: DataTypes.DATE },
  insuranceExpiry: { type: DataTypes.DATE },
  pollutionExpiry: { type: DataTypes.DATE },
  condition: { type: DataTypes.STRING, defaultValue: "good" },
  status: { 
    type: DataTypes.ENUM("free", "onMission", "maintenance", "inactive"), 
    defaultValue: "free",  allowNull: false
  },
  assignedToId: { type: DataTypes.UUID, allowNull: true } // references User.id for driver
});



// import { User } from "./User.js";
// import { Maintenance } from "./Maintenance.js";
// import { Expense } from "./Expense.js";
// Associations

// // Car assigned to driver
// User.hasMany(Car, { foreignKey: "assignedToId", sourceKey: "id" });
// Car.belongsTo(User, { foreignKey: "assignedToId", as: "assignedTo" });

// // Car has many maintenances
// Car.hasMany(Maintenance, { foreignKey: "carId", as: "maintenances" });
// Maintenance.belongsTo(Car, { foreignKey: "carId" });

// // Car has many expenses
// Car.hasMany(Expense, { foreignKey: "carId", as: "expenses" });
// Expense.belongsTo(Car, { foreignKey: "carId" });
