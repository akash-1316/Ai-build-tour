
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Detect production, including Render deployments
const isProduction =
  process.env.NODE_ENV === "production" ||
  Boolean(process.env.RENDER_SERVICE_ID);

const baseCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"
});

// Generate JWT
const createToken = (userId) =>
  jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

// Format user response
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt
});

// Set separate cookies for participant and admin
const setSessionCookie = (res, user, token) => {
  const cookieName =
    user.role === "admin"
      ? "abt_admin_token"
      : "abt_user_token";

  res.cookie(cookieName, token, baseCookieOptions());
};

// REGISTER PARTICIPANT
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 60 characters."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address."
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters."
      });
    }

    const existingUser = await User.findOne({
      email: cleanEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: "user"
    });

    const token = createToken(user._id);

    setSessionCookie(res, user, token);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Register error:", error);

    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "Email is already registered."
          : "Unable to create your account."
    });
  }
};

// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const token = createToken(user._id);

    setSessionCookie(res, user, token);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in."
    });
  }
};

// GET PARTICIPANT SESSION
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile."
    });
  }
};

// GET ADMIN SESSION
export const getAdminMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
};

// UPDATE PARTICIPANT PROFILE
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (typeof name !== "string" || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Name and email are required."
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 60 characters."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address."
      });
    }

    const existingUser = await User.findOne({
      email: cleanEmail,
      _id: { $ne: req.user.id }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already used by another account."
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          name: cleanName,
          email: cleanEmail
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "This email is already registered."
          : "Unable to update profile."
    });
  }
};

// PARTICIPANT LOGOUT
export const logoutUser = async (req, res) => {
  res.clearCookie("abt_user_token", {
    ...baseCookieOptions(),
    maxAge: undefined
  });

  return res.status(200).json({
    success: true,
    message: "Participant logged out successfully."
  });
};

// ADMIN LOGOUT
export const logoutAdmin = async (req, res) => {
  res.clearCookie("abt_admin_token", {
    ...baseCookieOptions(),
    maxAge: undefined
  });

  return res.status(200).json({
    success: true,
    message: "Administrator logged out successfully."
  });
};

// ADMIN: GET ALL PARTICIPANTS
export const getAllParticipants = async (req, res) => {
  try {
    const participants = await User.find({
      role: "user"
    })
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: participants.length,
      participants
    });

  } catch (error) {
    console.error("Get all participants error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch participants."
    });
  }
};
