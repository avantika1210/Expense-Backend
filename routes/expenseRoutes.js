const express = require("express");
const {
  addExpense,
  getAllExpense,
  deleteExpense,
  downloadExpense
} = require("../controllers/expenseController");
const {protect}=require("../middlewares/authMiddleware");
const router = express.Router();
router.post("/add",protect, addExpense);                 // income add karne ke liye
router.get("/all",protect, getAllExpense);               // sabhi income get karne ke liye
router.delete("/:id",protect, deleteExpense);            // ek income delete karne ke liye

router.get("/download", protect, downloadExpense); 

module.exports = router;