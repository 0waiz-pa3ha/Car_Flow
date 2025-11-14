import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { createExpense, listExpenses } from "../controllers/expense.controller.js";

const router = express.Router();

router.post("/", authenticate, allowRoles("admin"), createExpense);
router.get("/", authenticate, allowRoles("admin","driver"), listExpenses);

export default router;
