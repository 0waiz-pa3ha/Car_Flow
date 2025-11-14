import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";


export const Complaint = sequelize.define("Complaint", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM("open", "in_progress", "resolved"), defaultValue: "open" },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  userId: { type: DataTypes.UUID, allowNull: false },   // who created the complaint
  carId:  { type: DataTypes.UUID, allowNull: false },   // complaint about which car
  resolvedBy: { type: DataTypes.UUID, allowNull: true }, // admin who resolved it

});


// import { User } from "./User.js";
// import { Car } from "./Car.js";


// User.hasMany(Complaint, { foreignKey: "userId" });
// Complaint.belongsTo(User, { foreignKey: "userId" });

// Car.hasMany(Complaint, { foreignKey: "carId" });
// Complaint.belongsTo(Car, { foreignKey: "carId" });
