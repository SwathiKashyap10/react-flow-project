import { Play, Zap, Split } from 'lucide-react';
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
          ${type === 'trigger' ? 'bg-[hsl(var(--node-trigger))]/10 text-[hsl(var(--node-trigger))]' : ''}
          ${type === 'action' ? 'bg-[hsl(var(--node-action))]/10 text-[hsl(var(--node-action))]' : ''}
          ${type === 'condition' ? 'bg-[hsl(var(--node-condition))]/10 text-[hsl(var(--node-condition))]' : ''}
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
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Triggers</h3>
          <DraggableItem 
            type="trigger" 
            label="Webhook Event" 
            icon={<Play className="w-4 h-4" />} 
            description="Starts the workflow when an HTTP request is received."
          />
        </div>
        
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Actions</h3>
          <DraggableItem 
            type="action" 
            label="Send Email" 
            icon={<Zap className="w-4 h-4" />} 
            description="Sends an email via SMTP or external provider."
          />
          <DraggableItem 
            type="action" 
            label="HTTP Request" 
            icon={<Zap className="w-4 h-4" />} 
            description="Makes a REST API call to an external service."
          />
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Logic</h3>
          <DraggableItem 
            type="condition" 
            label="If / Else" 
            icon={<Split className="w-4 h-4" />} 
            description="Branches execution based on a condition."
          />
        </div>
      </div>
    </div>
  );
};
