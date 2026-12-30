
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authenticate = (cookieName, requiredRole) => {
  return async (req, res, next) => {
    try {
      const token = req.cookies?.[cookieName];

      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Please log in to continue."
        });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Account not found."
        });
      }

      if (user.role !== requiredRole) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource."
        });
      }

      req.user = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      };

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again."
      });
    }
  };
};

export const protect = authenticate("abt_user_token", "user");
export const protectAdmin = authenticate("abt_admin_token", "admin");

// Backward-compatible admin authorization middleware
export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required."
    });
  }

  next();
};
