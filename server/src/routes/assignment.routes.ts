import { Router } from "express";
import {
  createAssignment,
  getTeacherAssignments,
} from "../controllers/assignment.controller";
import {
  authenticate,
  authorizeRoles,
} from "../middlewares/auth.middleware";

const router = Router();

// 🧩 Create Assignment (Teacher only)
router.post(
  "/",
  authenticate,
  authorizeRoles("TEACHER"),
  createAssignment
);

// 📚 Get Teacher Assignments
router.get(
  "/",
  authenticate,
  authorizeRoles("TEACHER"),
  getTeacherAssignments
);

export default router;