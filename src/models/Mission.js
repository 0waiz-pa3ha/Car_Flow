import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";


export const Mission = sequelize.define("Mission", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM("pending","accepted","rejected","in_progress","completed"), defaultValue: "pending", allowNull: false },
  pickupLocation: { type: DataTypes.STRING, allowNull: false },
  dropLocation: { type: DataTypes.STRING, allowNull: false },
  tripDistance: { type: DataTypes.FLOAT },
  fuelUsed: { type: DataTypes.FLOAT },
  accidentInfo: { type: DataTypes.TEXT },
  emergencyInfo: { type: DataTypes.TEXT },
  startTime: { type: DataTypes.DATE },
  endTime: { type: DataTypes.DATE },
  driverId: { type: DataTypes.UUID, allowNull: true },
  carId:    { type: DataTypes.UUID, allowNull: true },
});

// import { User } from "./User.js";
// import { Car } from "./Car.js";

// // Relations
// User.hasMany(Mission, { foreignKey: "driverId" });
// Mission.belongsTo(User, { foreignKey: "driverId" });

// Car.hasMany(Mission, { foreignKey: "carId" });
// Mission.belongsTo(Car, { foreignKey: "carId" });
