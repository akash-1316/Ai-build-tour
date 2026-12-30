
import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import initializeAdmin from "./config/initializeAdmin.js";

const app = express();

// Required environment variables
const requiredEnv = [
  "MONGO_URI",
  "JWT_SECRET",
  "CLIENT_URL",
  "ADMIN_URL"
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`Missing environment variable: ${key}`);
    process.exit(1);
  }
}

if (process.env.JWT_SECRET.length < 9) {
  console.error("JWT_SECRET must contain at least 9 characters.");
  process.exit(1);
}

// Server configuration
app.set("trust proxy", 1);

// Security middleware
app.use(helmet());

// Read allowed frontend URLs from environment variables
const allowedOrigins = [
  ...process.env.CLIENT_URL.split(","),
  ...process.env.ADMIN_URL.split(",")
]
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);

// Allow Vercel preview deployments belonging to your projects/team
const isAllowedVercelPreview = (origin) => {
  try {
    const url = new URL(origin);

    if (url.protocol !== "https:") {
      return false;
    }

    const hostname = url.hostname.toLowerCase();

    if (!hostname.endsWith(".vercel.app")) {
      return false;
    }

    // Your Vercel team suffix from the deployment logs
    const teamSuffix = "-sarakam-ash-projects.vercel.app";

    if (!hostname.endsWith(teamSuffix)) {
      return false;
    }

    const projectName = hostname.slice(
      0,
      -teamSuffix.length
    );

    // Participant and admin project deployment prefixes
    return (
      projectName.startsWith("ai-build-tour-") ||
      projectName.startsWith("admin-")
    );
  } catch {
    return false;
  }
};

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/$/, "");

    const isAllowed =
      allowedOrigins.includes(normalizedOrigin) ||
      isAllowedVercelPreview(normalizedOrigin);

    if (isAllowed) {
      return callback(null, true);
    }

    console.error("CORS blocked origin:", origin);

    return callback(
      new Error(`Origin ${origin} is not allowed by CORS`)
    );
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ]
};

app.use(cors(corsOptions));

// Body and cookie parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI Build Tour 2K27 API is running."
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/payments", paymentRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found."
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);

  if (err.message?.includes("not allowed by CORS")) {
    return res.status(403).json({
      success: false,
      message: "This origin is not allowed."
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    await initializeAdmin();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Allowed frontend origins:", allowedOrigins);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
