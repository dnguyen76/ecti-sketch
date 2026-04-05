import React, { useState } from 'react';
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
import { Search, Upload, Info, Check, X, Map as MapIcon, Layers, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
interface CatalogSidebarProps {
  onSelectItem?: (item: CatalogItem) => void;
  onClearSelection?: () => void;
  selectedItem?: CatalogItem | null;
  activeTab: 'catalog' | 'layers';
  onTabChange: (tab: 'catalog' | 'layers') => void;
  layerSettings: LayerSettings;
  onLayerSettingsChange: (settings: LayerSettings) => void;
}
export function CatalogSidebar({ 
  onSelectItem, 
  onClearSelection, 
  selectedItem, 
  activeTab, 
  onTabChange,
  layerSettings,
  onLayerSettingsChange
}: CatalogSidebarProps) {
  const [search, setSearch] = useState('');
  const [catalogFilter, setCatalogFilter] = useState<CatalogCategory | 'all'>('all');
  const filteredItems = MOCK_CATALOG.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesTab = catalogFilter === 'all' || item.category === catalogFilter;
    return matchesSearch && matchesTab;
  });
  return (
    <div className="w-80 h-full bg-background border-l-2 border-foreground/5 z-20 flex flex-col p-4 gap-4 shadow-xl">
      <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as any)} className="w-full">
        <TabsList className="grid grid-cols-2 bg-muted/50 p-1 sketch-border h-12">
          <TabsTrigger value="catalog" className="data-[state=active]:bg-forest data-[state=active]:text-white font-display text-base">
            Catalog
          </TabsTrigger>
          <TabsTrigger value="layers" className="data-[state=active]:bg-forest data-[state=active]:text-white font-display text-base">
            Layers
          </TabsTrigger>
        </TabsList>
      </Tabs>
      {activeTab === 'catalog' ? (
        <div className="flex flex-col gap-4 flex-1 overflow-hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <Input
              placeholder="Filter elements..."
              className="pl-9 sketch-border bg-muted/30 border-none focus-visible:ring-forest"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Tabs value={catalogFilter} onValueChange={(v) => setCatalogFilter(v as any)}>
            <TabsList className="grid grid-cols-3 bg-muted/50 p-1 sketch-border h-auto overflow-hidden">
              <TabsTrigger value="all" className="text-xs py-1 data-[state=active]:bg-forest data-[state=active]:text-white rounded-sm">All</TabsTrigger>
              <TabsTrigger value="plant" className="text-xs py-1 data-[state=active]:bg-forest data-[state=active]:text-white rounded-sm">Plants</TabsTrigger>
              <TabsTrigger value="hardscape" className="text-xs py-1 data-[state=active]:bg-forest data-[state=active]:text-white rounded-sm">Hard</TabsTrigger>
            </TabsList>
          </Tabs>
          <ScrollArea className="flex-1 -mx-2 px-2">
            <div className="space-y-3 pb-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem?.(item)}
                  className={cn(
                    "group p-3 border-2 transition-all cursor-pointer relative overflow-hidden",
                    selectedItem?.id === item.id ? "sketch-border border-forest bg-forest/5" : "border-transparent hover:bg-muted/50"
                  )}
                  style={{ borderRadius: '4px 12px 6px 10px' }}
                >
                  <div className="flex gap-3">
                    <div className="w-12 h-12 flex items-center justify-center text-2xl bg-muted rounded-lg sketch-border">{item.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium text-sm truncate">{item.name}</h4>
                        {selectedItem?.id === item.id && <Check size={14} className="text-forest" />}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                      <span className="text-xs font-bold text-forest">€{item.price}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      ) : (
        <div className="flex flex-col gap-6 flex-1">
          <div className="space-y-4">
            <h4 className="text-sketch-heading text-lg text-forest flex items-center gap-2">
              <MapIcon size={18} /> Base Maps
            </h4>
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: 'osm', name: 'OpenStreetMap', desc: 'Standard topographic' },
                { id: 'ign-ortho', name: 'IGN Satellite', desc: 'High-res aerial' }
              ].map(base => (
                <button
                  key={base.id}
                  onClick={() => onLayerSettingsChange({ ...layerSettings, baseLayer: base.id as any })}
                  className={cn(
                    "p-3 text-left sketch-border border-2 transition-all",
                    layerSettings.baseLayer === base.id ? "border-forest bg-forest/5" : "border-transparent hover:bg-muted/50"
                  )}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-sm">{base.name}</span>
                    {layerSettings.baseLayer === base.id && <Check size={14} className="text-forest" />}
                  </div>
                  <p className="text-[10px] text-muted-foreground">{base.desc}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-4 pt-4 border-t border-foreground/5">
            <h4 className="text-sketch-heading text-lg text-earth flex items-center gap-2">
              <Layers size={18} /> Overlays
            </h4>
            <div className="sketch-card p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Cadastre (Parcels)</Label>
                  <p className="text-[10px] text-muted-foreground">Property boundaries</p>
                </div>
                <Switch 
                  checked={layerSettings.showCadastre} 
                  onCheckedChange={(v) => onLayerSettingsChange({ ...layerSettings, showCadastre: v })}
                />
              </div>
              {layerSettings.showCadastre && (
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground">
                    <span>Opacity</span>
                    <span>{Math.round(layerSettings.cadastreOpacity * 100)}%</span>
                  </div>
                  <Slider
                    value={[layerSettings.cadastreOpacity * 100]}
                    max={100}
                    step={1}
                    onValueChange={(v) => onLayerSettingsChange({ ...layerSettings, cadastreOpacity: v[0] / 100 })}
                    className="cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {selectedItem && activeTab === 'catalog' && (
        <div className="p-3 bg-forest/10 border-2 border-forest sketch-border animate-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold text-forest uppercase tracking-widest">Active Brush</span>
            <button onClick={(e) => { e.stopPropagation(); onClearSelection?.(); }}>
              <X size={14} className="text-forest" />
            </button>
          </div>
          <p className="text-sm font-medium">{selectedItem.name}</p>
        </div>
      )}
    </div>
  );
}