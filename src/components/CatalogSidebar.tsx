import React, { useState } from 'react';
import { MOCK_CATALOG } from '@shared/mock-data';
import type { CatalogItem, CatalogCategory } from '@shared/types';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Search, Upload, Info, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
interface CatalogSidebarProps {
  onSelectItem?: (item: CatalogItem) => void;
  onClearSelection?: () => void;
  selectedItem?: CatalogItem | null;
}
export function CatalogSidebar({ onSelectItem, onClearSelection, selectedItem }: CatalogSidebarProps) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<CatalogCategory | 'all'>('all');
  const filteredItems = MOCK_CATALOG.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === 'all' || item.category === activeTab;
    return matchesSearch && matchesTab;
  });
  return (
    <div className="w-80 h-full bg-background border-l-2 border-foreground/5 z-20 flex flex-col p-4 gap-4 shadow-xl">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl text-sketch-heading text-forest">Studio Catalog</h3>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-forest">
          <Upload size={18} />
        </Button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
        <Input
          placeholder="Filter elements..."
          className="pl-9 sketch-border bg-muted/30 border-none focus-visible:ring-forest"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <Tabs defaultValue="all" className="w-full" onValueChange={(v) => setActiveTab(v as any)}>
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
                selectedItem?.id === item.id
                  ? "sketch-border border-forest bg-forest/5 scale-[0.98]"
                  : "border-transparent hover:bg-muted/50"
              )}
              style={{ borderRadius: '4px 12px 6px 10px' }}
            >
              <div className="flex gap-3">
                <div className="w-12 h-12 flex items-center justify-center text-2xl bg-muted rounded-lg sketch-border group-hover:rotate-3 transition-transform">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-sm truncate">{item.name}</h4>
                    {selectedItem?.id === item.id && <Check size={14} className="text-forest" />}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-forest">€{item.price}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                      <Info size={12} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredItems.length === 0 && (
            <div className="text-center py-10 opacity-50 italic text-sm">
              No elements found...
            </div>
          )}
        </div>
      </ScrollArea>
      {selectedItem && (
        <div className="p-3 bg-forest/10 border-2 border-forest sketch-border animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-forest uppercase tracking-wider">Active Element</span>
            <button onClick={(e) => { e.stopPropagation(); onClearSelection?.(); }}>
              <X size={14} className="text-forest hover:scale-110 transition-transform" />
            </button>
          </div>
          <p className="text-sm font-medium">{selectedItem.name}</p>
          <p className="text-[10px] text-muted-foreground italic mt-1 leading-tight">
            Now using the Sketch Tool will define this element's area.
          </p>
        </div>
      )}
      {!selectedItem && (
        <div className="pt-4 border-t border-foreground/5 text-center">
          <p className="text-[10px] text-muted-foreground italic leading-tight">
            Select an item then use the Sketch Tool to define its area on the map.
          </p>
        </div>
      )}
    </div>
  );
}