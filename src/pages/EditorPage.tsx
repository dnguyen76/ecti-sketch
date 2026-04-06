import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapCanvas } from '@/components/MapCanvas';
import { CatalogSidebar } from '@/components/CatalogSidebar';
import { AddressSearch } from '@/components/AddressSearch';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Save, MousePointer2, Pencil, Eraser, Layers, Loader2, Menu, FileText, Home, CheckCircle2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn, serializeFeatures } from '@/lib/utils';
import { generateProjectCSV } from '@/lib/export-helpers';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Project, CatalogItem } from '@shared/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { motion, AnimatePresence } from 'framer-motion';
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<CatalogItem | null>(null);
  const [features, setFeatures] = useState<any[]>([]);
  const [targetLocation, setTargetLocation] = useState<{ coords: [number, number], name: string } | null>(null);
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);
  const [layerSettings, setLayerSettings] = useState<LayerSettings>({
    baseLayer: 'osm',
    showCadastre: false,
    cadastreOpacity: 0.5,
  });

  useEffect(() => {
    if (targetLocation) console.log('EditorPage: setTargetLocation to', targetLocation.name, targetLocation.coords);
    else console.log('EditorPage: setTargetLocation to null');
    console.trace();
  }, [targetLocation]);

  useEffect(() => { console.log('EditorPage: sidebarTab changed to', sidebarTab); console.trace(); }, [sidebarTab]);

  useEffect(() => { console.log('EditorPage: activeTool changed to', activeTool); console.trace(); }, [activeTool]);

  useEffect(() => { console.log('EditorPage: layerSettings changed', layerSettings.baseLayer, layerSettings.showCadastre); console.trace(); }, [layerSettings]);
  useEffect(() => {
    if (isMobile !== undefined) {
      setIsSidebarOpen(prev => isMobile ? prev : true);
    }
  }, [isMobile]);
  const { data: project, isLoading, error } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api<Project>(`/api/projects/${id}`),
    enabled: !!id,
    retry: 1
  });
  const saveMutation = useMutation({
    mutationFn: (update: Partial<Project>) => api<Project>(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(update),
    }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['project', id], updated);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowSaveIndicator(true);
      setTimeout(() => setShowSaveIndicator(false), 2000);
    },
    onError: () => toast.error('Échec de la sauvegarde ECTI-Sketch.')
  });
  const handleFeaturesChange = useCallback((newFeatures: any[]) => {
    setFeatures([...newFeatures]);
  }, []);
  const handleSave = async () => {
    if (!id) return;
    saveMutation.mutate({ designData: serializeFeatures(features) });
  };
  const handleFinishProject = async () => {
    if (!id) return;
    try {
      await saveMutation.mutateAsync({ designData: serializeFeatures(features) });
      toast.success('Design ECTI-Sketch sauvegardé avec succès.');
      navigate('/');
    } catch (err) {
      toast.error('Erreur lors de la clôture du projet.');
    }
  };
  const handleCatalogUpdate = (newCatalog: CatalogItem[]) => {
    if (!id) return;
    saveMutation.mutate({ catalog: newCatalog });
  };
  const handleExportCSV = () => {
    console.log('EditorPage handleExportCSV: features.length=', features.length);
    if (!features || features.length === 0) {
      console.log('Export: no features, downloading empty CSV headers');
    }
    try {
      const csv = generateProjectCSV(features);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ecti-sketch-${project?.name || id}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(features.length === 0 ? 'Rapport exporté (canevas vide).' : 'Rapport ECTI-Sketch exporté.');
    } catch (err) {
      toast.error('Erreur d\'export du rapport.');
    }
  };
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Sélection' },
    { id: 'draw', icon: Pencil, label: 'Dessiner' },
    { id: 'erase', icon: Eraser, label: 'Effacer' },
    { id: 'layers', icon: Layers, label: 'Calques' },
  ];
  const handleToolClick = (toolId: string) => {
    console.log('EditorPage: handleToolClick toolId=', toolId);
    console.trace();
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
        <Loader2 className="animate-spin text-forest mx-auto" size={60} />
        <p className="font-display text-2xl text-forest animate-pulse">Ouverture du studio ECTI-Sketch...</p>
      </div>
    </div>
  );
  if (error || !project) return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-4 p-8 sketch-card border-destructive/20">
        <p className="font-display text-2xl text-destructive">Projet ECTI-Sketch introuvable</p>
        <Button variant="outline" className="sketch-border" onClick={() => navigate('/')}>
          Retour
        </Button>
      </div>
    </div>
  );
  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-background">
      <header className="absolute top-4 left-4 right-4 z-[95] flex justify-between items-center pointer-events-none gap-3">
        <div className="flex gap-2 pointer-events-auto items-center flex-1 max-w-2xl min-w-0">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('/')}
            className="sketch-border bg-background shadow-md shrink-0 h-10 w-10 hover:bg-muted"
          >
            <ChevronLeft size={20} />
          </Button>
          <div className="bg-background sketch-border px-3 py-2 shadow-md hidden sm:flex shrink-0">
            <h2 className="font-display text-[11px] text-forest truncate max-w-[120px]">
              {project.name}
            </h2>
          </div>
          <AddressSearch
            onSelect={(coords, name) => setTargetLocation({ coords, name })}
            className="flex-1"
          />
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className={cn(
              "sketch-border bg-background shadow-md lg:hidden h-10 w-10",
              isSidebarOpen && "border-forest text-forest"
            )}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu size={20} />
          </Button>
        </div>
      </header>
      <div className="flex-1 flex relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-[90] flex flex-col pointer-events-none">
          <TooltipProvider>
            <div className="bg-background/90 backdrop-blur-sm sketch-border p-1.5 shadow-2xl flex flex-col gap-1.5 pointer-events-auto">
              {tools.map((tool) => (
                <Tooltip key={tool.id}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={
                        ((activeTool === tool.id && sidebarTab === 'catalog' && tool.id !== 'layers') ||
                        (tool.id === 'layers' && sidebarTab === 'layers' && isSidebarOpen))
                          ? 'default' : 'ghost'
                      }
                      size="icon"
                      onClick={() => handleToolClick(tool.id)}
                      className={cn(
                        "rounded-md transition-all h-11 w-11",
                        ((activeTool === tool.id && sidebarTab === 'catalog' && tool.id !== 'layers') ||
                        (tool.id === 'layers' && sidebarTab === 'layers' && isSidebarOpen))
                          ? "bg-forest text-white scale-110 shadow-lg"
                          : "hover:bg-muted text-muted-foreground hover:text-forest"
                      )}
                    >
                      <tool.icon size={20} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p className="text-[10px] font-bold uppercase tracking-widest">{tool.label}</p>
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
        <AnimatePresence>
          {isSidebarOpen && (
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
                console.log('EditorPage: onCatalogSelect item=', item.name);
                setSelectedCatalogItem(item);
                console.trace();
                setActiveTool('draw');
                if (isMobile) setIsSidebarOpen(false);
              }}
              onClearSelection={() => setSelectedCatalogItem(null)}
              selectedItem={selectedCatalogItem}
            />
          )}
        </AnimatePresence>
      </div>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[95] w-full max-w-lg px-4 pointer-events-none">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="pointer-events-auto flex items-center justify-center gap-3 bg-background/70 backdrop-blur-md p-2.5 rounded-2xl border border-foreground/5 shadow-2xl"
        >
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="sketch-border bg-background hover:bg-muted text-earth gap-2 shadow-lg h-12 hidden sm:flex px-4 transition-all"
          >
            <FileText size={18} />
            <span className="font-display">Rapport</span>
          </Button>
          <Button
            variant="default"
            onClick={handleFinishProject}
            disabled={saveMutation.isPending}
            className="sketch-border bg-earth hover:bg-earth-dark text-white gap-2 shadow-lg px-6 h-12 text-lg font-display transition-all hover:scale-105 active:scale-95"
          >
            <Home size={18} />
            <span>Fermer</span>
          </Button>
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className={cn(
              "sketch-border text-white gap-2 shadow-lg px-8 h-12 text-lg font-display transition-all hover:scale-105 active:scale-95 min-w-[160px]",
              showSaveIndicator ? "bg-sun-dark" : "bg-forest hover:bg-forest-dark"
            )}
          >
            {saveMutation.isPending ? (
              <Loader2 className="animate-spin" size={20} />
            ) : showSaveIndicator ? (
              <CheckCircle2 size={20} className="animate-in zoom-in" />
            ) : (
              <Save size={20} />
            )}
            <span>{saveMutation.isPending ? '...' : showSaveIndicator ? 'Enregistré' : 'Enregistrer'}</span>
          </Button>
        </motion.div>
      </div>
    </div>
  );
}