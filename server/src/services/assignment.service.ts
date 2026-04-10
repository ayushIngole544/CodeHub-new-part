import prisma from "../config/prisma";

// 🧩 Create Assignment
export const createAssignment = async (
  title: string,
  dueDate: string,
  problemIds: string[],
  teacherId: string
) => {
  const assignment = await prisma.assignment.create({
    data: {
      title,
      dueDate: new Date(dueDate),
      teacherId,

      // attach problems
      problems: {
        create: problemIds.map((problemId) => ({
          problemId,
        })),
      },
    },
    include: {
      problems: true,
    },
  });

  return assignment;
};

// 📚 Get assignments (for teacher)
export const getTeacherAssignments = async (teacherId: string) => {
  return await prisma.assignment.findMany({
    where: { teacherId },
    include: {
      problems: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};