import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapCanvas } from '@/components/MapCanvas';
import { CatalogSidebar } from '@/components/CatalogSidebar';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Save, MousePointer2, Pencil, Eraser, Layers, Loader2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn, serializeFeatures } from '@/lib/utils';
import { toast } from 'sonner';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Project, CatalogItem } from '@shared/types';
export function EditorPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [activeTool, setActiveTool] = useState('select');
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<CatalogItem | null>(null);
  const [features, setFeatures] = useState<any[]>([]);
  const { data: project, isLoading, error } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api<Project>(`/api/projects/${id}`),
    enabled: !!id,
  });
  const saveMutation = useMutation({
    mutationFn: (designData: any) => api(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ designData }),
    }),
    onSuccess: () => {
      toast.success('Design saved');
    },
    onError: () => {
      toast.error('Failed to save design');
    }
  });
  const handleFeaturesChange = useCallback((newFeatures: any[]) => {
    setFeatures(newFeatures);
  }, []);
  const handleSave = () => {
    if (!id) return;
    const geojson = serializeFeatures(features);
    saveMutation.mutate(geojson);
  };
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select & Move' },
    { id: 'draw', icon: Pencil, label: 'Sketch Zone' },
    { id: 'erase', icon: Eraser, label: 'Erase Elements' },
    { id: 'layers', icon: Layers, label: 'Map Layers' },
  ];
  if (isLoading) return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <Loader2 className="animate-spin text-forest mx-auto" size={48} />
        <p className="font-display text-2xl text-forest">Unrolling your sketch...</p>
      </div>
    </div>
  );
  if (error || !project) return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <p className="font-display text-2xl text-destructive">Sketch not found!</p>
        <Button variant="outline" onClick={() => navigate('/')}>Return Home</Button>
      </div>
    </div>
  );
  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-background">
      <header className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
        <div className="flex gap-4 pointer-events-auto">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('/')}
            className="sketch-border bg-background shadow-md hover:scale-105 transition-transform"
          >
            <ChevronLeft />
          </Button>
          <div className="bg-background sketch-border px-4 py-2 shadow-md flex items-center">
            <h2 className="font-display text-lg text-forest truncate max-w-[200px]">
              Studio: {project.name}
            </h2>
          </div>
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="sketch-border bg-forest hover:bg-forest-dark text-white gap-2 shadow-md"
          >
            {saveMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            {saveMutation.isPending ? 'Saving...' : 'Save Sketch'}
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
            initialData={project.designData}
            activeCatalogItem={selectedCatalogItem}
          />
        </div>
        <CatalogSidebar 
          onSelectItem={(item) => {
            setSelectedCatalogItem(item);
            setActiveTool('draw');
          }} 
          onClearSelection={() => {
            setSelectedCatalogItem(null);
          }}
          selectedItem={selectedCatalogItem}
        />
      </div>
    </div>
  );
}