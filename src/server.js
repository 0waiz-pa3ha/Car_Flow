// src/server.js
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { connectDB, sequelize } from "./config/db.js";
import { createServer } from "http";
import { Server } from "socket.io";

// Import models so sequelize registers them
import "./models/index.js";

const PORT = process.env.PORT || 5000;

// --- Create server & setup Socket.IO ---
const httpServer = createServer(app);
export const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
  },
});

// Log when someone connects
io.on("connection", (socket) => {
  console.log("✅ Socket connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);
  });
});

// --- Start everything ---
const start = async () => {
  await connectDB();
  try {
    await sequelize.sync({ alter: true });
    console.log("Database synced");
  } catch (err) {
    console.error("DB sync error:", err);
  }

  httpServer.listen(PORT, () => console.log(`🚗 Server running on port ${PORT}`));
};

start();
