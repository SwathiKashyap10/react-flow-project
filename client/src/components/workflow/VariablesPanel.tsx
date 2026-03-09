import { useState } from 'react';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Plus } from 'lucide-react';

export const VariablesPanel = () => {
  const { variables, addVariable, updateVariable, deleteVariable, isRunning } = useWorkflowStore();
  const [newName, setNewName] = useState('');
  const [newValue, setNewValue] = useState('');

  const handleAddVariable = () => {
    if (!newName.trim()) return;
    
    // Try to parse as number, otherwise keep as string
    let parsedValue: any = newValue;
    if (!isNaN(Number(newValue)) && newValue !== '') {
      parsedValue = Number(newValue);
    }
    
    addVariable(newName, parsedValue);
    setNewName('');
    setNewValue('');
  };

  const handleUpdateVariable = (id: string, name: string, value: string) => {
    // Try to parse as number, otherwise keep as string
    let parsedValue: any = value;
    if (!isNaN(Number(value)) && value !== '') {
      parsedValue = Number(value);
    }
    updateVariable(id, name, parsedValue);
  };

  return (
    <div className="bg-background border-b p-4 space-y-4">
      <div>
        <h3 className="font-semibold text-sm mb-3">Workflow Variables</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Define variables to use in condition expressions
        </p>
      </div>

      {/* Existing Variables */}
      {variables.length > 0 && (
        <div className="space-y-3 bg-muted/30 p-3 rounded-lg border">
          {variables.map((variable) => (
            <div key={variable.id} className="flex items-center gap-3 bg-background p-2 rounded-lg border">
              <div className="flex-1 flex items-center gap-2 text-sm font-mono">
                <span className="text-foreground">{variable.name}</span>
                <span className="text-muted-foreground">=</span>
                <Input
                  value={variable.value}
                  onChange={(e) => handleUpdateVariable(variable.id, variable.name, e.target.value)}
                  className="font-mono text-sm h-7 w-24"
                  disabled={isRunning}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                onClick={() => deleteVariable(variable.id)}
                disabled={isRunning}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Add New Variable */}
      <div className="space-y-2 bg-muted/20 p-3 rounded-lg border">
        <Label className="text-xs font-semibold">Add Variable</Label>
        <div className="flex gap-2">
          <Input
            placeholder="Name (e.g., age)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="h-8 text-sm"
            disabled={isRunning}
            onKeyDown={(e) => e.key === 'Enter' && handleAddVariable()}
          />
          <Input
            placeholder="Value (e.g., 20)"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            className="h-8 text-sm"
            disabled={isRunning}
            onKeyDown={(e) => e.key === 'Enter' && handleAddVariable()}
          />
          <Button
            size="sm"
            onClick={handleAddVariable}
            disabled={!newName.trim() || isRunning}
            className="h-8"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
};
