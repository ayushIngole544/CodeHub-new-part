import { Router } from "express";
import {
  submitCode,
  getSubmissionById,
} from "../controllers/submission.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// 🔹 Submit code
router.post("/", authenticate, submitCode);

// 🔹 Get submission result
router.get("/:id", authenticate, getSubmissionById);

export default router;