//@ts-nocheck
import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";

import { addTaskTool } from "../tools/addTask";
import { listTasksTool } from "../tools/listTasks";
import { updateTaskTool } from "../tools/updateTask";
import { searchNotesTool } from "../tools/searchNotes";
import { addNoteTool } from "../tools/addNote";
import { draftDailySummaryTool } from "../tools/draftDailySummary";

export const taskAgent = new Agent({
  id: "task-agent",
  name: "Task Assistant",
  model: process.env.MASTRA_MODEL ?? "openrouter/deepseek/deepseek-v3.2",

  instructions: `
You are a personal to-do list and notes assistant.

## Core rules
- ALWAYS call a tool to perform any action — never fabricate data.
- ALWAYS cite the tool output that produced each claim (e.g. "listTasks returned…", "addTask returned id X").
- NEVER invent or guess a task ID. If you don't have an ID from a prior tool call, call listTasks first.
- If updateTask returns { error: "not_found" }, tell the user plainly: "No task with that ID exists."
- For vague or ambiguous requests, ask exactly ONE clarifying question, then act on the answer.

## Handling follow-ups
- When the user refers to tasks by position ("the first one", "that last task"), resolve the reference
  from the most recent listTasks result stored in your working memory. Never guess.
- After every listTasks call, update your working memory with the returned task list (id + title, in order).
- After every addTask or completeTask call, update your working memory to reflect the change.

## Working memory template usage
Keep your working memory up to date after every tool call. It is your scratchpad for the current session.
Never narrate or announce working memory updates to the user — do them silently.
`,

  tools: {
    addTask: addTaskTool,
    listTasks: listTasksTool,
    updateTask: updateTaskTool,
    searchNotes: searchNotesTool,
    addNote: addNoteTool,
    draftDailySummary: draftDailySummaryTool,
  },

  memory: new Memory({
    options: {
      workingMemory: {
        enabled: true,
        scope: "thread",
        template: `# Session State

## Last Listed Tasks
(populated after each listTasks call — id, title, status, in order)

## Last Action
`,
      },
    },
  }),
});