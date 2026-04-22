//@ts-nocheck
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const filePath = path.resolve(fileURLToPath(new URL("../../../data/notes.json", import.meta.url)));

export const searchNotesTool = createTool({
  id: "searchNotes",
  description: "Search notes by a query string. Matches against title, content, and tags.",
  inputSchema: z.object({
    query: z.string().describe("Search query"),
    limit: z.number().int().min(1).max(50).optional().default(10).describe("Max number of results to return"),
  }),
  execute: async (inputData) => {
    const file = await fs.readFile(filePath, "utf-8");
    const notes: any[] = JSON.parse(file);
    const q = inputData.query.toLowerCase();

    const matches = notes
      .filter((note) => {
        const inTitle = note.title?.toLowerCase().includes(q);
        const inContent = note.content?.toLowerCase().includes(q);
        const inTags = Array.isArray(note.tags) && note.tags.some((tag: string) => tag.toLowerCase().includes(q));
        return inTitle || inContent || inTags;
      })
      .slice(0, inputData.limit ?? 10);

    return { matches };
  },
});
