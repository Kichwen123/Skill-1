
import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/config.js";

import employerRoutes from "./routes/employer.routes.js";
import authRoutes from "./routes/auth.routes.js";
import jobSeekerRoutes from "./routes/jobseeker.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import skillRoutes from "./routes/skill.routes.js";
import projectRoutes from "./routes/project.routes.js";
import paymentRoutes from "./routes/paymemt.routes.js";
import darajaRoutes from "./routes/daraja.routes.js";

import cors from "cors";
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://skill-bridge-murex.vercel.app",
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Port
const MYPORT = process.env.PORT || 4002;

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to SkillBridge API",
    status: "Server is running",
  });
});

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend working just fine",
  });
});

// API routes
app.use("/api/v1/employer", employerRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/jobseeker", jobSeekerRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/skills", skillRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/mpesa", paymentRoutes);
app.use("/api/v1/daraja", darajaRoutes);

// Handle unknown routes (keep this LAST)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Start server
const startServer = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await connectDB();

    console.log("MongoDB connected successfully.");

    app.listen(MYPORT, () => {
      console.log(`SkillBridge server running on port ${MYPORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
