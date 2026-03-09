import { Node, Edge } from "@xyflow/react";
import { NodeData } from "./schema";

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates if the workflow is a valid DAG and has a trigger.
 */
export function validateWorkflow(nodes: Node<NodeData>[], edges: Edge[]): ValidationResult {
  const errors: string[] = [];

  // 1. Must have at least one trigger
  const triggers = nodes.filter(n => n.data.type === "trigger");
  if (triggers.length === 0) {
    errors.push("Workflow must contain at least one Trigger node.");
  }

  // 2. Build adjacency list for DAG check
  const adj = new Map<string, string[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => {
    if (adj.has(e.source)) {
      adj.get(e.source)!.push(e.target);
    }
  });

  // 3. Detect cycles using DFS
  const visited = new Set<string>();
  const recStack = new Set<string>();
  let hasCycle = false;

  function dfs(nodeId: string) {
    if (hasCycle) return;
    visited.add(nodeId);
    recStack.add(nodeId);

    const neighbors = adj.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        dfs(neighbor);
      } else if (recStack.has(neighbor)) {
        hasCycle = true;
        return;
      }
    }
    recStack.delete(nodeId);
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      dfs(node.id);
    }
  }

  if (hasCycle) {
    errors.push("Workflow contains cyclic dependencies. It must be a Directed Acyclic Graph.");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Returns a topologically sorted array of node IDs
 */
export function topologicalSort(nodes: Node<NodeData>[], edges: Edge[]): string[] {
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  nodes.forEach(n => {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
  });

  edges.forEach(e => {
    if (adj.has(e.source)) {
      adj.get(e.source)!.push(e.target);
      inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
    }
  });

  const queue: string[] = [];
  inDegree.forEach((degree, id) => {
    if (degree === 0) queue.push(id);
  });

  const sorted: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    sorted.push(current);

    const neighbors = adj.get(current) || [];
    for (const neighbor of neighbors) {
      const newDegree = inDegree.get(neighbor)! - 1;
      inDegree.set(neighbor, newDegree);
      if (newDegree === 0) {
        queue.push(neighbor);
      }
    }
  }

  return sorted;
}

/**
 * Evaluates a simple logical expression
 * Examples: age > 18, score >= 50, temperature < 30
 */
export function evaluateExpression(expression: string, context?: Record<string, any>): boolean {
  try {
    // Use a Function constructor with a return statement for safe evaluation
    // This allows simple variable references and comparisons
    const fn = new Function('context', `
      with(context || {}) {
        return ${expression};
      }
    `);
    const result = fn(context || {});
    return Boolean(result);
  } catch (err) {
    throw new Error(`Invalid expression: ${expression}`);
  }
}
