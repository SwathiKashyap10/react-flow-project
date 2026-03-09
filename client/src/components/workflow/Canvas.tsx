import { useCallback, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
  BackgroundVariant
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { v4 as uuidv4 } from 'uuid';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import CustomNode from './CustomNode';
import { NodeType } from '@/lib/schema';

const nodeTypes = {
  trigger: CustomNode,
  action: CustomNode,
  condition: CustomNode,
};

const Flow = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const store = useWorkflowStore();

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type || !reactFlowInstance) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: uuidv4(),
        type,
        position,
        data: { 
          label: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`, 
          type,
          status: 'idle'
        },
      };

      store.addNode(newNode);
    },
    [reactFlowInstance, store]
  );

  return (
    <div className="w-full h-full" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={store.nodes}
        edges={store.edges}
        onNodesChange={store.onNodesChange}
        onEdgesChange={store.onEdgesChange}
        onConnect={store.onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => store.setSelectedNode(node.id)}
        onPaneClick={() => store.setSelectedNode(null)}
        fitView
        className="bg-muted/10"
        deleteKeyCode={['Backspace', 'Delete']}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} className="opacity-40" />
        <Controls className="bg-background border shadow-md rounded-xl overflow-hidden [&>button]:border-b-0" />
        <MiniMap 
          nodeStrokeColor={(n) => {
            if (n.type === 'trigger') return 'hsl(var(--node-trigger))';
            if (n.type === 'action') return 'hsl(var(--node-action))';
            if (n.type === 'condition') return 'hsl(var(--node-condition))';
            return '#eee';
          }}
          nodeColor={(n) => {
            if (n.type === 'trigger') return 'hsl(var(--node-trigger))';
            if (n.type === 'action') return 'hsl(var(--node-action))';
            if (n.type === 'condition') return 'hsl(var(--node-condition))';
            return '#fff';
          }}
          nodeBorderRadius={8}
          className="bg-background border shadow-md rounded-xl overflow-hidden"
        />
      </ReactFlow>
    </div>
  );
};

export const Canvas = () => {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
};
