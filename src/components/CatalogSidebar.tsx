import React, { useState } from 'react';
import { MOCK_CATALOG, CatalogCategory } from '@shared/mock-data';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Search, Upload, Filter, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
export function CatalogSidebar() {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<CatalogCategory | 'all'>('all');
  const filteredItems = MOCK_CATALOG.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === 'all' || item.category === activeTab;
    return matchesSearch && matchesTab;
  });
  return (
    <div className="w-80 h-full bg-background border-l-2 border-foreground/5 z-20 flex flex-col p-4 gap-4 shadow-2xl">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl text-sketch-heading text-forest">Catalog</h3>
        <Button variant="ghost" size="icon" className="text-muted-foreground">
          <Upload size={18} />
        </Button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
        <Input 
          placeholder="Search plants..." 
          className="pl-9 sketch-border bg-muted/50 border-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <Tabs defaultValue="all" className="w-full" onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="grid grid-cols-3 bg-muted/50 p-1 sketch-border h-auto">
          <TabsTrigger value="all" className="text-xs py-1">All</TabsTrigger>
          <TabsTrigger value="plant" className="text-xs py-1">Plants</TabsTrigger>
          <TabsTrigger value="hardscape" className="text-xs py-1">Hard</TabsTrigger>
        </TabsList>
      </Tabs>
      <ScrollArea className="flex-1 -mx-2 px-2">
        <div className="space-y-3 pb-4">
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              className="group p-3 sketch-border bg-card hover:bg-muted/50 transition-colors cursor-grab active:cursor-grabbing relative overflow-hidden"
            >
              <div className="flex gap-3">
                <div className="w-12 h-12 flex items-center justify-center text-2xl bg-muted rounded-lg sketch-border group-hover:rotate-3 transition-transform">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{item.name}</h4>
                  <p className="text-2xs text-muted-foreground truncate">{item.description}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-forest">€{item.price}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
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
      <div className="pt-4 border-t border-foreground/5 text-center">
        <p className="text-2xs text-muted-foreground italic">
          Tip: Drag elements onto the map to place them in your design.
        </p>
      </div>
    </div>
  );
}