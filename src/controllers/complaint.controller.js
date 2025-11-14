import { Complaint } from "../models/Complaint.js";
import { User } from "../models/User.js";
import { Car } from "../models/Car.js";

export const createComplaint = async (req, res) => {
  try {
    const c = await Complaint.create({ ...req.body, userId: req.user.id });
    res.status(201).json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listComplaints = async (req, res) => {
  try {
    const { role, id: userId } = req.user;
    const whereClause = role === "driver" ? { userId } : {};

    const list = await Complaint.findAll({
      where: whereClause,
      include: [
        { model: User, attributes: ["id", "name", "email", "phone"] },
        { model: Car, attributes: ["id", "plateNumber", "model", "manufacturer"] },
        { model: User, as: "Resolver", attributes: ["id", "name", "email"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ Update complaint status (Admin only)
export const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate input
    const validStatuses = ["open", "in_progress", "resolved"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const complaint = await Complaint.findByPk(id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    //  When resolved, store admin ID
    if (status === "resolved") {
      complaint.resolvedBy = req.user.id;
    }

    complaint.status = status;
    await complaint.save();

    res.json({
      message: `Complaint status updated to ${status}`,
      complaint,
    });
  } catch (err) {
    console.error("Error updating complaint:", err);
    res.status(500).json({ message: err.message });
  }
};

