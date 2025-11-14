import express from "express";
import { body, validationResult } from "express-validator";
import { register, login, forgotPassword, resetPassword } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { getDrivers } from "../controllers/auth.controller.js";
import { updateDriver, deleteDriver, getProfile } from "../controllers/auth.controller.js";

const router = express.Router();

// Validation middleware
const validate = (checks) => async (req, res, next) => {
  await Promise.all(checks.map((c) => c.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// Register
router.post(
  "/register",
  validate([
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("role").notEmpty().withMessage("Role is required"),
    body("phone").isLength({min: 10}).withMessage("Optional to give")
  ]),
  register
);

// Login
router.post(
  "/login",
  validate([
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ]),
  login
);

// Forgot Password
router.post(
  "/forgot-password",
  validate([body("email").isEmail().withMessage("Valid email is required")]),
  forgotPassword
);

// Reset Password
router.post(
  "/reset-password",
  validate([
    body("token").notEmpty().withMessage("Reset token is required"),
    body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
  ]),
  resetPassword
);

// ------------------------------------------------------------------------------------------------------------------------

// Update driver (Admin only)
router.patch("/drivers/:id", authenticate, allowRoles("admin"), updateDriver);

// Delete driver (Admin only)
router.delete("/drivers/:id", authenticate, allowRoles("admin"), deleteDriver);

// Get logged-in user's profile (Driver or Admin)
router.get("/profile", authenticate, getProfile);

// ------------------------------------------------------------------------------------------------------------------------------------------

// Get all drivers
router.get("/drivers", authenticate, allowRoles("admin"), getDrivers);

export default router;
