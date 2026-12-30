import bcrypt from "bcryptjs";
import User from "../models/User.js";

const initializeAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error(
        "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required."
      );
    }

    if (password.length < 12) {
      throw new Error(
        "ADMIN_PASSWORD must contain at least 12 characters."
      );
    }

    let admin = await User.findOne({ email }).select("+password");

    if (admin) {
      if (admin.role !== "admin") {
        admin.role = "admin";
        await admin.save();
        console.log("Existing account promoted to admin.");
      } else {
        console.log("Admin account already exists.");
      }

      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin account created successfully.");
  } catch (error) {
    console.error("Admin initialization failed:", error.message);
    throw error;
  }
};

export default initializeAdmin;