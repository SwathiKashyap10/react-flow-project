import { z } from "zod";

// Frontend-only app, no database tables required.
// Defining types for Zustand store and React Flow

export const nodeDataSchema = z.object({
  label: z.string(),
  type: z.enum(["trigger", "action", "condition"]),
  config: z.record(z.any()).optional(),
  status: z.enum(["idle", "running", "success", "error"]).optional(),
  error: z.string().optional()
});

export type NodeData = z.infer<typeof nodeDataSchema>;
