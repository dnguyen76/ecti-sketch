import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapCanvas } from '@/components/MapCanvas';
import { CatalogSidebar } from '@/components/CatalogSidebar';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Save, MousePointer2, Pencil, Eraser, Layers } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
export function EditorPage() {
  const navigate = useNavigate();
  const [activeTool, setActiveTool] = useState('select');
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select' },
    { id: 'draw', icon: Pencil, label: 'Draw Zone' },
    { id: 'erase', icon: Eraser, label: 'Eraser' },
    { id: 'layers', icon: Layers, label: 'Layers' },
  ];
  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-background">
      {/* Floating Header */}
      <header className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
        <div className="flex gap-4 pointer-events-auto">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => navigate('/')}
            className="sketch-border bg-background shadow-soft"
          >
            <ChevronLeft />
          </Button>
          <div className="bg-background sketch-border px-4 py-2 shadow-soft flex items-center">
            <h2 className="font-display text-lg text-forest">Untitled Garden Design</h2>
          </div>
        </div>
        <div className="pointer-events-auto">
          <Button className="sketch-border bg-forest hover:bg-forest-dark text-white gap-2 shadow-soft">
            <Save size={18} /> Save Design
          </Button>
        </div>
      </header>
      {/* Main Workspace */}
      <div className="flex-1 flex relative">
        {/* Left Toolbar */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-4">
          <TooltipProvider>
            <div className="bg-background sketch-border p-2 shadow-soft flex flex-col gap-2">
              {tools.map((tool) => (
                <Tooltip key={tool.id}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={activeTool === tool.id ? 'default' : 'ghost'}
                      size="icon"
                      onClick={() => setActiveTool(tool.id)}
                      className={cn(
                        "rounded-md",
                        activeTool === tool.id && "bg-forest text-white"
                      )}
                    >
                      <tool.icon size={20} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>{tool.label}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </TooltipProvider>
        </div>
        {/* Map */}
        <div className="flex-1 relative z-0">
          <MapCanvas />
        </div>
        {/* Right Catalog */}
        <CatalogSidebar />
      </div>
    </div>
  );
}