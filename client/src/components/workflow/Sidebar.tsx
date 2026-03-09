import { Play, GitBranch, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { NodeType } from '@/lib/schema';

interface DraggableItemProps {
  type: NodeType;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const DraggableItem = ({ type, label, icon, description }: DraggableItemProps) => {
  const onDragStart = (event: React.DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData('application/reactflow', type);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className="p-3 mb-3 border rounded-xl bg-card hover:border-primary hover:shadow-md cursor-grab active:cursor-grabbing transition-all hover:-translate-y-0.5 group"
      onDragStart={onDragStart}
      draggable
    >
      <div className="flex items-center gap-3 mb-1">
        <div className={`p-2 rounded-lg transition-colors
          ${type === 'trigger' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' : ''}
          ${type === 'alert' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : ''}
          ${type === 'condition' ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' : ''}
        `}>
          {icon}
        </div>
        <span className="font-semibold text-sm group-hover:text-primary transition-colors">{label}</span>
      </div>
      <p className="text-xs text-muted-foreground ml-10 leading-relaxed">
        {description}
      </p>
    </div>
  );
};

export const Sidebar = () => {
  return (
    <div className="h-full flex flex-col bg-muted/10 border-r">
      <div className="p-4 border-b bg-background/50 backdrop-blur-sm">
        <h2 className="font-semibold tracking-tight">Node Library</h2>
        <p className="text-xs text-muted-foreground mt-1">Drag nodes onto the canvas</p>
      </div>
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Start</h3>
          <DraggableItem 
            type="trigger" 
            label="Trigger" 
            icon={<Play className="w-4 h-4" />} 
            description="Starts the workflow. Every workflow needs one."
          />
        </div>
        
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Logic</h3>
          <DraggableItem 
            type="condition" 
            label="Condition" 
            icon={<GitBranch className="w-4 h-4" />} 
            description="Evaluates an expression (e.g., age > 18)"
          />
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Actions</h3>
          <DraggableItem 
            type="alert" 
            label="Alert" 
            icon={<AlertCircle className="w-4 h-4" />} 
            description="Shows a popup message when executed."
          />
        </div>
      </div>
    </div>
  );
};
