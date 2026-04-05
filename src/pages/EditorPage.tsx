import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapCanvas } from '@/components/MapCanvas';
import { CatalogSidebar } from '@/components/CatalogSidebar';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Save, MousePointer2, Pencil, Eraser, Layers, Loader2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { serializeFeatures } from '@/lib/utils';
import { toast } from 'sonner';
export function EditorPage() {
  const navigate = useNavigate();
  const [activeTool, setActiveTool] = useState('select');
  const [isSaving, setIsSaving] = useState(false);
  const [features, setFeatures] = useState<any[]>([]);
  const handleFeaturesChange = useCallback((newFeatures: any[]) => {
    setFeatures(newFeatures);
  }, []);
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const geojson = serializeFeatures(features);
      // In a real app, we'd have a project ID. Using a mock ID for now.
      // await api(`/api/projects/current`, { method: 'PUT', body: JSON.stringify({ designData: geojson }) });
      console.log('Saved GeoJSON:', geojson);
      toast.success('Landscape design saved successfully!');
    } catch (error) {
      toast.error('Failed to save design');
    } finally {
      setIsSaving(false);
    }
  };
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select & Move' },
    { id: 'draw', icon: Pencil, label: 'Sketch Zone' },
    { id: 'erase', icon: Eraser, label: 'Erase Elements' },
    { id: 'layers', icon: Layers, label: 'Map Layers' },
  ];
  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-background">
      <header className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
        <div className="flex gap-4 pointer-events-auto">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('/')}
            className="sketch-border bg-background shadow-md"
          >
            <ChevronLeft />
          </Button>
          <div className="bg-background sketch-border px-4 py-2 shadow-md flex items-center">
            <h2 className="font-display text-lg text-forest">Studio: Garden Sketch</h2>
          </div>
        </div>
        <div className="pointer-events-auto">
          <Button 
            onClick={handleSave}
            disabled={isSaving}
            className="sketch-border bg-forest hover:bg-forest-dark text-white gap-2 shadow-md"
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            {isSaving ? 'Saving...' : 'Save Sketch'}
          </Button>
        </div>
      </header>
      <div className="flex-1 flex relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-4">
          <TooltipProvider>
            <div className="bg-background sketch-border p-2 shadow-md flex flex-col gap-2">
              {tools.map((tool) => (
                <Tooltip key={tool.id}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={activeTool === tool.id ? 'default' : 'ghost'}
                      size="icon"
                      onClick={() => setActiveTool(tool.id)}
                      className={cn(
                        "rounded-md transition-all",
                        activeTool === tool.id ? "bg-forest text-white scale-110" : "hover:bg-muted"
                      )}
                    >
                      <tool.icon size={20} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p className="font-sans">{tool.label}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </TooltipProvider>
        </div>
        <div className="flex-1 relative z-0">
          <MapCanvas 
            activeTool={activeTool} 
            onFeaturesChange={handleFeaturesChange}
          />
        </div>
        <CatalogSidebar onSelectItem={(item) => {
          toast.info(`Selected ${item.name}. Click 'Sketch Zone' to draw its footprint.`);
          setActiveTool('draw');
        }} />
      </div>
    </div>
  );
}