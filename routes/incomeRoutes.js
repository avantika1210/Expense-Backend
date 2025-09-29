const express = require("express");
const {
  addIncome,
  getAllIncome,
  deleteIncome,
  downloadIncome

} = require("../controllers/incomeController");
const {protect}=require("../middlewares/authMiddleware");

const router = express.Router();

// Routes
router.post("/add",protect, addIncome);                 // income add karne ke liye
router.get("/all",protect, getAllIncome);               // sabhi income get karne ke liye
router.delete("/:id",protect, deleteIncome);            // ek income delete karne ke liye
// router.get("/download/excel",protect, downloadIncomeExcel); // Excel download karne ke liye
router.get("/download", protect, downloadIncome); 

module.exports = router;