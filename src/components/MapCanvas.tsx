import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { defaults as defaultControls } from 'ol/control';
import { Draw, Select, Modify, Snap } from 'ol/interaction';
import { Style, Stroke, Fill, Text } from 'ol/style';
import type { CatalogItem } from '@shared/types';
import { deserializeFeatures } from '@/lib/utils';
interface MapCanvasProps {
  activeTool: string;
  onFeaturesChange?: (features: any[]) => void;
  initialData?: any;
  activeCatalogItem?: CatalogItem | null;
}
export function MapCanvas({ activeTool, onFeaturesChange, initialData, activeCatalogItem }: MapCanvasProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Map | null>(null);
  const vectorSource = useRef<VectorSource>(new VectorSource());
  // Handle Initial Data
  useEffect(() => {
    if (initialData) {
      const features = deserializeFeatures(initialData);
      vectorSource.current.clear();
      vectorSource.current.addFeatures(features);
    }
  }, [initialData]);
  // Handle Tool Changes
  useEffect(() => {
    if (!mapInstance.current) return;
    const map = mapInstance.current;
    // Clear existing interactions
    map.getInteractions().getArray()
      .filter(i => i instanceof Draw || i instanceof Select || i instanceof Modify || i instanceof Snap)
      .forEach(i => map.removeInteraction(i));
    if (activeTool === 'draw') {
      const draw = new Draw({
        source: vectorSource.current,
        type: 'Polygon',
      });
      map.addInteraction(draw);
      draw.on('drawend', (event) => {
        const feature = event.feature;
        if (activeCatalogItem) {
          feature.setProperties({
            id: activeCatalogItem.id,
            name: activeCatalogItem.name,
            category: activeCatalogItem.category,
            icon: activeCatalogItem.icon,
            price: activeCatalogItem.price
          });
        }
        // Minor delay to ensure geometry is finalized
        setTimeout(() => {
          if (onFeaturesChange) onFeaturesChange(vectorSource.current.getFeatures());
        }, 100);
      });
    } else if (activeTool === 'select') {
      const select = new Select();
      const modify = new Modify({ features: select.getFeatures() });
      const snap = new Snap({ source: vectorSource.current });
      map.addInteraction(select);
      map.addInteraction(modify);
      map.addInteraction(snap);
      modify.on('modifyend', () => {
        if (onFeaturesChange) onFeaturesChange(vectorSource.current.getFeatures());
      });
    } else if (activeTool === 'erase') {
      const select = new Select();
      map.addInteraction(select);
      select.on('select', (e) => {
        e.selected.forEach(feature => {
          vectorSource.current.removeFeature(feature);
        });
        select.getFeatures().clear();
        if (onFeaturesChange) onFeaturesChange(vectorSource.current.getFeatures());
      });
    }
  }, [activeTool, onFeaturesChange, activeCatalogItem]);
  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return;
    const vectorLayer = new VectorLayer({
      source: vectorSource.current,
      style: (feature) => {
        const cat = feature.get('category');
        const icon = feature.get('icon') || '';
        const name = feature.get('name') || '';
        let color = '#8B5A2B'; // Default earth
        if (cat === 'plant') color = '#2D5A27';
        if (cat === 'water') color = '#3498DB';
        if (cat === 'structure') color = '#5D3A1A';
        return new Style({
          stroke: new Stroke({
            color: color,
            width: 3,
            lineDash: [6, 6],
          }),
          fill: new Fill({
            color: color + '33', // 20% opacity
          }),
          text: new Text({
            text: `${icon} ${name}`.trim(),
            font: '14px Fredericka the Great, cursive',
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#fff', width: 2 }),
            offsetY: -15,
            overflow: true
          })
        });
      }
    });
    const map = new Map({
      target: mapElement.current,
      layers: [
        new TileLayer({
          source: new OSM({
            attributions: '© TerraSketch',
          }),
        }),
        vectorLayer
      ],
      view: new View({
        center: fromLonLat([2.3522, 48.8566]),
        zoom: 19,
        maxZoom: 22,
      }),
      controls: defaultControls({ zoom: false, rotate: false }),
    });
    mapInstance.current = map;
    return () => {
      map.setTarget(undefined);
      mapInstance.current = null;
    };
  }, []);
  return (
    <div className="w-full h-full relative">
      <div ref={mapElement} className="absolute inset-0 grayscale-[0.3] contrast-[0.8] brightness-[1.1] sepia-[0.1]" />
      {/* Decorative frame overlay */}
      <div className="absolute inset-0 pointer-events-none border-[12px] border-background border-double opacity-10" />
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(0,0,0,0.05)]" />
    </div>
  );
}