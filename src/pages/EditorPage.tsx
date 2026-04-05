import React, { useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapCanvas } from '@/components/MapCanvas';
import { CatalogSidebar } from '@/components/CatalogSidebar';
import { AddressSearch } from '@/components/AddressSearch';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Save, MousePointer2, Pencil, Eraser, Layers, Loader2, Menu, FileText } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn, serializeFeatures } from '@/lib/utils';
import { generateProjectCSV } from '@/lib/export-helpers';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Project, CatalogItem } from '@shared/types';
import { useIsMobile } from '@/hooks/use-mobile';
export interface LayerSettings {
  baseLayer: 'osm' | 'ign-ortho';
  showCadastre: boolean;
  cadastreOpacity: number;
}
export function EditorPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const { id } = useParams<{ id: string }>();
  const [activeTool, setActiveTool] = useState('select');
  const [sidebarTab, setSidebarTab] = useState<'catalog' | 'layers'>('catalog');
  const [isSidebarOpen, setIsSidebarOpen] = useState(!isMobile);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<CatalogItem | null>(null);
  const [features, setFeatures] = useState<any[]>([]);
  const [targetLocation, setTargetLocation] = useState<{ coords: [number, number], name: string } | null>(null);
  const [layerSettings, setLayerSettings] = useState<LayerSettings>({
    baseLayer: 'osm',
    showCadastre: false,
    cadastreOpacity: 0.5,
  });
  const { data: project, isLoading, error } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api<Project>(`/api/projects/${id}`),
    enabled: !!id,
  });
  const saveMutation = useMutation({
    mutationFn: (update: Partial<Project>) => api<Project>(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(update),
    }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['project', id], updated);
      toast.success('Croquis sauvegardé avec succès');
    },
    onError: () => toast.error('Échec de la sauvegarde')
  });
  const handleFeaturesChange = useCallback((newFeatures: any[]) => {
    setFeatures(newFeatures);
  }, []);
  const handleSave = () => {
    if (!id) return;
    saveMutation.mutate({ designData: serializeFeatures(features) });
  };
  const handleCatalogUpdate = (newCatalog: CatalogItem[]) => {
    if (!id) return;
    saveMutation.mutate({ catalog: newCatalog });
  };
  const handleExportCSV = () => {
    if (!features || features.length === 0) {
      toast.warning('Votre canevas est vide ! Ajoutez des éléments pour exporter.');
      return;
    }
    try {
      const csv = generateProjectCSV(features);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `terrasketch-report-${project?.name || id}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Rapport de projet exporté avec succès !');
    } catch (err) {
      toast.error('Échec de la génération du fichier export.');
    }
  };
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Sélectionner & Modifier' },
    { id: 'draw', icon: Pencil, label: 'Mode Dessin' },
    { id: 'erase', icon: Eraser, label: 'Gomme' },
    { id: 'layers', icon: Layers, label: 'Calques de la Carte' },
  ];
  const handleToolClick = (toolId: string) => {
    if (toolId === 'layers') {
      setSidebarTab('layers');
      setIsSidebarOpen(true);
    } else {
      setActiveTool(toolId);
      if (toolId === 'draw') {
        setSidebarTab('catalog');
        setIsSidebarOpen(true);
      }
    }
  };
  if (isLoading) return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <Loader2 className="animate-spin text-forest mx-auto" size={48} />
        <p className="font-display text-2xl text-forest">Préparation de votre canevas...</p>
      </div>
    </div>
  );
  if (error || !project) return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <p className="font-display text-2xl text-destructive">Projet introuvable !</p>
        <Button variant="outline" onClick={() => navigate('/')}>Retour à l'accueil</Button>
      </div>
    </div>
  );
  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-background">
      <header className="absolute top-6 left-4 right-4 z-[90] flex justify-between items-center pointer-events-none gap-2">
        <div className="flex gap-2 pointer-events-auto items-center flex-1 max-w-xl">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('/')}
            className="sketch-border bg-background shadow-md shrink-0"
          >
            <ChevronLeft size={20} />
          </Button>
          {!isMobile && (
            <div className="bg-background sketch-border px-3 py-2 shadow-md hidden sm:flex shrink-0">
              <h2 className="font-display text-sm text-forest truncate max-w-[150px]">
                {project.name}
              </h2>
            </div>
          )}
          <AddressSearch
            onSelect={(coords, name) => setTargetLocation({ coords, name })}
            className="flex-1"
          />
        </div>
        <div className="pointer-events-auto flex items-center">
          <Button
            variant="outline"
            size="icon"
            className={cn(
              "sketch-border bg-background shadow-md lg:hidden",
              isSidebarOpen && "border-forest text-forest"
            )}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu size={20} />
          </Button>
        </div>
      </header>
      <div className="flex-1 flex relative">
        <div className="absolute left-2 top-1/2 -translate-y-1/2 z-[80] flex flex-col">
          <TooltipProvider>
            <div className="bg-background sketch-border p-1.5 shadow-md flex flex-col gap-1.5">
              {tools.map((tool) => (
                <Tooltip key={tool.id}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={(activeTool === tool.id && sidebarTab === 'catalog') || (tool.id === 'layers' && sidebarTab === 'layers') ? 'default' : 'ghost'}
                      size="icon"
                      onClick={() => handleToolClick(tool.id)}
                      className={cn(
                        "rounded-md transition-all h-10 w-10",
                        ((activeTool === tool.id && sidebarTab === 'catalog') || (tool.id === 'layers' && sidebarTab === 'layers'))
                          ? "bg-forest text-white scale-110 shadow-lg"
                          : "hover:bg-muted"
                      )}
                    >
                      <tool.icon size={18} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p className="font-sans text-xs">{tool.label}</p>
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
            targetLocation={targetLocation}
            layerSettings={layerSettings}
          />
        </div>
        <CatalogSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          activeTab={sidebarTab}
          onTabChange={setSidebarTab}
          layerSettings={layerSettings}
          onLayerSettingsChange={setLayerSettings}
          projectCatalog={project.catalog}
          onCatalogUpdate={handleCatalogUpdate}
          onSelectItem={(item) => {
            setSelectedCatalogItem(item);
            setActiveTool('draw');
            setSidebarTab('catalog');
            if (isMobile) setIsSidebarOpen(false);
          }}
          onClearSelection={() => setSelectedCatalogItem(null)}
          selectedItem={selectedCatalogItem}
        />
      </div>
      <div className="absolute bottom-4 left-4 right-4 z-[90] flex justify-center items-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="sketch-border bg-background hover:bg-muted text-earth gap-2 shadow-md px-3 sm:px-4 hidden md:flex"
          >
            <FileText size={18} />
            <span>Rapport CSV</span>
          </Button>
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="sketch-border bg-forest hover:bg-forest-dark text-white gap-2 shadow-md px-6 py-5 text-lg font-display"
          >
            {saveMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            <span>{saveMutation.isPending ? 'Sauvegarde...' : 'Sauvegarder'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}