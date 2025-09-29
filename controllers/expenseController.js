
 const User = require("../models/User");

const Expense = require("../models/Expense"); 
const PDFDocument = require("pdfkit");
exports.addExpense = async (req, res) => {
  try {
    const { icon, category, amount, date, note } = req.body;

    if (!category || !amount || !date) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const newExpense = new Expense({
      userId: req.user._id,
      icon,
      category,
      amount,
      note,
      date: new Date(date),
    });

    await newExpense.save();
    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
exports.getAllExpense = async (req, res) => {
     try {
   
    const expenses = await Expense.find({ userId: req.user._id }).sort({ date: -1 });
    if (!expenses || expenses.length === 0) {
      return res.status(404).json({ message: "No expenses found" });
    }
    res.status(200).json(expenses);
  } catch (error) {
    console.error("Error fetching expenses:", error);
    res.status(500).json({ message: "Server error" });
  }
};



exports.deleteExpense = async (req, res) => {
try {
    const { id } = req.params;

   
    const expense = await Expense.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

   
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

  
    res.status(200).json({ message: "Expense deleted successfully", expense });
  } catch (error) {
    console.error("Error deleting expense:", error);
    res.status(500).json({ message: "Server error" });
  }
};



exports.downloadExpense = async (req, res) => {
    try {
    const expenses = await Expense.find({ userId: req.user._id }).sort({ date: -1 });

    if (!expenses || expenses.length === 0) {
      return res.status(404).json({ message: "No expenses found to download" });
    }
    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=expenses.pdf");
    doc.pipe(res);


    doc.fontSize(18).text("Expense Report", { align: "center" });
    doc.moveDown();


    doc.fontSize(12).text("Category | Amount | Date | Note");
    doc.moveDown(0.5);


    expenses.forEach((exp) => {
      doc
        .fontSize(10)
        .text(
          `${exp.category} | ₹${exp.amount} | ${new Date(exp.date).toLocaleDateString()} | ${exp.note || "-"}`
        );
    });

  
    doc.end();
  } catch (error) {
    console.error("Error downloading expenses PDF:", error);
    res.status(500).json({ message: "Server error" });
  }
};


   