
 const User = require("../models/User");
const Income = require("../models/Income");
const PDFDocument = require("pdfkit");



exports.addIncome = async (req, res) => {
  try {
    const { icon, source, amount, date } = req.body;

    if (!source || !amount || !date) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const newIncome = new Income({
      userId: req.user._id, // ✅ logged-in user ka ID
      icon,
      source,
      amount,
      date,
    });

    await newIncome.save();
    res.status(201).json(newIncome);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
exports.getAllIncome = async (req, res) => {
  try {
    const userId = req.user.id; // auth middleware se user ID mil rahi honi chahiye
    const incomes = await Income.find({ userId }).sort({ date: -1 }); // latest first
    res.status(200).json(incomes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
  
};


exports.deleteIncome = async (req, res) => {
 try {
    const incomeId = req.params.id;        // URL se income ka ID lena
    const userId = req.user.id;            // auth middleware se user ID

    // Check if income exists and belongs to logged-in user
    const income = await Income.findOne({ _id: incomeId, userId });
    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    // Delete income
    await Income.deleteOne({ _id: incomeId });
    res.status(200).json({ message: "Income deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};


exports.downloadIncome = async (req, res) => {
   try {
    const userId = req.user.id; // auth middleware se user ID
    const incomes = await Income.find({ userId }).sort({ date: -1 });

    // PDF document create karo
    const doc = new PDFDocument();

    // Set response headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=income_report.pdf"
    );

   
    doc.pipe(res);

    // PDF content
    doc.fontSize(20).text("Income Report", { align: "center" });
    doc.moveDown();

    incomes.forEach((inc, index) => {
      doc
        .fontSize(12)
        .text(
          `${index + 1}. Source: ${inc.source} | Amount: ${inc.amount} | Date: ${inc.date.toDateString()}`
        );
      doc.moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
  
    };


   