// src/models/index.js
import { Car } from "./Car.js";
import { Maintenance } from "./Maintenance.js";
import { Expense } from "./Expense.js";
import { User } from "./User.js";
import { Role } from "./Role.js";
import { Mission } from "./Mission.js";
import { Complaint } from "./Complaint.js";

// ========== Associations ==========

// ROLE ↔ USER
Role.hasMany(User, { foreignKey: "roleId" });
User.belongsTo(Role, { foreignKey: "roleId" });

// USER ↔ CAR (driver assignment)
User.hasMany(Car, { foreignKey: "assignedToId" });
Car.belongsTo(User, { foreignKey: "assignedToId", as: "assignedTo" });

// USER ↔ COMPLAINT
User.hasMany(Complaint, { foreignKey: "userId" });
Complaint.belongsTo(User, { foreignKey: "userId" });

// CAR ↔ MAINTENANCE
Car.hasMany(Maintenance, { foreignKey: "carId", as: "maintenances" });
Maintenance.belongsTo(Car, { foreignKey: "carId" });


// CAR ↔ EXPENSE
Car.hasMany(Expense, { foreignKey: "carId", as: "expenses" });
Expense.belongsTo(Car, { foreignKey: "carId" });

// CAR ↔ MISSION
Car.hasMany(Mission, { foreignKey: "carId" });
Mission.belongsTo(Car, { foreignKey: "carId" });

// USER ↔ MISSION (driver)
User.hasMany(Mission, { foreignKey: "driverId" });
Mission.belongsTo(User, { foreignKey: "driverId" });

// CAR ↔ COMPLAINT (optional but useful)
Car.hasMany(Complaint, { foreignKey: "carId" });
Complaint.belongsTo(Car, { foreignKey: "carId" });

Complaint.belongsTo(User, { as: "Resolver", foreignKey: "resolvedBy" });


// ========== Export all ==========
export { Car, Maintenance, Expense, User, Role, Mission, Complaint };
