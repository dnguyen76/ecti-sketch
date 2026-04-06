import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X, Navigation } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useClickAway } from 'react-use';
import { toast } from 'sonner';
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
  const abortControllerRef = useRef<AbortController | null>(null);
  useClickAway(containerRef, () => setIsOpen(false));
  useEffect(() => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    setIsOpen(false);
    if (query.length < 3) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsLoading(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;
      try {
        const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
          headers: {
            'X-ECTI-Client': 'ECTI-Sketch-App/1.0'
          }
        });
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Service de localisation indisponible: ${response.status} ${errorText}`);
        }
        const data = await response.json();
        if (Array.isArray(data)) {
          setResults(data);
          if (data.length > 0) setIsOpen(true);
        }
      } catch (error: any) {
        if (error.name === 'AbortError') return;
        console.error('ECTI-Sketch Search error:', error?.message || String(error));
      } finally {
        setIsLoading(false);
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [query]);
  const handleSelect = (res: AddressResult) => {
    onSelect([parseFloat(res.lon), parseFloat(res.lat)], res.display_name);
    setQuery(res.display_name);
    setIsOpen(false);
    setResults([]);
  };
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Géolocalisation non supportée par votre navigateur');
      return;
    }
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSelect([pos.coords.longitude, pos.coords.latitude], 'Ma Position Actuelle');
        setQuery('Ma Position Actuelle');
        setIsLoading(false);
      },
      (error) => {
        toast.error(`Accès à la position refusé: ${error.message}`);
        setIsLoading(false);
      }
    );
  };
  return (
    <div ref={containerRef} className={cn("relative w-full pointer-events-auto", className)}>
      <div className="relative group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-forest transition-colors" size={14} />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Chercher une adresse..."
          className="pl-9 pr-20 sketch-border bg-background border-foreground/10 focus-visible:ring-forest h-10 text-xs shadow-sm text-foreground"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {isLoading ? (
            <Loader2 className="animate-spin text-forest" size={14} />
          ) : (
            <>
              {query && (
                <button onClick={() => { setQuery(''); setResults([]); }} className="text-muted-foreground hover:text-foreground p-1">
                  <X size={14} />
                </button>
              )}
              <button
                onClick={handleCurrentLocation}
                className="text-forest hover:bg-forest/5 p-1 rounded-md transition-colors"
                title="Ma position"
              >
                <Navigation size={14} />
              </button>
            </>
          )}
        </div>
      </div>
      <AnimatePresence>
        {isOpen && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="absolute top-full left-0 right-0 mt-2 bg-background sketch-border shadow-xl z-[95] overflow-hidden border-2 border-foreground/5 max-h-[50vh] overflow-y-auto"
          >
            <ul className="py-1">
              {results.map((res) => (
                <li
                  key={res.place_id}
                  onClick={() => handleSelect(res)}
                  className="px-3 py-2.5 hover:bg-forest/5 cursor-pointer flex items-start gap-2.5 transition-colors border-b border-foreground/5 last:border-0"
                >
                  <MapPin className="text-forest mt-0.5 shrink-0" size={14} />
                  <span className="text-[11px] font-medium leading-tight line-clamp-2 text-foreground">{res.display_name}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}