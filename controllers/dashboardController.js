const Income = require("../models/Income");
const Expense = require("../models/Expense");
const { Types } = require("mongoose");

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const userObjectId = new Types.ObjectId(String(userId));

    const totalIncome = await Income.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

   
    const totalExpense = await Expense.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const income = totalIncome.length > 0 ? totalIncome[0].total : 0;
    const expense = totalExpense.length > 0 ? totalExpense[0].total : 0;
    const balance = income - expense;

   
    const today = new Date();
    const last60Days = new Date();
    last60Days.setDate(today.getDate() - 60);
    const last30Days = new Date();
    last30Days.setDate(today.getDate() - 30);

    // ✅ Last 60 days transactions
    const income60 = await Income.aggregate([
      { $match: { userId: userObjectId, date: { $gte: last60Days } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const expense60 = await Expense.aggregate([
      { $match: { userId: userObjectId, date: { $gte: last60Days } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const last60DaysTotal =
      (income60.length > 0 ? income60[0].total : 0) +
      (expense60.length > 0 ? expense60[0].total : 0);

   
    const income30 = await Income.aggregate([
      { $match: { userId: userObjectId, date: { $gte: last30Days } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const expense30 = await Expense.aggregate([
      { $match: { userId: userObjectId, date: { $gte: last30Days } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const last30DaysTotal =
      (income30.length > 0 ? income30[0].total : 0) +
      (expense30.length > 0 ? expense30[0].total : 0);

    // ✅ Latest 5 transactions (Income + Expense merge)
    const latestIncome = await Income.find({ userId: userObjectId })
      .sort({ date: -1 })
      .limit(5)
      .lean();

    const latestExpense = await Expense.find({ userId: userObjectId })
      .sort({ date: -1 })
      .limit(5)
      .lean();

    const latestTransactions = [...latestIncome, ...latestExpense]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    // ✅ Response bhejo
    res.status(200).json({
      success: true,
      userId: req.user._id,
      income,
      expense,
      balance,
      last60DaysTotal,
      last30DaysTotal,
      latestTransactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};