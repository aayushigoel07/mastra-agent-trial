//@ts-nocheck
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const filePath = path.resolve(fileURLToPath(new URL("../../../data/tasks.json", import.meta.url)));

export const addTaskTool = createTool({
  id: "addTask",
  description: "Add a new task to the to-do list. Returns the created task with its ID.",
  inputSchema: z.object({
    title: z.string().describe("The task title"),
    dueDate: z.string().optional().describe("Due date in YYYY-MM-DD format"),
    tags: z.array(z.string()).optional().describe("Optional tags for categorisation"),
  }),
  execute: async (inputData) => {
    try {
      const file = await fs.readFile(filePath, "utf-8");
      const tasks = JSON.parse(file);

      const newTask = {
        id: Math.random().toString(36).slice(2, 10),
        title: inputData.title,
        dueDate: inputData.dueDate || null,
        tags: inputData.tags || [],
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      tasks.push(newTask);
      await fs.writeFile(filePath, JSON.stringify(tasks, null, 2));

      return { id: newTask.id, task: newTask };
    } catch (err) {
      return { error: "failed_to_add_task", details: String(err) };
    }
  },
});