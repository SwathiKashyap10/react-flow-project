import { useWorkflowStore } from '@/store/useWorkflowStore';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Settings2, Trash2, Info } from 'lucide-react';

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
            <div className="space-y-4 bg-muted/20 p-4 rounded-xl border border-border/50">
              <div className="space-y-2">
                <Label htmlFor="endpoint">Webhook Endpoint</Label>
                <Input 
                  id="endpoint" 
                  readOnly 
                  value={`https://api.example.com/hooks/${selectedNode.id.slice(0,8)}`} 
                  className="font-mono text-xs text-muted-foreground"
                />
              </div>
            </div>
          )}

          {data.type === 'action' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="url">API Endpoint URL</Label>
                <Input 
                  id="url" 
                  placeholder="https://api.service.com/v1/resource"
                  value={config.url || ''}
                  onChange={(e) => updateNodeData(selectedNode.id, { config: { ...config, url: e.target.value }})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="payload">Payload (JSON)</Label>
                <Textarea 
                  id="payload" 
                  placeholder="{}" 
                  className="font-mono text-sm h-32 resize-none"
                  value={config.payload || ''}
                  onChange={(e) => updateNodeData(selectedNode.id, { config: { ...config, payload: e.target.value }})}
                />
              </div>
            </div>
          )}

          {data.type === 'condition' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="expression">Expression</Label>
                <Input 
                  id="expression" 
                  placeholder="data.value > 100"
                  className="font-mono text-sm"
                  value={config.expression || ''}
                  onChange={(e) => updateNodeData(selectedNode.id, { config: { ...config, expression: e.target.value }})}
                />
              </div>
            </div>
          )}

          {/* Simulation Tools */}
          <div className="pt-4 mt-6 border-t space-y-4">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Info className="w-3 h-3" /> Simulation Settings
            </Label>
            <div className="flex items-center justify-between bg-muted/30 p-3 rounded-lg border">
              <div className="space-y-0.5">
                <Label className="text-sm">Force Error State</Label>
                <p className="text-xs text-muted-foreground">Simulate failure during run</p>
              </div>
              <Switch 
                checked={config.shouldFail || false}
                onCheckedChange={(checked) => updateNodeData(selectedNode.id, { config: { ...config, shouldFail: checked }})}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
