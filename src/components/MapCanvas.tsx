import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { defaults as defaultControls } from 'ol/control';
export function MapCanvas() {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Map | null>(null);
  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return;
    // Initialize OpenLayers Map
    const map = new Map({
      target: mapElement.current,
      layers: [
        new TileLayer({
          source: new OSM({
            // Using OSM for Phase 1; IGN integration planned for Phase 3
            attributions: '© TerraSketch | OpenStreetMap',
          }),
        }),
      ],
      view: new View({
        center: fromLonLat([2.3522, 48.8566]), // Center on Paris
        zoom: 18,
        maxZoom: 22,
      }),
      controls: defaultControls({
        zoom: false,
        rotate: false,
        attribution: true,
      }),
    });
    mapInstance.current = map;
    const handleResize = () => {
      map.updateSize();
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      map.setTarget(undefined);
      mapInstance.current = null;
    };
  }, []);
  return (
    <div className="w-full h-full relative">
      <div 
        ref={mapElement} 
        className="absolute inset-0 grayscale-[0.2] contrast-[0.9] brightness-[1.05]" 
      />
      <div className="absolute inset-0 pointer-events-none border-[12px] border-background border-double opacity-20" />
    </div>
  );
}