
import Payment from "../models/Payment.js";
import Team from "../models/Team.js";
import fs from "fs/promises";

const PAYMENT_AMOUNT = Number(process.env.PAYMENT_AMOUNT || 350);

export const submitPayment = async (req, res) => {
  let screenshotPath = null;

  try {
    const transactionId = req.body.transactionId?.trim();

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload your payment screenshot.",
      });
    }

    screenshotPath = req.file.path;

    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: "Please enter your UTR or transaction ID.",
      });
    }

    if (transactionId.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Transaction ID is too long.",
      });
    }

    const team = await Team.findOne({
      leader: req.user.id,
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Create your team before submitting payment.",
      });
    }

    const existingPayment = await Payment.findOne({
      team: team._id,
    });

    if (existingPayment?.status === "verified") {
      return res.status(409).json({
        success: false,
        message: "Payment for this team has already been verified.",
      });
    }

    if (existingPayment?.status === "pending") {
      return res.status(409).json({
        success: false,
        message: "Your payment is already awaiting verification.",
      });
    }

    const duplicateTransaction = await Payment.findOne({
      transactionId,
      status: { $in: ["pending", "verified"] },
    });

    if (duplicateTransaction) {
      return res.status(409).json({
        success: false,
        message: "This transaction ID has already been submitted.",
      });
    }

    const payment = await Payment.findOneAndUpdate(
      { team: team._id },
      {
        team: team._id,
        submittedBy: req.user.id,
        amount: PAYMENT_AMOUNT,
        transactionId,
        screenshot: screenshotPath,
        status: "pending",
        verifiedBy: null,
        verifiedAt: null,
        rejectionReason: "",
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    screenshotPath = null;

    return res.status(201).json({
      success: true,
      message: "Payment submitted for admin verification.",
      payment: {
        id: payment._id,
        amount: payment.amount,
        transactionId: payment.transactionId,
        status: payment.status,
      },
    });
  } catch (error) {
    if (screenshotPath) {
      await fs.unlink(screenshotPath).catch(() => {});
    }

    console.error("Submit payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit payment.",
    });
  }
};

// Get logged-in team leader's payment
export const getMyPayment = async (req, res) => {
  try {
    const team = await Team.findOne({
      leader: req.user.id,
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "No team found. Please create your team first.",
      });
    }

    const payment = await Payment.findOne({
      team: team._id,
    });

    return res.json({
      success: true,
      amount: PAYMENT_AMOUNT,
      payment,
    });
  } catch (error) {
    console.error("Get payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payment details.",
    });
  }
};

// Admin: Get all payment submissions
export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("team", "teamName members")
      .populate("submittedBy", "name email")
      .populate("verifiedBy", "name email")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error("Get all payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payments.",
    });
  }
};

// Admin: Verify or reject payment
export const updatePaymentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const rejectionReason = req.body.rejectionReason?.trim() || "";

    if (!["verified", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    if (
      status === "rejected" &&
      (!rejectionReason || rejectionReason.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid rejection reason (maximum 500 characters).",
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (payment.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: "Only pending payments can be reviewed.",
      });
    }

    payment.status = status;
    payment.verifiedBy = req.user.id;
    payment.verifiedAt = new Date();
    payment.rejectionReason =
      status === "rejected" ? rejectionReason : "";

    await payment.save();

    return res.json({
      success: true,
      message: `Payment ${status} successfully.`,
      payment,
    });
  } catch (error) {
    console.error("Update payment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update payment status.",
    });
  }
};
