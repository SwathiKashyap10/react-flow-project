import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { NodeData } from '@/lib/schema';
import { Play, AlertCircle, GitBranch, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

const iconMap = {
  trigger: <Play className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
  alert: <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
  condition: <GitBranch className="w-4 h-4 text-purple-600 dark:text-purple-400" />
};

const borderMap = {
  trigger: "border-blue-200 dark:border-blue-900/50",
  alert: "border-amber-200 dark:border-amber-900/50",
  condition: "border-purple-200 dark:border-purple-900/50"
};

const bgMap = {
  trigger: "bg-blue-50 dark:bg-blue-950/30",
  alert: "bg-amber-50 dark:bg-amber-950/30",
  condition: "bg-purple-50 dark:bg-purple-950/30"
};

const CustomNode = ({ data, selected }: NodeProps<NodeData>) => {
  const status = data.status || 'idle';

  return (
    <div className={`
      relative min-w-[180px] rounded-xl border-2 transition-all duration-300
      ${selected ? 'border-primary ring-4 ring-primary/20 shadow-lg' : borderMap[data.type] || 'border-border shadow-sm'}
      ${status === 'running' ? 'ring-2 ring-blue-400 animate-pulse' : ''}
      ${status === 'success' ? 'border-green-500 bg-green-50 dark:bg-green-950/20' : bgMap[data.type] || 'bg-card'}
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
