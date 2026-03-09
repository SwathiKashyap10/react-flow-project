import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { NodeData } from '@/lib/schema';
import { Play, Zap, Split, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

const iconMap = {
  trigger: <Play className="w-4 h-4 text-[hsl(var(--node-trigger))]" />,
  action: <Zap className="w-4 h-4 text-[hsl(var(--node-action))]" />,
  condition: <Split className="w-4 h-4 text-[hsl(var(--node-condition))]" />
};

const borderMap = {
  trigger: "border-[hsl(var(--node-trigger))]/30",
  action: "border-[hsl(var(--node-action))]/30",
  condition: "border-[hsl(var(--node-condition))]/30"
};

const CustomNode = ({ data, selected }: NodeProps<NodeData>) => {
  const status = data.status || 'idle';

  return (
    <div className={`
      relative min-w-[180px] bg-card rounded-xl border-2 transition-all duration-300
      ${selected ? 'border-primary ring-4 ring-primary/20 shadow-lg' : borderMap[data.type] || 'border-border shadow-sm'}
      ${status === 'running' ? 'ring-2 ring-blue-400 animate-pulse' : ''}
      ${status === 'success' ? 'border-green-500 bg-green-50/50 dark:bg-green-950/20' : ''}
      ${status === 'error' ? 'border-destructive bg-destructive/5' : ''}
    `}>
      {/* Node Header */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/30 rounded-t-xl">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-background rounded-md shadow-sm">
            {iconMap[data.type]}
          </div>
          <span className="font-semibold text-sm text-foreground capitalize tracking-tight">
            {data.type}
          </span>
        </div>
        
        {/* Status Indicator */}
        {status === 'running' && <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />}
        {status === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
        {status === 'error' && <XCircle className="w-4 h-4 text-destructive" />}
      </div>

      {/* Node Body */}
      <div className="p-4">
        <div className="text-sm font-medium text-card-foreground">
          {data.label}
        </div>
        {data.error && (
          <div className="mt-2 text-xs text-destructive font-mono bg-destructive/10 p-2 rounded-md">
            {data.error}
          </div>
        )}
      </div>

      {/* Handles */}
      {data.type !== 'trigger' && (
        <Handle 
          type="target" 
          position={Position.Top} 
          className="w-3 h-3 border-2 bg-background !-mt-1.5"
        />
      )}
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="w-3 h-3 border-2 bg-background !-mb-1.5"
      />
    </div>
  );
};

export default memo(CustomNode);
