import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";

// 🔹 Load env variables
dotenv.config();

// 🔹 Routes
import authRoutes from "./routes/auth.routes";
import problemsRoutes from "./routes/problems.routes";
import assignmentRoutes from "./routes/assignment.routes";
import executeRoutes from "./routes/execute.routes";
import submissionRoutes from "./routes/submission.routes";

// 🔹 Middleware
import { errorHandler } from "./middlewares/error.middleware";

const app = express();
const port = process.env.PORT || 4000;

// ==============================
// 🔹 CORE MIDDLEWARES
// ==============================

// Enable CORS
app.use(cors());

// Parse JSON body
app.use(express.json());

// ==============================
// 🔹 API ROUTES
// ==============================

app.use("/api/auth", authRoutes);
app.use("/api/problems", problemsRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/execute", executeRoutes);
app.use("/api/submissions", submissionRoutes); // 🔥 IMPORTANT

// ==============================
// 🔹 HEALTH CHECK
// ==============================

app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Server is running 🚀",
  });
});

// ==============================
// 🔹 404 HANDLER (NOT FOUND)
// ==============================

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// ==============================
// 🔹 GLOBAL ERROR HANDLER
// ==============================

app.use(errorHandler);

// ==============================
// 🔹 START SERVER
// ==============================

app.listen(port, () => {
  console.log("=================================");
  console.log(`🚀 Server running on port ${port}`);
  console.log(`🌐 http://localhost:${port}`);
  console.log("=================================");
});