import React, { useState, useRef, useMemo } from 'react';
import { MOCK_CATALOG } from '@shared/mock-data';
import type { CatalogItem, CatalogCategory } from '@shared/types';
import type { LayerSettings } from '@/pages/EditorPage';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Search, Check, Map as MapIcon, Layers, Upload, X, Sparkles, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { parseCatalogExcel, generateSampleCatalogExcel } from '@/lib/export-helpers';
import { toast } from 'sonner';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
interface CatalogSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem?: (item: CatalogItem) => void;
  onClearSelection?: () => void;
  selectedItem?: CatalogItem | null;
  activeTab: 'catalog' | 'layers';
  onTabChange: (tab: 'catalog' | 'layers') => void;
  layerSettings: LayerSettings;
  onLayerSettingsChange: (settings: LayerSettings) => void;
  projectCatalog?: CatalogItem[];
  onCatalogUpdate?: (catalog: CatalogItem[]) => void;
}
export function CatalogSidebar({
  isOpen,
  onClose,
  onSelectItem,
  selectedItem,
  activeTab,
  onTabChange,
  layerSettings,
  onLayerSettingsChange,
  projectCatalog,
  onCatalogUpdate
}: CatalogSidebarProps) {
  const [search, setSearch] = useState('');
  const [catalogFilter, setCatalogFilter] = useState<CatalogCategory | 'all'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentCatalog = useMemo(() => {
    return Array.isArray(projectCatalog) && projectCatalog.length > 0 ? projectCatalog : MOCK_CATALOG;
  }, [projectCatalog]);
  const normalizedSearch = useMemo(() => 
    search.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), 
    [search]
  );
  const filteredItems = useMemo(() => {
    return currentCatalog.filter(item => {
      const name = item.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const tags = item.tags.join(' ').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const matchesSearch = name.includes(normalizedSearch) || tags.includes(normalizedSearch);
      const matchesTab = catalogFilter === 'all' || item.category === catalogFilter;
      return matchesSearch && matchesTab;
    });
  }, [currentCatalog, normalizedSearch, catalogFilter]);
  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const items = await parseCatalogExcel(file);
      onCatalogUpdate?.(items);
      toast.success(`${items.length} éléments ECTI importés.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l\'import du catalogue');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };
  const handleDownloadSample = () => {
    try {
      const blob = generateSampleCatalogExcel();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ecti-sketch-catalogue-pro.xlsx`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 500);
      toast.success("Modèle ECTI Pro téléchargé.");
    } catch (err) {
      toast.error("Erreur de génération du catalogue.");
    }
  };
  if (!isOpen) return null;
  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute right-0 top-0 bottom-0 w-80 h-full bg-background border-l-2 border-foreground/5 z-[70] flex flex-col p-5 gap-5 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between lg:hidden">
        <h3 className="font-display text-forest text-lg">Studio ECTI</h3>
        <button onClick={onClose} className="p-1 hover:bg-muted rounded-md transition-colors">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="w-full">
        <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as any)} className="w-full">
          <TabsList className="grid grid-cols-2 bg-muted/30 p-1 h-10 sketch-border border-2">
            <TabsTrigger value="catalog" className="font-display text-[11px] uppercase tracking-wider data-[state=active]:bg-background">Catalogue</TabsTrigger>
            <TabsTrigger value="layers" className="font-display text-[11px] uppercase tracking-wider data-[state=active]:bg-background">Cartographie</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {activeTab === 'catalog' ? (
          <div className="flex flex-col gap-4 h-full">
            <div className="space-y-3 shrink-0">
              <div className="flex gap-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="default"
                        className="flex-1 sketch-border h-10 bg-forest hover:bg-forest-dark text-white text-[10px] font-display uppercase tracking-widest gap-2 transition-all active:scale-95"
                        onClick={handleDownloadSample}
                      >
                        <Sparkles size={14} className="text-sun" />
                        <span>Modèle Pro</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Télécharger le modèle Excel</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="icon" className="sketch-border h-10 w-10 hover:bg-muted border-2" onClick={() => fileInputRef.current?.click()}>
                        <Upload size={14} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Importer votre catalogue</p></TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx,.xls" onChange={handleImportExcel} />
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                <Input
                  placeholder="Chercher..."
                  className="pl-9 sketch-border border-2 bg-muted/20 text-xs h-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar shrink-0">
              {['all', 'plant', 'hardscape', 'water', 'structure'].map((cat) => (
                <Button
                  key={cat}
                  variant={catalogFilter === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCatalogFilter(cat as any)}
                  className={cn(
                    "text-[9px] uppercase font-bold tracking-tight h-7 px-3 sketch-border border-2 transition-all shrink-0",
                    catalogFilter === cat ? "bg-forest text-white border-forest" : "bg-background hover:bg-muted/30"
                  )}
                >
                  {cat === 'all' ? 'Tous' : cat === 'plant' ? 'Plantes' : cat === 'hardscape' ? 'Minéral' : cat === 'water' ? 'Eau' : 'Structures'}
                </Button>
              ))}
            </div>
            <ScrollArea className="flex-1 -mx-1 px-1">
              <div className="grid grid-cols-1 gap-2 pb-20">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectItem?.(item)}
                    className={cn(
                      "p-3 border-2 transition-all cursor-pointer sketch-border",
                      selectedItem?.id === item.id 
                        ? "border-forest bg-forest/5 shadow-sm" 
                        : "border-transparent hover:border-foreground/5 hover:bg-muted/30"
                    )}
                  >
                    <div className="flex gap-3 items-center">
                      <div className="w-10 h-10 flex items-center justify-center text-xl bg-muted/50 rounded-lg">{item.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <h4 className="font-display text-[11px] truncate text-foreground">{item.name}</h4>
                          {selectedItem?.id === item.id && <Check size={12} className="text-forest" />}
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-tighter">{item.category}</span>
                          <span className="text-[11px] font-bold text-forest">€{item.price}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredItems.length === 0 && (
                  <div className="text-center py-12 px-4 border-2 border-dashed sketch-border opacity-60">
                    <HelpCircle className="mx-auto text-muted-foreground/40 mb-2" size={32} />
                    <p className="text-sm font-display text-forest">Aucun résultat</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        ) : (
          <div className="flex flex-col gap-6 h-full overflow-y-auto pr-1">
            <div className="space-y-3">
              <h4 className="font-display text-xs text-forest flex items-center gap-2 uppercase tracking-widest"><MapIcon size={16} /> Fonds de Carte</h4>
              <div className="grid grid-cols-1 gap-2">
                {[{ id: 'osm', name: 'Plan Vectoriel' }, { id: 'ign-ortho', name: 'IGN Satellite' }].map(base => (
                  <button
                    key={base.id}
                    onClick={() => onLayerSettingsChange({ ...layerSettings, baseLayer: base.id as any })}
                    className={cn(
                      "p-3 text-left sketch-border border-2 transition-all bg-background",
                      layerSettings.baseLayer === base.id ? "border-forest bg-forest/5" : "border-foreground/5 hover:bg-muted/30"
                    )}
                  >
                    <span className="font-bold text-xs">{base.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t border-foreground/5">
              <h4 className="font-display text-xs text-earth flex items-center gap-2 uppercase tracking-widest"><Layers size={16} /> Superpositions</h4>
              <div className="sketch-card border-2 p-4 space-y-4 shadow-none bg-muted/5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold" htmlFor="cadastre-toggle">Cadastre</Label>
                  <Switch id="cadastre-toggle" checked={layerSettings.showCadastre} onCheckedChange={(v) => onLayerSettingsChange({ ...layerSettings, showCadastre: v })} />
                </div>
                {layerSettings.showCadastre && (
                  <div className="space-y-2 pt-1">
                    <div className="flex justify-between text-[9px] font-bold uppercase text-muted-foreground">
                      <span>Opacité</span>
                      <span>{Math.round(layerSettings.cadastreOpacity * 100)}%</span>
                    </div>
                    <Slider value={[layerSettings.cadastreOpacity * 100]} max={100} step={5} onValueChange={(v) => onLayerSettingsChange({ ...layerSettings, cadastreOpacity: v[0] / 100 })} />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}