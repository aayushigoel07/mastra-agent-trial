//@ts-nocheck
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const tasksPath = path.resolve(fileURLToPath(new URL("../../../data/tasks.json", import.meta.url)));
const notesPath = path.resolve(fileURLToPath(new URL("../../../data/notes.json", import.meta.url)));

export const draftDailySummaryTool = createTool({
  id: "draftDailySummary",
  description: "Draft a Markdown daily summary for a given date, covering tasks due that day and all notes.",
  inputSchema: z.object({
    date: z.string().describe("Date in YYYY-MM-DD format (e.g. 2026-04-22)"),
  }),
  execute: async (inputData) => {
    const [tasksFile, notesFile] = await Promise.all([
      fs.readFile(tasksPath, "utf-8"),
      fs.readFile(notesPath, "utf-8"),
    ]);

    const tasks: any[] = JSON.parse(tasksFile);
    const notes: any[] = JSON.parse(notesFile);

    const dueTasks = tasks.filter((t) => t.dueDate === inputData.date);
    const pending = dueTasks.filter((t) => t.status === "pending" || t.status === "in-progress");
    const completed = dueTasks.filter((t) => t.status === "completed");
    const allCompleted = tasks.filter((t) => t.status === "completed" && t.completedAt?.startsWith(inputData.date));

    const taskLine = (t: any) =>
      `- **[${t.id}]** ${t.title}${t.tags?.length ? ` _(${t.tags.join(", ")})_` : ""}`;

    const lines: string[] = [
      `# Daily Summary — ${inputData.date}`,
      "",
      `## Tasks Due Today`,
      pending.length
        ? ["### Pending / In Progress", ...pending.map(taskLine)].join("\n")
        : "_No pending tasks due today._",
      "",
      completed.length
        ? ["### Completed (due today)", ...completed.map(taskLine)].join("\n")
        : "",
      "",
      allCompleted.length
        ? ["## Completed Today", ...allCompleted.map(taskLine)].join("\n")
        : "",
      "",
      notes.length
        ? [
            "## Notes",
            ...notes.map((n) => `### ${n.title ?? "Untitled"}\n${n.content ?? ""}`),
          ].join("\n\n")
        : "## Notes\n_No notes found._",
    ];

    const markdown = lines.filter((l) => l !== "").join("\n");
    return { markdown };
  },
});
