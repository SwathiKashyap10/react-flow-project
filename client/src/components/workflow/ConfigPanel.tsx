import { useWorkflowStore } from '@/store/useWorkflowStore';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Settings2, Trash2 } from 'lucide-react';

export const ConfigPanel = () => {
  const { selectedNodeId, nodes, updateNodeData, deleteNode } = useWorkflowStore();

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  if (!selectedNode) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center bg-muted/10 border-l">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
          <Settings2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg">No Node Selected</h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-[200px]">
          Click on a node in the canvas to view and edit its properties.
        </p>
      </div>
    );
  }

  const data = selectedNode.data;
  const config = data.config || {};

  return (
    <div className="h-full flex flex-col bg-background border-l shadow-sm">
      <div className="p-4 border-b flex items-center justify-between bg-muted/20">
        <div>
          <h2 className="font-semibold tracking-tight flex items-center gap-2">
            Configuration
          </h2>
          <p className="text-xs text-muted-foreground capitalize mt-0.5">
            {data.type} Node Settings
          </p>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors"
          onClick={() => deleteNode(selectedNode.id)}
          title="Delete Node"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="p-5 flex-1 overflow-y-auto space-y-6">
        <div className="space-y-3">
          <Label htmlFor="label" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Node Label</Label>
          <Input 
            id="label"
            value={data.label}
            onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
            className="font-medium bg-muted/50"
          />
        </div>

        <div className="h-px bg-border w-full" />

        <div className="space-y-4">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Properties</Label>
          
          {data.type === 'trigger' && (
            <div className="space-y-4 bg-blue-50 dark:bg-blue-950/20 p-4 rounded-xl border border-blue-200 dark:border-blue-900/50">
              <p className="text-sm text-muted-foreground">
                This node starts the workflow. No configuration needed.
              </p>
            </div>
          )}

          {data.type === 'condition' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="expression">Logical Expression</Label>
                <Input 
                  id="expression" 
                  placeholder="e.g., age > 18 or score >= 50"
                  className="font-mono text-sm"
                  value={config.expression || ''}
                  onChange={(e) => updateNodeData(selectedNode.id, { config: { ...config, expression: e.target.value }})}
                />
              </div>
              <p className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
                Examples: <code className="font-mono">age &gt; 18</code>, <code className="font-mono">score &gt;= 50</code>, <code className="font-mono">temperature &lt; 30</code>
              </p>
            </div>
          )}

          {data.type === 'alert' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="message">Alert Message</Label>
                <Textarea 
                  id="message" 
                  placeholder="Message to show when alert is triggered"
                  className="font-medium text-sm h-24 resize-none"
                  value={config.message || ''}
                  onChange={(e) => updateNodeData(selectedNode.id, { config: { ...config, message: e.target.value }})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="falsemsg">Message if Condition is False</Label>
                <Textarea 
                  id="falsemsg" 
                  placeholder="Message to show if previous condition was false (optional)"
                  className="font-medium text-sm h-20 resize-none"
                  value={config.falseMessage || ''}
                  onChange={(e) => updateNodeData(selectedNode.id, { config: { ...config, falseMessage: e.target.value }})}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
