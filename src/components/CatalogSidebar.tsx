import React, { useState, useRef } from 'react';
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
import { Search, Check, Map as MapIcon, Layers, Upload, FileSpreadsheet, X, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { parseCatalogExcel, generateSampleCatalogExcel } from '@/lib/export-helpers';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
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
  const currentCatalog = projectCatalog && projectCatalog.length > 0 ? projectCatalog : MOCK_CATALOG;
  const filteredItems = currentCatalog.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
                         item.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchesTab = catalogFilter === 'all' || item.category === catalogFilter;
    return matchesSearch && matchesTab;
  });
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
      toast.success("Catalogue Pro ECTI exporté !");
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
      className="absolute right-0 top-0 bottom-0 w-80 h-full bg-background border-l-2 border-foreground/5 z-[70] flex flex-col p-5 gap-5 shadow-2xl lg:relative lg:translate-x-0 overflow-hidden"
    >
      <div className="flex items-center justify-between lg:hidden">
        <h3 className="font-display text-forest text-lg">Studio ECTI</h3>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fermer">
          <X className="h-5 w-5" />
        </Button>
      </div>
      <Tabs value={activeTab} onValueChange={(v) => {
        onTabChange(v as any);
        console.log('CatalogSidebar tab change to', v);
        console.trace();
      }} className="w-full">
        <TabsList className="grid grid-cols-2 bg-muted/30 p-1 sketch-border h-10">
          <TabsTrigger value="catalog" className="data-[state=active]:bg-forest data-[state=active]:text-white font-display text-[11px] uppercase tracking-wider transition-all">
            Catalogue
          </TabsTrigger>
          <TabsTrigger value="layers" className="data-[state=active]:bg-forest data-[state=active]:text-white font-display text-[11px] uppercase tracking-wider transition-all">
            Cartographie
          </TabsTrigger>
        </TabsList>
      </Tabs>
      {activeTab === 'catalog' ? (
        <div className="flex flex-col gap-4 flex-1 overflow-hidden">
          <div className="space-y-3">
            <div className="flex gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="default"
                      className="flex-1 sketch-border h-10 bg-forest hover:bg-forest-dark text-white hover:scale-[1.01] transition-all shadow-md gap-2 text-[10px] font-display uppercase tracking-widest relative overflow-hidden group"
                      onClick={handleDownloadSample}
                    >
                      <Sparkles size={14} className="text-sun opacity-80 group-hover:opacity-100" />
                      <span>Modèle ECTI Pro</span>
                      <motion.div
                        className="absolute inset-0 bg-white/5"
                        animate={{ x: ['-100%', '200%'] }}
                        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Catalogue professionnel ECTI (80+ éléments)</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="sketch-border h-10 w-10 shrink-0 hover:bg-forest hover:text-white transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={14} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Importer catalogue (.xlsx)</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx,.xls" onChange={handleImportExcel} />
            </div>
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-forest transition-colors" size={14} />
              <Input
                placeholder="Chercher une plante, un pavé..."
                className="pl-9 sketch-border bg-muted/20 border-foreground/5 focus-visible:ring-forest text-xs h-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-none -mx-1 flex gap-1 p-1 overflow-x-auto pb-2 no-scrollbar">
            {['all', 'plant', 'hardscape', 'water', 'structure'].map((cat) => (
              <Button
                key={cat}
                variant={catalogFilter === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCatalogFilter(cat as any)}
                className={cn(
                  "text-[9px] uppercase font-bold tracking-tight h-7 px-3 sketch-border transition-all whitespace-nowrap",
                  catalogFilter === cat ? "bg-forest text-white shadow-inner" : "text-muted-foreground hover:border-forest/50"
                )}
              >
                {cat === 'all' ? 'Tous' : cat}
              </Button>
            ))}
          </div>
          <ScrollArea className="flex-1 -mx-2 px-2 h-full">
            <div className="grid grid-cols-1 gap-2 pb-24">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.01, x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectItem?.(item)}
                  className={cn(
                    "group p-3 border-2 transition-all cursor-pointer relative overflow-hidden",
                    selectedItem?.id === item.id ? "sketch-border border-forest bg-forest/5 shadow-inner" : "border-transparent hover:bg-muted/30"
                  )}
                  style={{ borderRadius: '2px 8px 4px 10px' }}
                >
                  <div className="flex gap-3 items-center">
                    <div className="w-10 h-10 flex items-center justify-center text-xl bg-muted/50 rounded-lg sketch-border group-hover:bg-white transition-all">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <h4 className="font-display text-[11px] truncate">{item.name}</h4>
                        {selectedItem?.id === item.id && <Check size={12} className="text-forest animate-in zoom-in" />}
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-[9px] text-muted-foreground font-sans uppercase tracking-tighter">{item.category}</span>
                        <span className="text-[11px] font-bold text-forest">€{item.price}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              {filteredItems.length === 0 && (
                <div className="text-center py-12 px-4 border-2 border-dashed sketch-border opacity-60 bg-muted/5 space-y-4">
                  <FileSpreadsheet className="mx-auto text-muted-foreground/40" size={48} />
                  <div className="space-y-1">
                    <p className="text-sm font-display text-forest">Le terrain ECTI est vide...</p>
                    <p className="text-[10px] text-muted-foreground italic">Essayez une autre recherche ou téléchargez le modèle ECTI Pro.</p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      ) : (
        <div className="flex flex-col gap-6 flex-1 overflow-y-auto pr-1">
          <div className="space-y-3">
            <h4 className="font-display text-xs text-forest flex items-center gap-2 uppercase tracking-widest">
              <MapIcon size={16} /> Fond de carte
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {[
                { id: 'osm', name: 'Plan de Ville', desc: 'Standard Vectoriel' },
                { id: 'ign-ortho', name: 'Vue Satellite', desc: 'IGN Haute Précision' }
              ].map(base => (
                <button
                  key={base.id}
                  onClick={() => {
                    console.log('CatalogSidebar layers: set baseLayer to', base.id);
                    console.trace();
                    onLayerSettingsChange({ ...layerSettings, baseLayer: base.id as any });
                  }}
                  className={cn(
                    "p-3 text-left sketch-border border-2 transition-all group",
                    layerSettings.baseLayer === base.id ? "border-forest bg-forest/5" : "border-transparent hover:bg-muted/30"
                  )}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs group-hover:text-forest transition-colors">{base.name}</span>
                    {layerSettings.baseLayer === base.id && <Check size={12} className="text-forest" />}
                  </div>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest mt-0.5">{base.desc}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3 pt-4 border-t border-foreground/5">
            <h4 className="font-display text-xs text-earth flex items-center gap-2 uppercase tracking-widest">
              <Layers size={16} /> Superpositions
            </h4>
            <div className="sketch-card p-4 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold cursor-pointer" htmlFor="cadastre-toggle">Cadastre (France)</Label>
                <Switch
                  id="cadastre-toggle"
                  checked={layerSettings.showCadastre}
                  onCheckedChange={(v) => {
                    console.log('CatalogSidebar layers: set showCadastre to', v);
                    console.trace();
                    onLayerSettingsChange({ ...layerSettings, showCadastre: v });
                  }}
                />
              </div>
              <AnimatePresence>
                {layerSettings.showCadastre && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="space-y-2 pt-1 overflow-hidden"
                  >
                    <div className="flex justify-between text-[9px] font-bold uppercase text-muted-foreground">
                      <span>Transparence</span>
                      <span>{Math.round(layerSettings.cadastreOpacity * 100)}%</span>
                    </div>
                    <Slider
                      value={[layerSettings.cadastreOpacity * 100]}
                      max={100}
                      step={5}
                      onValueChange={(v) => {
                        console.log('CatalogSidebar layers: set cadastreOpacity to', v[0]/100);
                        console.trace();
                        onLayerSettingsChange({ ...layerSettings, cadastreOpacity: v[0] / 100 });
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}