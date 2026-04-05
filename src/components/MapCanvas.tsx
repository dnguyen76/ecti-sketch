import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import { Map, View, Feature } from 'ol';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { defaults as defaultControls } from 'ol/control';
import { Draw, Select, Modify, Snap } from 'ol/interaction';
import { Style, Stroke, Fill, Text, Icon } from 'ol/style';
import Point from 'ol/geom/Point';
import type { CatalogItem } from '@shared/types';
import type { LayerSettings } from '@/pages/EditorPage';
import { deserializeFeatures, getLayerSource, getGeometryTypeForItem } from '@/lib/utils';
interface MapCanvasProps {
  activeTool: string;
  onFeaturesChange?: (features: any[]) => void;
  initialData?: any;
  activeCatalogItem?: CatalogItem | null;
  targetLocation?: { coords: [number, number], name: string } | null;
  layerSettings: LayerSettings;
}
export function MapCanvas({ activeTool, onFeaturesChange, initialData, activeCatalogItem, targetLocation, layerSettings }: MapCanvasProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Map | null>(null);
  const vectorSource = useRef<VectorSource>(new VectorSource());
  const pinSource = useRef<VectorSource>(new VectorSource());
  const baseLayerRef = useRef<TileLayer<any> | null>(null);
  const cadastreLayerRef = useRef<TileLayer<any> | null>(null);
  useEffect(() => {
    if (initialData && vectorSource.current) {
      const features = deserializeFeatures(initialData);
      vectorSource.current.clear();
      vectorSource.current.addFeatures(features);
    }
  }, [initialData]);
  useEffect(() => {
    if (!mapInstance.current) return;
    const map = mapInstance.current;
    if (baseLayerRef.current) {
      const source = layerSettings.baseLayer === 'ign-ortho'
        ? getLayerSource('ign-ortho')
        : new OSM();
      baseLayerRef.current.setSource(source as any);
    }
    if (cadastreLayerRef.current) {
      cadastreLayerRef.current.setVisible(layerSettings.showCadastre);
      cadastreLayerRef.current.setOpacity(layerSettings.cadastreOpacity);
    }
  }, [layerSettings]);
  useEffect(() => {
    if (targetLocation && mapInstance.current) {
      const view = mapInstance.current.getView();
      const coords = fromLonLat(targetLocation.coords);
      view.animate({ center: coords, zoom: 20, duration: 1500 });
      const pin = new Feature({ geometry: new Point(coords), name: targetLocation.name });
      pin.setStyle(new Style({
        image: new Icon({
          src: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
          scale: 0.05,
          anchor: [0.5, 1]
        })
      }));
      pinSource.current.clear();
      pinSource.current.addFeature(pin);
      const timeout = setTimeout(() => pinSource.current.clear(), 5000);
      return () => clearTimeout(timeout);
    }
  }, [targetLocation]);
  useEffect(() => {
    if (!mapInstance.current) return;
    const map = mapInstance.current;
    map.getInteractions().getArray()
      .filter(i => i instanceof Draw || i instanceof Select || i instanceof Modify || i instanceof Snap)
      .forEach(i => map.removeInteraction(i));
    if (activeTool === 'draw') {
      const type = activeCatalogItem ? getGeometryTypeForItem(activeCatalogItem.category) : 'Polygon';
      const draw = new Draw({ source: vectorSource.current, type: type as any });
      map.addInteraction(draw);
      draw.on('drawend', (event) => {
        if (activeCatalogItem) {
          event.feature.setProperties({
            id: activeCatalogItem.id,
            name: activeCatalogItem.name,
            category: activeCatalogItem.category,
            icon: activeCatalogItem.icon,
            price: activeCatalogItem.price
          });
        }
        setTimeout(() => onFeaturesChange?.(vectorSource.current.getFeatures()), 100);
      });
      const snap = new Snap({ source: vectorSource.current });
      map.addInteraction(snap);
    } else if (activeTool === 'select') {
      const select = new Select();
      const modify = new Modify({ features: select.getFeatures() });
      const snap = new Snap({ source: vectorSource.current });
      map.addInteraction(select);
      map.addInteraction(modify);
      map.addInteraction(snap);
      modify.on('modifyend', () => onFeaturesChange?.(vectorSource.current.getFeatures()));
    } else if (activeTool === 'erase') {
      const select = new Select({ multi: true });
      map.addInteraction(select);
      select.on('select', (e) => {
        e.selected.forEach(f => {
          vectorSource.current.removeFeature(f);
        });
        select.getFeatures().clear();
        onFeaturesChange?.(vectorSource.current.getFeatures());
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
        const geometry = feature.getGeometry();
        let color = '#8B5A2B';
        if (cat === 'plant') color = '#2D5A27';
        if (cat === 'water') color = '#3498DB';
        if (cat === 'structure') color = '#5D3A1A';
        const textStyle = new Text({
          text: `${icon} ${name}`.trim(),
          font: '14px Fredericka the Great, cursive',
          fill: new Fill({ color }),
          stroke: new Stroke({ color: '#fff', width: 3 }),
          offsetY: geometry?.getType() === 'Point' ? -30 : -15,
          overflow: true
        });
        if (geometry?.getType() === 'Point') {
          return new Style({
            text: textStyle,
            image: new Text({
              text: icon,
              font: '32px serif',
              offsetY: -10
            })
          });
        }
        return new Style({
          stroke: new Stroke({ 
            color, 
            width: 3, 
            lineDash: [4, 8, 2, 8] 
          }),
          fill: new Fill({ color: color + '33' }),
          text: textStyle
        });
      }
    });
    baseLayerRef.current = new TileLayer({ source: new OSM() });
    cadastreLayerRef.current = new TileLayer({
      source: getLayerSource('cadastre') as any,
      visible: false,
      opacity: 0.5
    });
    const map = new Map({
      target: mapElement.current,
      layers: [baseLayerRef.current, cadastreLayerRef.current, vectorLayer, new VectorLayer({ source: pinSource.current })],
      view: new View({ center: fromLonLat([2.3522, 48.8566]), zoom: 19, maxZoom: 22 }),
      controls: defaultControls({ zoom: false, rotate: false }),
    });
    mapInstance.current = map;
    return () => map.setTarget(undefined);
  }, []);
  return (
    <div className="w-full h-full relative">
      <div ref={mapElement} className="absolute inset-0 grayscale-[0.1] contrast-[0.9] brightness-[1.05]" />
      <div className="absolute inset-0 pointer-events-none border-[12px] border-background border-double opacity-10" />
    </div>
  );
}