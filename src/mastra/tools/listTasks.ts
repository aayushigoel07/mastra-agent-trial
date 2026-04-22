//@ts-nocheck
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const filePath = path.resolve(fileURLToPath(new URL("../../../data/tasks.json", import.meta.url)));

export const listTasksTool = createTool({
  id: "listTasks",
  description: "List tasks from the to-do list. Optionally filter by status and/or tag.",
  inputSchema: z.object({
    status: z.enum(["pending", "completed", "in-progress"]).optional().describe("Filter by task status"),
    tag: z.string().optional().describe("Filter by tag"),
  }),
  execute: async (inputData) => {
    const file = await fs.readFile(filePath, "utf-8");
    let tasks = JSON.parse(file);

    if (inputData.status) {
      tasks = tasks.filter((t: any) => t.status === inputData.status);
    }

    if (inputData.tag) {
      tasks = tasks.filter((t: any) => Array.isArray(t.tags) && t.tags.includes(inputData.tag));
    }

    return { tasks };
  },
});
