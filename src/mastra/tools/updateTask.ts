//@ts-nocheck
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const filePath = path.resolve(fileURLToPath(new URL("../../../data/tasks.json", import.meta.url)));

export const updateTaskTool = createTool({
  id: "updateTask",
  description: "Update fields of an existing task by ID. Only provided fields are changed — omit fields you don't want to change.",
  inputSchema: z.object({
    id: z.string().describe("The task ID to update"),
    title: z.string().optional().describe("New title"),
    dueDate: z.string().nullable().optional().describe("New due date in YYYY-MM-DD format, or null to clear it"),
    status: z.enum(["pending", "in-progress", "completed"]).optional().describe("New status"),
    tags: z.array(z.string()).optional().describe("New tags list (replaces existing)"),
  }),
  execute: async (inputData) => {
    const file = await fs.readFile(filePath, "utf-8");
    const tasks: any[] = JSON.parse(file);

    const index = tasks.findIndex((t) => t.id === inputData.id);
    if (index === -1) {
      return { error: "not_found" as const };
    }

    const updates: any = {};
    if (inputData.title !== undefined) updates.title = inputData.title;
    if (inputData.dueDate !== undefined) updates.dueDate = inputData.dueDate;
    if (inputData.status !== undefined) updates.status = inputData.status;
    if (inputData.tags !== undefined) updates.tags = inputData.tags;

    tasks[index] = { ...tasks[index], ...updates };
    await fs.writeFile(filePath, JSON.stringify(tasks, null, 2));

    return { ok: true, task: tasks[index] };
  },
});
