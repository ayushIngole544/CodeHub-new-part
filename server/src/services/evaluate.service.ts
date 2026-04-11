import prisma from "../config/prisma";
import { runCodeInDocker } from "./docker.service"; // 🔥 UPDATED
import { SubmissionStatus } from "@prisma/client";

export const evaluateSubmission = async (
  problemId: string,
  code: string,
  language: string
) => {
  const testCases = await prisma.testCase.findMany({
    where: { problemId },
  });

  if (!testCases.length) {
    throw new Error("No test cases found for this problem");
  }

  let passedCount = 0;
  let firstRuntimeError: any = null;
  let firstWrongAnswer: any = null;
  let isTLE = false;

  for (const testCase of testCases) {
    // 🔥 USING DOCKER EXECUTION
    const result = await runCodeInDocker(
      code,
      language,
      testCase.input
    );

    // 🔴 TIME LIMIT EXCEEDED (HIGHEST PRIORITY)
    if (result.error === "TIME_LIMIT_EXCEEDED") {
      isTLE = true;
      continue;
    }

    // 🔴 Runtime Error
    if (result.error) {
      if (!firstRuntimeError) {
        firstRuntimeError = testCase.isHidden
          ? "Runtime Error on hidden test case"
          : result.error;
      }
      continue;
    }

    const actual = result.output.trim();
    const expected = testCase.expectedOutput.trim();

    // ✅ Correct
    if (actual === expected) {
      passedCount++;
    } 
    // ❌ Wrong Answer
    else {
      if (!firstWrongAnswer) {
        if (testCase.isHidden) {
          firstWrongAnswer = {
            message: "Wrong Answer on hidden test case",
          };
        } else {
          firstWrongAnswer = {
            input: testCase.input,
            expected,
            actual,
          };
        }
      }
    }
  }

  // 🔥 FINAL PRIORITY ORDER

  // 1️⃣ TIME LIMIT EXCEEDED
  if (isTLE) {
    return {
      status: SubmissionStatus.TIME_LIMIT_EXCEEDED,
      passed: passedCount,
      total: testCases.length,
    };
  }

  // 2️⃣ WRONG ANSWER
  if (firstWrongAnswer) {
    return {
      status: SubmissionStatus.WRONG_ANSWER,
      passed: passedCount,
      total: testCases.length,
      ...firstWrongAnswer,
    };
  }

  // 3️⃣ RUNTIME ERROR
  if (firstRuntimeError) {
    return {
      status: SubmissionStatus.RUNTIME_ERROR,
      error: firstRuntimeError,
      passed: passedCount,
      total: testCases.length,
    };
  }

  // 4️⃣ ACCEPTED
  return {
    status: SubmissionStatus.ACCEPTED,
    passed: passedCount,
    total: testCases.length,
  };
};