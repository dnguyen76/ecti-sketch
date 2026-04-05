import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapCanvas } from '@/components/MapCanvas';
import { CatalogSidebar } from '@/components/CatalogSidebar';
import { AddressSearch } from '@/components/AddressSearch';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Save, MousePointer2, Pencil, Eraser, Layers, Loader2, Menu, FileText, Home } from 'lucide-react';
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
  const [layerSettings, setLayerSettings] = useState<LayerSettings>({
    baseLayer: 'osm',
    showCadastre: false,
    cadastreOpacity: 0.5,
  });
  useEffect(() => {
    if (isMobile !== undefined) {
      setIsSidebarOpen(prev => {
        const newValue = !isMobile;
        return prev === newValue ? prev : newValue;
      });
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
    },
    onError: () => toast.error('Échec de la sauvegarde automatiques.')
  });
  const handleFeaturesChange = useCallback((newFeatures: any[]) => {
    setFeatures([...newFeatures]);
  }, []);
  const handleSave = async () => {
    if (!id) return;
    try {
      await saveMutation.mutateAsync({ designData: serializeFeatures(features) });
      toast.success('Projet sauvegardé avec succès.');
    } catch (err) {
      // Error handled by mutation
    }
  };
  const handleFinishProject = async () => {
    if (!id) return;
    try {
      await saveMutation.mutateAsync({ designData: serializeFeatures(features) });
      toast.success('Design clôturé et sauvegardé.');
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
    if (!features || features.length === 0) {
      toast.warning('Le canevas est vide.');
      return;
    }
    console.log('Export clicked. Features count:', features?.length ?? 0);
    try {
      const csv = generateProjectCSV(features);
      console.log('CSV generated (first 300 chars):', csv.substring(0, 300));
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `terrasketch-${project?.name || id || 'project'}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => { URL.revokeObjectURL(url); console.log('Object URL revoked'); }, 250);
      toast.success('Rapport de projet exporté.');
    } catch (err) {
      console.error('Export error:', err);
      toast.error('Erreur lors de l\'exportation.');
    }
  };
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Sélection' },
    { id: 'draw', icon: Pencil, label: 'Brosse Design' },
    { id: 'erase', icon: Eraser, label: 'Gomme' },
    { id: 'layers', icon: Layers, label: 'Cartographie' },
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
        <Loader2 className="animate-spin text-forest mx-auto" size={60} />
        <p className="font-display text-2xl text-forest animate-pulse">Chargement de votre studio...</p>
      </div>
    </div>
  );
  if (error || !project) return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-4 p-8 sketch-card border-destructive/20">
        <p className="font-display text-2xl text-destructive">Projet introuvable ou corrompu</p>
        <p className="text-muted-foreground italic">Il semblerait que le terrain soit instable.</p>
        <Button variant="outline" className="sketch-border" onClick={() => navigate('/')}>
          Retour à l'accueil
        </Button>
      </div>
    </div>
  );
  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-background">
      {/* Header Overlay */}
      <header className="absolute top-4 left-4 right-4 z-[90] flex justify-between items-center pointer-events-none gap-3">
        <div className="flex gap-2 pointer-events-auto items-center flex-1 max-w-2xl min-w-0">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('/')}
            className="sketch-border bg-background shadow-md shrink-0 h-10 w-10 hover:bg-muted"
          >
            <ChevronLeft size={20} />
          </Button>
          <div className="bg-background sketch-border px-4 py-2 shadow-md hidden sm:flex shrink-0">
            <h2 className="font-display text-xs text-forest truncate max-w-[150px]">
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
        {/* Left Toolbar */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-[80] flex flex-col pointer-events-none">
          <TooltipProvider>
            <div className="bg-background sketch-border p-1.5 shadow-xl flex flex-col gap-1.5 pointer-events-auto">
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
        {/* Map Viewport */}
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
        {/* Sidebar Panel */}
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
                setSelectedCatalogItem(item);
                setActiveTool('draw');
                if (isMobile) setIsSidebarOpen(false);
              }}
              onClearSelection={() => setSelectedCatalogItem(null)}
              selectedItem={selectedCatalogItem}
            />
          )}
        </AnimatePresence>
      </div>
      {/* Footer Actions */}
      <div className="absolute bottom-6 left-4 right-4 z-[90] flex justify-center items-center pointer-events-none">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="pointer-events-auto flex items-center gap-3 bg-background/50 backdrop-blur-sm p-2 rounded-2xl border border-foreground/5 shadow-2xl"
        >
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="sketch-border bg-background hover:bg-muted text-earth gap-2 shadow-lg h-12 hidden sm:flex px-4"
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
            <div className="flex -space-x-1 items-center">
              <ChevronLeft size={16} />
              <Home size={18} />
            </div>
            <span>Clôturer</span>
          </Button>
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="sketch-border bg-forest hover:bg-forest-dark text-white gap-2 shadow-lg px-8 h-12 text-lg font-display transition-all hover:scale-105 active:scale-95 min-w-[160px]"
          >
            {saveMutation.isPending ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Save size={20} />
            )}
            <span>{saveMutation.isPending ? 'Sauvegarde...' : 'Sauvegarder'}</span>
          </Button>
        </motion.div>
      </div>
    </div>
  );
}