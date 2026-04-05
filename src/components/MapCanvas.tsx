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
import { Feature } from 'ol';
import { Point, Polygon } from 'ol/geom';
interface MapCanvasProps {
  activeTool: string;
  onFeaturesChange?: (features: any[]) => void;
  initialData?: any;
}
export function MapCanvas({ activeTool, onFeaturesChange, initialData }: MapCanvasProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Map | null>(null);
  const vectorSource = useRef<VectorSource>(new VectorSource());
  // Handle Tool Changes
  useEffect(() => {
    if (!mapInstance.current) return;
    const map = mapInstance.current;
    // Clear existing interactions except defaults
    map.getInteractions().getArray()
      .filter(i => i instanceof Draw || i instanceof Select || i instanceof Modify || i instanceof Snap)
      .forEach(i => map.removeInteraction(i));
    if (activeTool === 'draw') {
      const draw = new Draw({
        source: vectorSource.current,
        type: 'Polygon',
      });
      map.addInteraction(draw);
      draw.on('drawend', () => {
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
  }, [activeTool, onFeaturesChange]);
  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return;
    const vectorLayer = new VectorLayer({
      source: vectorSource.current,
      style: (feature) => {
        const isPlant = feature.get('category') === 'plant';
        return new Style({
          stroke: new Stroke({
            color: isPlant ? '#2D5A27' : '#8B5A2B',
            width: 3,
            lineDash: [4, 8],
          }),
          fill: new Fill({
            color: isPlant ? 'rgba(45, 90, 39, 0.2)' : 'rgba(139, 90, 43, 0.2)',
          }),
          text: new Text({
            text: feature.get('name') || '',
            font: '14px Fredericka the Great, cursive',
            fill: new Fill({ color: '#2D5A27' }),
            offsetY: -15
          })
        });
      }
    });
    const map = new Map({
      target: mapElement.current,
      layers: [
        new TileLayer({
          source: new OSM({
            attributions: '© TerraSketch | OpenStreetMap',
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
      <div ref={mapElement} className="absolute inset-0 grayscale-[0.2] contrast-[0.9] brightness-[1.05]" />
      <div className="absolute inset-0 pointer-events-none border-[12px] border-background border-double opacity-10" />
    </div>
  );
}