import { Request, Response, NextFunction } from "express";
import * as assignmentService from "../services/assignment.service";
import { createAssignmentSchema } from "../validators/assignment.validator";

// ðŸ§© Create Assignment
export const createAssignment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = createAssignmentSchema.parse(req.body);

    const teacherId = (req as any).user.userId;

    const assignment = await assignmentService.createAssignment(
      data.title,
      data.dueDate,
      data.problemIds,
      teacherId
    );

    res.status(201).json({
      success: true,
      assignment,
    });
  } catch (error) {
    next(error);
  }
};

// ðŸ“š Get Teacher Assignments
export const getTeacherAssignments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const teacherId = (req as any).user.userId;

    const assignments = await assignmentService.getTeacherAssignments(
      teacherId
    );

    res.status(200).json({
      success: true,
      assignments,
    });
  } catch (error) {
    next(error);
  }
};