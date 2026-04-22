//@ts-nocheck
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const filePath = path.resolve(fileURLToPath(new URL("../../../data/notes.json", import.meta.url)));

export const addNoteTool = createTool({
  id: "addNote",
  description: "Add a new note. Input is plain text — stored as the note content.",
  inputSchema: z.object({
    text: z.string().describe("The note text to save"),
  }),
  execute: async (inputData) => {
    const file = await fs.readFile(filePath, "utf-8");
    const notes: any[] = JSON.parse(file);

    const newNote = {
      id: Math.random().toString(36).slice(2, 10),
      content: inputData.text,
      createdAt: new Date().toISOString(),
    };

    notes.push(newNote);
    await fs.writeFile(filePath, JSON.stringify(notes, null, 2));

    return { id: newNote.id, note: newNote };
  },
});
