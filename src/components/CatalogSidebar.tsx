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
import { Search, Check, Map as MapIcon, Layers, Trash2, ChevronRight, Upload, FileSpreadsheet } from 'lucide-react';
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
  onClearSelection,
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
  const currentCatalog = projectCatalog || MOCK_CATALOG;
  const filteredItems = currentCatalog.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesTab = catalogFilter === 'all' || item.category === catalogFilter;
    return matchesSearch && matchesTab;
  });
  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const items = await parseCatalogExcel(file);
      onCatalogUpdate?.(items);
      toast.success(`Succès! ${items.length} éléments importés dans le catalogue.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Échec de la lecture du fichier Excel');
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
      a.download = `terrasketch-sample-catalog.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Modèle téléchargé ! Prêt pour l'importation.");
    } catch (err) {
      toast.error("Impossible de générer le catalogue d'exemple.");
    }
  };
  if (!isOpen) return null;
  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      className="absolute right-0 top-0 bottom-0 w-80 h-full bg-background border-l-2 border-foreground/5 z-[70] flex flex-col p-6 gap-6 shadow-2xl lg:relative lg:translate-x-0"
    >
      <div className="flex items-center justify-between lg:hidden mb-2">
        <h3 className="font-display text-forest text-lg">Outils & Catalogue</h3>
        <Button variant="ghost" size="icon" onClick={onClose}><ChevronRight /></Button>
      </div>
      <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as any)} className="w-full">
        <TabsList className="grid grid-cols-2 bg-muted/50 p-1 sketch-border h-11">
          <TabsTrigger value="catalog" className="data-[state=active]:bg-forest data-[state=active]:text-white font-display text-sm">
            Catalogue
          </TabsTrigger>
          <TabsTrigger value="layers" className="data-[state=active]:bg-forest data-[state=active]:text-white font-display text-sm">
            Calques
          </TabsTrigger>
        </TabsList>
      </Tabs>
      {activeTab === 'catalog' ? (
        <div className="flex flex-col gap-4 flex-1 overflow-hidden">
          <div className="flex flex-col gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-forest transition-colors" size={14} />
              <Input
                placeholder="Rechercher un élément..."
                className="pl-9 sketch-border bg-muted/30 border-none focus-visible:ring-forest text-sm h-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex-1 sketch-border h-9 bg-forest/5 text-forest border-forest/30 hover:bg-forest hover:text-white transition-all shadow-sm gap-2 text-xs font-display"
                      onClick={handleDownloadSample}
                    >
                      <FileSpreadsheet size={16} />
                      <span>Catalogue Modèle</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Télécharger le modèle Excel (60+ éléments)</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="sketch-border h-9 w-9 shrink-0 hover:bg-forest hover:text-white"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={14} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Importer un catalogue Excel</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".xlsx,.xls"
                onChange={handleImportExcel}
              />
            </div>
          </div>
          <ScrollArea className="flex-none -mx-1">
            <div className="flex gap-1 p-1">
              {['all', 'plant', 'hardscape', 'water', 'structure'].map((cat) => (
                <Button
                  key={cat}
                  variant={catalogFilter === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCatalogFilter(cat as any)}
                  className={cn(
                    "text-[10px] uppercase tracking-wider h-7 px-2 sketch-border",
                    catalogFilter === cat ? "bg-forest text-white" : "text-muted-foreground"
                  )}
                >
                  {cat === 'all' ? 'Tous' : cat}
                </Button>
              ))}
            </div>
          </ScrollArea>
          <ScrollArea className="flex-1 -mx-2 px-2">
            <div className="grid grid-cols-1 gap-2 pb-4">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.02, rotate: 0.5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectItem?.(item)}
                  className={cn(
                    "group p-3 border-2 transition-all cursor-pointer relative overflow-hidden",
                    selectedItem?.id === item.id ? "sketch-border border-forest bg-forest/5" : "border-transparent hover:bg-muted/50"
                  )}
                  style={{ borderRadius: '2px 10px 4px 8px' }}
                >
                  <div className="flex gap-3 items-center">
                    <div className="w-10 h-10 flex items-center justify-center text-xl bg-muted rounded-lg sketch-border group-hover:bg-white transition-colors">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-xs truncate">{item.name}</h4>
                        {selectedItem?.id === item.id && <Check size={12} className="text-forest" />}
                      </div>
                      <div className="flex justify-between items-center mt-0.5">
                        <span className="text-[10px] text-muted-foreground uppercase">{item.category}</span>
                        <span className="text-xs font-bold text-forest">€{item.price}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              {filteredItems.length === 0 && (
                <div className="text-center py-12 px-4 border-2 border-dashed sketch-border opacity-60 bg-muted/10 space-y-4">
                  <FileSpreadsheet className="mx-auto text-muted-foreground" size={32} />
                  <div className="space-y-1">
                    <p className="text-xs font-display text-foreground">Aucun résultat trouvé</p>
                    <p className="text-[10px] text-muted-foreground italic">Essayez de réinitialiser vos filtres ou utilisez notre catalogue d'exemple.</p>
                  </div>
                  <Button 
                    variant="link" 
                    size="sm" 
                    onClick={handleDownloadSample} 
                    className="text-forest h-auto p-0 font-bold underline"
                  >
                    Télécharger le modèle (60+ items)
                  </Button>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      ) : (
        <div className="flex flex-col gap-6 flex-1 overflow-y-auto pr-1">
          <div className="space-y-3">
            <h4 className="text-sketch-heading text-sm text-forest flex items-center gap-2">
              <MapIcon size={16} /> Cartes de base
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {[
                { id: 'osm', name: 'Standard', desc: 'Topographique' },
                { id: 'ign-ortho', name: 'Satellite', desc: 'IGN Haute-Résolution' }
              ].map(base => (
                <button
                  key={base.id}
                  onClick={() => onLayerSettingsChange({ ...layerSettings, baseLayer: base.id as any })}
                  className={cn(
                    "p-2 text-left sketch-border border-2 transition-all",
                    layerSettings.baseLayer === base.id ? "border-forest bg-forest/5" : "border-transparent hover:bg-muted/30"
                  )}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-xs">{base.name}</span>
                    {layerSettings.baseLayer === base.id && <Check size={12} className="text-forest" />}
                  </div>
                  <p className="text-[9px] text-muted-foreground">{base.desc}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3 pt-4 border-t border-foreground/5">
            <h4 className="text-sketch-heading text-sm text-earth flex items-center gap-2">
              <Layers size={16} /> Superpositions
            </h4>
            <div className="sketch-card p-3 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-xs font-medium">Parcelles Cadastrales</Label>
                </div>
                <Switch
                  checked={layerSettings.showCadastre}
                  onCheckedChange={(v) => onLayerSettingsChange({ ...layerSettings, showCadastre: v })}
                />
              </div>
              {layerSettings.showCadastre && (
                <div className="space-y-2 pt-1 animate-in fade-in slide-in-from-top-1">
                  <div className="flex justify-between text-[9px] font-bold uppercase text-muted-foreground">
                    <span>Opacité</span>
                    <span>{Math.round(layerSettings.cadastreOpacity * 100)}%</span>
                  </div>
                  <Slider
                    value={[layerSettings.cadastreOpacity * 100]}
                    max={100}
                    onValueChange={(v) => onLayerSettingsChange({ ...layerSettings, cadastreOpacity: v[0] / 100 })}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <AnimatePresence>
        {selectedItem && activeTab === 'catalog' && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="mt-auto p-3 bg-forest/10 border-2 border-forest sketch-border"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-forest uppercase tracking-widest">Brosse Active</span>
              <button
                onClick={(e) => { e.stopPropagation(); onClearSelection?.(); }}
                className="text-forest hover:bg-forest hover:text-white p-1 rounded-md transition-colors"
              >
                <Trash2 size={12} />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-2xl">{selectedItem.icon}</div>
              <p className="text-sm font-display text-forest truncate">{selectedItem.name}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}