import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import {
  createCar,
  getCarById,
  listCars,
  updateCar,
  assignCar,
  deleteCar
} from "../controllers/car.controller.js";
import { listFreeCars } from "../controllers/car.controller.js";

const router = express.Router();

// Admin only
router.post("/", authenticate, allowRoles("admin"), createCar);
router.get("/", authenticate, allowRoles("admin", "driver"), listCars);
router.put("/:id", authenticate, allowRoles("admin"), updateCar);
router.post("/:id/assign", authenticate, allowRoles("admin"), assignCar);
router.delete("/:id", authenticate, allowRoles("admin"), deleteCar);
router.get("/available/free", authenticate, allowRoles("admin"), listFreeCars);
router.get("/:id", authenticate, allowRoles("admin", "driver"), getCarById);
// Admin & Driver can view cars

router.get("/driver/my-car", authenticate, allowRoles("driver"), async (req, res) => {
  try {
    const car = await Car.findOne({
      where: { assignedToId: req.user.id },
    });

    res.json(car || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
