import { useStore } from 'zustand';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { Button } from '@/components/ui/button';
import { 
  Play, 
  Square, 
  Undo2, 
  Redo2, 
  Download, 
  Upload,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Zap
} from 'lucide-react';
import { 
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export const TopBar = () => {
  const store = useWorkflowStore();
  const { pastStates, futureStates, undo, redo } = useWorkflowStore.temporal.getState();
  
  const canUndo = pastStates.length > 0;
  const canRedo = futureStates.length > 0;

  const handleExport = () => {
    const data = {
      nodes: store.nodes,
      edges: store.edges,
      variables: store.variables
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.nodes && data.edges) {
          store.importState(data);
          store.addLog("Workflow imported successfully.");
        }
      } catch (err) {
        store.addLog("Error importing workflow: Invalid JSON format.");
      }
    };
    reader.readAsText(file);
    // Reset input so the same file can be selected again
    e.target.value = '';
  };

  return (
    <header className="h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center justify-between px-4 z-10 relative">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-sm leading-none">Automations</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">Workflow Editor</p>
          </div>
        </div>

        <div className="h-6 w-px bg-border mx-2" />

        {/* Validation Status */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
              store.isValid 
                ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/50' 
                : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/50'
            }`}>
              {store.isValid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {store.isValid ? 'Valid' : 'Invalid'}
            </div>
          </TooltipTrigger>
          {!store.isValid && store.validationErrors.length > 0 && (
            <TooltipContent side="bottom" className="max-w-xs p-3">
              <p className="font-semibold mb-2">Validation Errors:</p>
              <ul className="list-disc pl-4 space-y-1 text-sm">
                {store.validationErrors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </TooltipContent>
          )}
        </Tooltip>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex bg-muted/50 rounded-lg p-1 border">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={() => undo()} disabled={!canUndo || store.isRunning} className="h-7 w-7">
                <Undo2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Undo</TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={() => redo()} disabled={!canRedo || store.isRunning} className="h-7 w-7">
                <Redo2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Redo</TooltipContent>
          </Tooltip>
        </div>

        <div className="h-6 w-px bg-border mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <input 
                type="file" 
                id="import-upload" 
                className="hidden" 
                accept=".json" 
                onChange={handleImport} 
                disabled={store.isRunning}
              />
              <label htmlFor="import-upload">
                <Button variant="outline" size="sm" className="h-9 cursor-pointer" asChild disabled={store.isRunning}>
                  <span><Upload className="w-4 h-4 mr-2" /> Import</span>
                </Button>
              </label>
            </div>
          </TooltipTrigger>
          <TooltipContent>Import JSON</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" onClick={handleExport} className="h-9" disabled={store.isRunning}>
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
          </TooltipTrigger>
          <TooltipContent>Export to JSON</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" onClick={store.clearAll} className="h-9 text-destructive hover:text-destructive hover:bg-destructive/10" disabled={store.isRunning}>
              <Trash2 className="w-4 h-4 mr-2" /> Clear
            </Button>
          </TooltipTrigger>
          <TooltipContent>Clear Canvas</TooltipContent>
        </Tooltip>

        <div className="h-6 w-px bg-border mx-1" />

        <Button 
          variant={store.isRunning ? "secondary" : "default"} 
          className={`h-9 shadow-sm ${!store.isRunning ? 'bg-gradient-to-b from-primary/90 to-primary hover:from-primary hover:to-primary/90' : ''}`}
          onClick={store.isRunning ? store.resetStatus : store.runSimulation}
          disabled={!store.isValid && !store.isRunning}
        >
          {store.isRunning ? (
            <><Square className="w-4 h-4 mr-2 fill-current" /> Stop</>
          ) : (
            <><Play className="w-4 h-4 mr-2 fill-current" /> Run Workflow</>
          )}
        </Button>
      </div>
    </header>
  );
};
