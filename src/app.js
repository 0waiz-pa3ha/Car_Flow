import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
// import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.routes.js";
import carRoutes from "./routes/car.routes.js";
import missionRoutes from "./routes/mission.routes.js";
import maintenanceRoutes from "./routes/maintenance.routes.js";
import expenseRoutes from "./routes/expense.routes.js";
import complaintRoutes from "./routes/complaint.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

// Serve uploaded files (invoices)
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/missions", missionRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => res.send("Car Maintenance Backend Running"));

export default app;
