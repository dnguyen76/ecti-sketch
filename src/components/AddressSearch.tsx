import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useClickAway } from 'react-use';
interface AddressResult {
  display_name: string;
  lat: string;
  lon: string;
  place_id: number;
}
interface AddressSearchProps {
  onSelect: (coords: [number, number], name: string) => void;
  className?: string;
}
export function AddressSearch({ onSelect, className }: AddressSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AddressResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useClickAway(containerRef, () => setIsOpen(false));
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length < 3) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            query
          )}&countrycodes=fr&limit=5`
        );
        const data = await response.json();
        setResults(data);
        setIsOpen(true);
      } catch (error) {
        console.error('Geocoding error:', error);
      } finally {
        setIsLoading(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);
  const handleSelect = (res: AddressResult) => {
    onSelect([parseFloat(res.lon), parseFloat(res.lat)], res.display_name);
    setQuery(res.display_name);
    setIsOpen(false);
  };
  return (
    <div ref={containerRef} className={cn("relative w-full max-w-sm pointer-events-auto", className)}>
      <div className="relative group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-forest transition-colors" size={18} />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search French address..."
          className="pl-10 pr-10 sketch-border bg-background border-2 border-foreground/10 focus-visible:ring-forest h-11"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {isLoading && <Loader2 className="animate-spin text-forest" size={16} />}
          {query && !isLoading && (
            <button onClick={() => setQuery('')} className="text-muted-foreground hover:text-foreground">
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      <AnimatePresence>
        {isOpen && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-background sketch-border shadow-xl z-50 overflow-hidden border-2 border-foreground/10"
          >
            <ul className="py-2">
              {results.map((res) => (
                <li
                  key={res.place_id}
                  onClick={() => handleSelect(res)}
                  className="px-4 py-3 hover:bg-forest/5 cursor-pointer flex items-start gap-3 transition-colors group"
                >
                  <MapPin className="text-muted-foreground group-hover:text-forest mt-1 shrink-0" size={16} />
                  <span className="text-sm font-medium leading-tight">{res.display_name}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}