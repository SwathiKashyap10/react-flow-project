import { z } from "zod";

export const nodeTypeSchema = z.enum(["trigger", "action", "condition"]);

export const nodeStatusSchema = z.enum(["idle", "running", "success", "error"]);

export const nodeDataSchema = z.object({
  label: z.string(),
  type: nodeTypeSchema,
  config: z.record(z.any()).optional(),
  status: nodeStatusSchema.optional().default("idle"),
  error: z.string().optional()
});

export type NodeType = z.infer<typeof nodeTypeSchema>;
export type NodeStatus = z.infer<typeof nodeStatusSchema>;
export type NodeData = z.infer<typeof nodeDataSchema>;
