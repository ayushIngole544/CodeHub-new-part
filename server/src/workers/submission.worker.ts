import { Worker } from "bullmq";
import IORedis from "ioredis";
import prisma from "../config/prisma";
import { evaluateSubmission } from "../services/evaluate.service";

// 🔹 Redis Connection (IMPORTANT FIX INCLUDED)
const connection = new IORedis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
});

// 🔥 Worker startup log
console.log("🚀 Submission Worker is running...");

const worker = new Worker(
  "submission-queue",
  async (job) => {
    console.log("📥 Processing job:", job.data); // 🔥 ADDED LOG

    const { submissionId, problemId, code, language } = job.data;

    try {
      const result = await evaluateSubmission(problemId, code, language);

      await prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: result.status,
        },
      });

      console.log("✅ Submission updated:", submissionId);

      return result;
    } catch (error: any) {
      console.error("❌ Error processing submission:", error.message);
      throw error;
    }
  },
  { connection }
);

// 🔹 When job completes
worker.on("completed", (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

// 🔹 When job fails
worker.on("failed", (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err);
});