import { Expense } from "../models/Expense.js";
import { Car } from "../models/Car.js";

export const createExpense = async (req, res) => {
  try {
    const expense = await Expense.create(req.body);
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listExpenses = async (req, res) => {
  try {
    const expenses = await Expense.findAll({ include: Car });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
