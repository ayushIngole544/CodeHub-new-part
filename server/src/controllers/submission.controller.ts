import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";
import { SubmissionStatus } from "@prisma/client";
import { submissionQueue } from "../queues/submission.queue";

// 🔹 Normalize language
const normalizeLanguage = (lang: string): string => {
  const l = lang.toLowerCase().trim();

  if (l === "c++") return "cpp";
  if (l === "js") return "javascript";
  if (l === "py") return "python";

  return l;
};

// 🔹 Validate supported languages
const isSupportedLanguage = (lang: string): boolean => {
  return ["python", "javascript", "cpp", "c", "java"].includes(lang);
};

// 🔥 SUBMIT CODE
export const submitCode = async (req: AuthRequest, res: Response) => {
  try {
    let { problemId, code, language } = req.body;
    const userId = req.user?.userId;

    // 🔐 Auth check
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // 📦 Validation
    if (!problemId || !code || !language) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // 🔥 Normalize language
    const normalizedLanguage = normalizeLanguage(language);

    // ❌ Invalid language
    if (!isSupportedLanguage(normalizedLanguage)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported language",
      });
    }

    // 🔹 Check problem exists
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: "Problem not found",
      });
    }

    // 🔹 Create submission (PENDING)
    const submission = await prisma.submission.create({
      data: {
        userId,
        problemId,
        code,
        language: normalizedLanguage,
        status: SubmissionStatus.PENDING,
      },
    });

    // 🔥 Add job to queue
    await submissionQueue.add("process-submission", {
      submissionId: submission.id,
      problemId,
      code,
      language: normalizedLanguage,
    });

    return res.status(200).json({
      success: true,
      message: "Submission queued for processing",
      submissionId: submission.id,
    });

  } catch (error: any) {
    console.error("Submission Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 🔥 GET SUBMISSION RESULT
export const getSubmissionById = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string; // ✅ FIXED TYPE ISSUE
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const submission = await prisma.submission.findUnique({
      where: { id },
    });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    return res.status(200).json({
      success: true,
      submission,
    });

  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};