
import "dotenv/config";

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import fs from "fs";
import path from "path";

const app = express();

// Ensure upload folders exist
const uploadsDir = path.join(process.cwd(), "uploads");
const resumesDir = path.join(uploadsDir, "resumes");
const photosDir = path.join(uploadsDir, "profilePics");

fs.mkdirSync(resumesDir, { recursive: true });
fs.mkdirSync(photosDir, { recursive: true });

// Middlewares
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://job-seeker-portal-six.vercel.app",
      "https://job-seeker-portal-git-main-swayam-s-projects3.vercel.app",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));

// Serve uploads statically
app.use("/uploads", express.static(uploadsDir));

// Connect Database
connectDB();

// Health check routes
app.get("/", (req, res) => {
  res.send("Job Seeker API Running Successfully 🚀");
});

app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "JobSeeker API is running successfully 🚀",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/applications", applicationRoutes);

console.log("All API routes loaded successfully");

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
