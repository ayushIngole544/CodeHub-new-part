import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes";
import problemsRoutes from "./routes/problems.routes";
import assignmentRoutes from "./routes/assignment.routes"; // ✅ NEW

import { errorHandler } from "./middlewares/error.middleware";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

// 🔹 Core Middlewares
app.use(cors());
app.use(express.json());

// 🔹 Routes
app.use("/api/auth", authRoutes);
app.use("/api/problems", problemsRoutes);
app.use("/api/assignments", assignmentRoutes); // ✅ NEW

// 🔹 Health Check
app.get("/api/health", (req: Request, res: Response) => {
  res.send("OK");
});

// 🔹 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// 🔹 Global Error Handler
app.use(errorHandler);

// 🔹 Start Server
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});