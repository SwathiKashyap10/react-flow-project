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

export interface WorkflowVariable {
  id: string;
  name: string;
  value: any;
}

interface WorkflowState {
  nodes: Node<NodeData>[];
  edges: Edge[];
  variables: WorkflowVariable[];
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
  importState: (state: { nodes: Node<NodeData>[], edges: Edge[], variables: WorkflowVariable[] }) => void;
  clearAll: () => void;
  addVariable: (name: string, value: any) => void;
  updateVariable: (id: string, name: string, value: any) => void;
  deleteVariable: (id: string) => void;
  getVariablesContext: () => Record<string, any>;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const useWorkflowStore = create<WorkflowState>()(
  temporal(
    persist(
      (set, get) => ({
        nodes: [],
        edges: [],
        variables: [],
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

        addVariable: (name, value) => {
          set({
            variables: [...get().variables, {
              id: uuidv4(),
              name,
              value
            }]
          });
        },

        updateVariable: (id, name, value) => {
          set({
            variables: get().variables.map((v) =>
              v.id === id ? { ...v, name, value } : v
            )
          });
        },

        deleteVariable: (id) => {
          set({
            variables: get().variables.filter((v) => v.id !== id)
          });
        },

        getVariablesContext: () => {
          const context: Record<string, any> = {};
          get().variables.forEach((v) => {
            context[v.name] = v.value;
          });
          return context;
        },

        runSimulation: async () => {
          const { nodes, edges, validate, addLog, updateNodeData, resetStatus, getVariablesContext } = get();
          
          if (!validate()) {
            addLog("Validation failed. Cannot run simulation.");
            return;
          }

          set({ isRunning: true });
          resetStatus();
          addLog("Starting workflow execution...");
          
          const variablesContext = getVariablesContext();
          if (Object.keys(variablesContext).length > 0) {
            addLog(`Variables: ${JSON.stringify(variablesContext)}`);
          }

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
                conditionResult = evaluateExpression(expression, variablesContext);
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
          set({ 
            nodes: state.nodes, 
            edges: state.edges, 
            variables: state.variables || [],
            logs: [], 
            selectedNodeId: null 
          });
          get().validate();
        },

        clearAll: () => {
          set({ nodes: [], edges: [], variables: [], logs: [], selectedNodeId: null, isValid: false, validationErrors: [] });
        }
      }),
      {
        name: 'workflow-storage',
        partialize: (state) => ({ 
          nodes: state.nodes.map(n => ({...n, data: {...n.data, status: 'idle'}})), 
          edges: state.edges,
          variables: state.variables 
        }), // Persist nodes, edges, and variables
      }
    ),
    {
      partialize: (state) => ({ nodes: state.nodes, edges: state.edges, variables: state.variables }), // Only track nodes/edges/variables in history
    }
  )
);
