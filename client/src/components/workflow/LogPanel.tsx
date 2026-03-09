import { useEffect, useRef } from 'react';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Terminal, Trash } from 'lucide-react';

export const LogPanel = () => {
  const { logs, clearLogs } = useWorkflowStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="h-full flex flex-col bg-card border-t border-border">
      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm">Execution Logs</h3>
          <span className="bg-primary/10 text-primary text-[10px] px-2 py-0.5 rounded-full font-medium">
            {logs.length}
          </span>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={clearLogs}
          disabled={logs.length === 0}
          className="h-8 text-xs hover:text-destructive"
        >
          <Trash className="w-3 h-3 mr-2" /> Clear
        </Button>
      </div>
      <ScrollArea className="flex-1 bg-[#1e1e1e] text-[#d4d4d4] font-mono text-[13px] p-4" ref={scrollRef}>
        {logs.length === 0 ? (
          <div className="text-[#808080] italic flex items-center justify-center h-full pt-10">
            No execution logs yet. Click 'Run Workflow' to simulate.
          </div>
        ) : (
          <div className="space-y-1.5 pb-4">
            {logs.map((log, i) => (
              <div 
                key={i} 
                className={`
                  ${log.includes('Error') || log.includes('failed') ? 'text-[#f48771]' : ''}
                  ${log.includes('successfully') ? 'text-[#89d185]' : ''}
                  ${log.includes('Executing') ? 'text-[#569cd6]' : ''}
                `}
              >
                {log}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};
