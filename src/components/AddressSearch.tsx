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
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setResults([]);
    setIsOpen(false);

    const timer = setTimeout(async () => {
      if (query.length < 3) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const geocode = async (retryCount = 0, signal: AbortSignal) => {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=fr&limit=5`,
          {
            headers: { 'User-Agent': 'TerraSketch-App/1.0' },
            signal
          }
        );
        if (!response.ok) {
          if (response.status === 429 && retryCount < 2) {
            await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
            return geocode(retryCount + 1, signal);
          }
          const errText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errText.slice(0, 200)}`);
        }
        const data: AddressResult[] = await response.json();
        if (!Array.isArray(data)) throw new Error('Invalid data format');
        return data;
      };

      try {
        const resultsData = await geocode(0, controller.signal);
        setResults(resultsData);
        if (resultsData.length > 0) setIsOpen(true);
      } catch (error) {
        if (error.name === 'AbortError') return;
        console.error('Geocoding error:', {
          message: error instanceof Error ? error.message : String(error),
          name: error.name,
          stack: error instanceof Error ? error.stack : undefined
        });
        toast.error('Location search failed. Please try again shortly.');
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    }, 500);
    return () => {
      clearTimeout(timer);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [query]);
  const handleSelect = (res: AddressResult) => {
    onSelect([parseFloat(res.lon), parseFloat(res.lat)], res.display_name);
    setQuery(res.display_name);
    setIsOpen(false);
  };
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSelect([pos.coords.longitude, pos.coords.latitude], 'Current Location');
        setQuery('My Location');
        setIsLoading(false);
      },
      () => {
        toast.error('Unable to retrieve your location');
        setIsLoading(false);
      }
    );
  };
  return (
    <div ref={containerRef} className={cn("relative w-full pointer-events-auto", className)}>
      <div className="relative group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-forest transition-colors" size={16} />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search location..."
          className="pl-9 pr-20 sketch-border bg-background border-2 border-foreground/10 focus-visible:ring-forest h-10 text-sm"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {isLoading ? (
            <Loader2 className="animate-spin text-forest" size={14} />
          ) : (
            <>
              {query && (
                <button onClick={() => setQuery('')} className="text-muted-foreground hover:text-foreground">
                  <X size={14} />
                </button>
              )}
              <button 
                onClick={handleCurrentLocation} 
                className="text-forest hover:text-forest-dark p-1 rounded-md hover:bg-forest/5 transition-colors"
                title="Use current location"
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
            className="absolute top-full left-0 right-0 mt-1 bg-background sketch-border shadow-2xl z-[100] overflow-hidden border-2 border-foreground/10"
          >
            <ul className="py-1 max-h-[60vh] overflow-y-auto">
              {results.map((res) => (
                <li
                  key={res.place_id}
                  onClick={() => handleSelect(res)}
                  className="px-3 py-2.5 hover:bg-forest/5 cursor-pointer flex items-start gap-2.5 transition-colors group"
                >
                  <MapPin className="text-muted-foreground group-hover:text-forest mt-0.5 shrink-0" size={14} />
                  <span className="text-xs font-medium leading-tight">{res.display_name}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}