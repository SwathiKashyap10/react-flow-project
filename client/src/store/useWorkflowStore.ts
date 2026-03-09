import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { temporal } from 'zundo';
import { 
  Node, 
  Edge, 
  Connection, 
  addEdge, 
  applyNodeChanges, 
  applyEdgeChanges,
  OnNodesChange,
  OnEdgesChange,
  OnConnect
} from '@xyflow/react';
import { NodeData } from '@/lib/schema';
import { validateWorkflow, topologicalSort, evaluateExpression } from '@/lib/engine';
import { v4 as uuidv4 } from 'uuid';

interface WorkflowState {
  nodes: Node<NodeData>[];
  edges: Edge[];
  logs: string[];
  isRunning: boolean;
  isValid: boolean;
  validationErrors: string[];
  selectedNodeId: string | null;

  // Actions
  onNodesChange: OnNodesChange<Node<NodeData>>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (node: Node<NodeData>) => void;
  updateNodeData: (id: string, data: Partial<NodeData>) => void;
  deleteNode: (id: string) => void;
  setSelectedNode: (id: string | null) => void;
  addLog: (msg: string) => void;
  clearLogs: () => void;
  validate: () => boolean;
  runSimulation: () => Promise<void>;
  resetStatus: () => void;
  importState: (state: { nodes: Node<NodeData>[], edges: Edge[] }) => void;
  clearAll: () => void;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const useWorkflowStore = create<WorkflowState>()(
  temporal(
    persist(
      (set, get) => ({
        nodes: [],
        edges: [],
        logs: [],
        isRunning: false,
        isValid: false,
        validationErrors: [],
        selectedNodeId: null,

        onNodesChange: (changes) => {
          set({
            nodes: applyNodeChanges(changes, get().nodes) as Node<NodeData>[],
          });
          get().validate();
        },
        
        onEdgesChange: (changes) => {
          set({
            edges: applyEdgeChanges(changes, get().edges),
          });
          get().validate();
        },
        
        onConnect: (connection: Connection) => {
          set({
            edges: addEdge(connection, get().edges),
          });
          get().validate();
        },

        addNode: (node) => {
          set({ nodes: [...get().nodes, node] });
          get().validate();
        },

        updateNodeData: (id, data) => {
          set({
            nodes: get().nodes.map((node) => {
              if (node.id === id) {
                return { ...node, data: { ...node.data, ...data } };
              }
              return node;
            }),
          });
        },

        deleteNode: (id) => {
          set({
            nodes: get().nodes.filter((n) => n.id !== id),
            edges: get().edges.filter((e) => e.source !== id && e.target !== id),
            selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId
          });
          get().validate();
        },

        setSelectedNode: (id) => {
          set({ selectedNodeId: id });
        },

        addLog: (msg) => {
          const timestamp = new Date().toLocaleTimeString();
          set((state) => ({ logs: [...state.logs, `[${timestamp}] ${msg}`] }));
        },

        clearLogs: () => set({ logs: [] }),

        validate: () => {
          const { nodes, edges } = get();
          if (nodes.length === 0) {
             set({ isValid: false, validationErrors: [] });
             return false;
          }
          const { isValid, errors } = validateWorkflow(nodes, edges);
          set({ isValid, validationErrors: errors });
          return isValid;
        },

        resetStatus: () => {
          set({
            nodes: get().nodes.map((n) => ({
              ...n,
              data: { ...n.data, status: 'idle', error: undefined }
            }))
          });
        },

        runSimulation: async () => {
          const { nodes, edges, validate, addLog, updateNodeData, resetStatus } = get();
          
          if (!validate()) {
            addLog("Validation failed. Cannot run simulation.");
            return;
          }

          set({ isRunning: true });
          resetStatus();
          addLog("Starting workflow execution...");

          const sortedNodeIds = topologicalSort(nodes, edges);
          let conditionResult = true; // Track if last condition was true
          let executionFailed = false;

          for (const nodeId of sortedNodeIds) {
            if (executionFailed) break;

            const node = get().nodes.find(n => n.id === nodeId);
            if (!node) continue;

            updateNodeData(nodeId, { status: 'running' });
            addLog(`Executing: ${node.data.label}`);
            
            // Simulate processing time
            await sleep(800);

            try {
              if (node.data.type === 'trigger') {
                updateNodeData(nodeId, { status: 'success' });
                addLog(`✓ Trigger started`);
                conditionResult = true;
              } 
              else if (node.data.type === 'condition') {
                const expression = node.data.config?.expression || '';
                if (!expression) {
                  throw new Error('No expression defined');
                }
                conditionResult = evaluateExpression(expression);
                updateNodeData(nodeId, { status: 'success' });
                addLog(`✓ Condition evaluated: "${expression}" = ${conditionResult}`);
              } 
              else if (node.data.type === 'alert') {
                // Only show alert if condition was true (or if there's no prior condition)
                const message = conditionResult 
                  ? (node.data.config?.message || 'Action executed') 
                  : (node.data.config?.falseMessage || 'Condition was not met');
                
                updateNodeData(nodeId, { status: 'success' });
                addLog(`✓ Alert: "${message}"`);
                
                // Show browser alert
                alert(message);
              }
            } catch (err) {
              const errorMsg = err instanceof Error ? err.message : 'Unknown error';
              updateNodeData(nodeId, { status: 'error', error: errorMsg });
              addLog(`✗ Error: ${errorMsg}`);
              executionFailed = true;
            }
          }

          if (executionFailed) {
            addLog("❌ Workflow execution failed.");
          } else {
            addLog("✅ Workflow execution completed successfully.");
          }
          set({ isRunning: false });
        },

        importState: (state) => {
          set({ nodes: state.nodes, edges: state.edges, logs: [], selectedNodeId: null });
          get().validate();
        },

        clearAll: () => {
          set({ nodes: [], edges: [], logs: [], selectedNodeId: null, isValid: false, validationErrors: [] });
        }
      }),
      {
        name: 'workflow-storage',
        partialize: (state) => ({ 
          nodes: state.nodes.map(n => ({...n, data: {...n.data, status: 'idle'}})), 
          edges: state.edges 
        }), // Only persist nodes and edges, reset statuses
      }
    ),
    {
      partialize: (state) => ({ nodes: state.nodes, edges: state.edges }), // Only track nodes/edges in history
    }
  )
);
