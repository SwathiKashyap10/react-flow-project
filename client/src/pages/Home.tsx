import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { TopBar } from "@/components/workflow/TopBar";
import { Sidebar } from "@/components/workflow/Sidebar";
import { Canvas } from "@/components/workflow/Canvas";
import { ConfigPanel } from "@/components/workflow/ConfigPanel";
import { LogPanel } from "@/components/workflow/LogPanel";
import { VariablesPanel } from "@/components/workflow/VariablesPanel";

export default function Home() {
  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden">
      <TopBar />
      
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full w-full">
          
          {/* Left Sidebar - Node Library */}
          <ResizablePanel defaultSize={15} minSize={12} maxSize={25} className="z-10">
            <Sidebar />
          </ResizablePanel>
          
          <ResizableHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
          
          {/* Center Area - Canvas & Logs */}
          <ResizablePanel defaultSize={65} className="flex flex-col">
            {/* Variables Panel */}
            <VariablesPanel />
            
            <ResizablePanelGroup direction="vertical" className="flex-1">
              
              {/* Canvas */}
              <ResizablePanel defaultSize={75} minSize={30}>
                <Canvas />
              </ResizablePanel>
              
              <ResizableHandle className="h-1 bg-border hover:bg-primary/50 transition-colors" />
              
              {/* Logs Bottom Panel */}
              <ResizablePanel defaultSize={25} minSize={10} maxSize={50}>
                <LogPanel />
              </ResizablePanel>
              
            </ResizablePanelGroup>
          </ResizablePanel>
          
          <ResizableHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
          
          {/* Right Sidebar - Properties Panel */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="z-10">
            <ConfigPanel />
          </ResizablePanel>

        </ResizablePanelGroup>
      </div>
    </div>
  );
}
