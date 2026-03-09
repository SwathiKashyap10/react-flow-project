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
import { validateWorkflow, topologicalSort } from '@/lib/engine';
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
          let executionFailed = false;

          for (const nodeId of sortedNodeIds) {
            if (executionFailed) break;

            const node = get().nodes.find(n => n.id === nodeId);
            if (!node) continue;

            updateNodeData(nodeId, { status: 'running' });
            addLog(`Executing node: ${node.data.label} (${node.data.type})`);
            
            // Simulate work
            await sleep(1000);

            // Simulate conditional failure based on config
            if (node.data.config?.shouldFail) {
              updateNodeData(nodeId, { status: 'error', error: "Simulated failure via config" });
              addLog(`Error in node ${node.data.label}: Simulated failure`);
              executionFailed = true;
            } else {
              updateNodeData(nodeId, { status: 'success' });
              addLog(`Completed node: ${node.data.label}`);
            }
          }

          if (executionFailed) {
            addLog("Workflow execution terminated with errors.");
          } else {
            addLog("Workflow execution completed successfully.");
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
