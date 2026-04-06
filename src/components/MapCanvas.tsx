import React, { useEffect, useRef, useCallback } from 'react';
import 'ol/ol.css';
import { Map, View, Feature } from 'ol';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import TileLayer from 'ol/layer/Tile';
import { fromLonLat } from 'ol/proj';
import { defaults as defaultControls } from 'ol/control';
import { Draw, Select, Modify, Snap } from 'ol/interaction';
import { Style, Stroke, Fill, Text, Icon, Circle as CircleStyle } from 'ol/style';
import Point from 'ol/geom/Point';
import { isEmpty } from 'ol/extent';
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
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const isMounted = useRef(true);
  const triggerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleResize = useCallback(() => {
    if (mapInstance.current) mapInstance.current.updateSize();
  }, []);
  const activeCatalogItemRef = useRef<CatalogItem | null>(null);
  useEffect(() => {
    isMounted.current = true;
    return () => { 
      isMounted.current = false;
      if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);
    };
  }, []);
  const triggerChange = useCallback(() => {
    if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);
    // Debounce state updates to prevent collision during rapid geometry modifications
    triggerTimeoutRef.current = setTimeout(() => {
      if (isMounted.current && onFeaturesChange) {
        onFeaturesChange(vectorSource.current.getFeatures());
      }
    }, 50);
  }, [onFeaturesChange]);
  useEffect(() => {
    if (vectorSource.current && initialData) {
      const features = deserializeFeatures(initialData);
      vectorSource.current.clear();
      if (features.length > 0) {
        vectorSource.current.addFeatures(features);
      }
      const extent = vectorSource.current.getExtent();
      if (mapInstance.current) {
        const view = mapInstance.current.getView();
        if (!isEmpty(extent)) {
          view.fit(extent, {
            padding: [120, 120, 120, 120],
            duration: 1000,
            maxZoom: 20
          });
        }
      }
      triggerChange();
    }
  }, [initialData, triggerChange]);
  useEffect(() => {
    if (!mapInstance.current) return;
    if (baseLayerRef.current) {
      const source = getLayerSource(layerSettings.baseLayer);
      if (source) baseLayerRef.current.setSource(source as any);
    }
    if (cadastreLayerRef.current) {
      cadastreLayerRef.current.setVisible(layerSettings.showCadastre);
      cadastreLayerRef.current.setOpacity(layerSettings.cadastreOpacity);
      if (layerSettings.showCadastre && !cadastreLayerRef.current.getSource()) {
        const source = getLayerSource('cadastre');
        if (source) cadastreLayerRef.current.setSource(source as any);
      }
    }
  }, [layerSettings]);
  useEffect(() => {
    if (targetLocation && mapInstance.current) {
      const view = mapInstance.current.getView();
      const coords = fromLonLat(targetLocation.coords);
      view.animate({ center: coords, zoom: 20, duration: 1200 });
      const pin = new Feature({ geometry: new Point(coords), name: targetLocation.name });
      pin.setStyle(new Style({
        image: new Icon({
          src: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"%3E%3Cpath fill="%23ff6b6b" d="M12 2C8.13 2 5 5.13 5 9c0 4.17 4.42 9.92 6.24 12.11l.84.84.84-.84C15.58 14.92 20 10.17 20 9c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/%3E%3Ccircle fill="%23fff" cx="12" cy="9" r="2"/%3E%3C/svg%3E',
          scale: 0.08,
          anchor: [0.5, 1]
        })
      }));
      pinSource.current.clear();
      pinSource.current.addFeature(pin);
      const timeout = setTimeout(() => {
        if (isMounted.current) pinSource.current.clear();
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [targetLocation]);
  useEffect(() => {
    activeCatalogItemRef.current = activeCatalogItem;
  }, [activeCatalogItem]);
  useEffect(() => {
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);
  useEffect(() => {
    if (!mapInstance.current) return;
    const map = mapInstance.current;
    const interactions = map.getInteractions().getArray();
    const toRemove = interactions.filter(i =>
      i instanceof Draw || i instanceof Select || i instanceof Modify || i instanceof Snap
    );
    toRemove.forEach(i => map.removeInteraction(i));
    if (activeTool === 'draw') {
      const type = activeCatalogItemRef.current ? getGeometryTypeForItem(activeCatalogItemRef.current.category) : 'Polygon';
      const draw = new Draw({ source: vectorSource.current, type: type as any });
      const drawEndHandler = (event: any) => {
        if (activeCatalogItemRef.current) {
          event.feature.setProperties({ ...activeCatalogItemRef.current });
        }
        triggerChange();
      };
      const snap = new Snap({ source: vectorSource.current });
      map.addInteraction(draw);
      map.addInteraction(snap);
      draw.on('drawend', drawEndHandler);
      return () => {
        draw.un('drawend', drawEndHandler);
        map.removeInteraction(draw);
        map.removeInteraction(snap);
      };
    } else if (activeTool === 'select') {
      const select = new Select({
        hitTolerance: 5,
        style: (feature) => {
          if (!feature) return null;
          // Fallback selection highlight: bold forest-green with gold accent
          const color = '#2D5A27';
          const selectionStroke = new Stroke({ color: '#D4AC0D', width: 4 });
          const vectorLayer = map.getLayers().getArray().find(l => l instanceof VectorLayer && l.get('name') === 'main-vector') as VectorLayer<any>;
          const baseStyleFunc = vectorLayer?.getStyle();
          if (typeof baseStyleFunc === 'function') {
            const styles = baseStyleFunc(feature, map.getView().getResolution() || 1);
            const styleArray = Array.isArray(styles) ? styles : styles ? [styles] : [];
            return styleArray.map((s: any) => {
              const clone = s.clone();
              const stroke = clone.getStroke();
              if (stroke) {
                stroke.setWidth((stroke.getWidth() || 2) + 2);
                stroke.setColor('#D4AC0D');
              } else {
                clone.setStroke(selectionStroke);
              }
              return clone;
            });
          }
          return new Style({
            stroke: selectionStroke,
            fill: new Fill({ color: 'rgba(212, 172, 13, 0.2)' })
          });
        }
      });
      const modify = new Modify({ features: select.getFeatures() });
      const snap = new Snap({ source: vectorSource.current });
      const modifyEndHandler = () => triggerChange();
      map.addInteraction(select);
      map.addInteraction(modify);
      map.addInteraction(snap);
      modify.on('modifyend', modifyEndHandler);
      return () => {
        modify.un('modifyend', modifyEndHandler);
        map.removeInteraction(select);
        map.removeInteraction(modify);
        map.removeInteraction(snap);
      };
    } else if (activeTool === 'erase') {
      const select = new Select({
        multi: true,
        style: new Style({
          stroke: new Stroke({ color: '#ef4444', width: 4 }),
          fill: new Fill({ color: 'rgba(239, 68, 68, 0.4)' })
        })
      });
      const selectHandler = (e: any) => {
        if (e.selected.length > 0) {
          setTimeout(() => {
            if (isMounted.current) {
              e.selected.forEach((f: any) => vectorSource.current.removeFeature(f));
              select.getFeatures().clear();
              triggerChange();
            }
          }, 150);
        }
      };
      map.addInteraction(select);
      select.on('select', selectHandler);
      return () => {
        select.un('select', selectHandler);
        map.removeInteraction(select);
      };
    }
  }, [activeTool, triggerChange]);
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
        const isPoint = geometry?.getType() === 'Point';
        const textStyle = new Text({
          text: `${icon} ${name}`.trim(),
          font: isPoint ? 'bold 18px Fredericka the Great, cursive' : '14px Fredericka the Great, cursive',
          fill: new Fill({ color }),
          stroke: new Stroke({ color: '#ffffff', width: 4 }),
          offsetY: isPoint ? -25 : -15,
          overflow: true,
          padding: [2, 4, 2, 4]
        });
        if (isPoint) {
          return new Style({
            text: textStyle,
            image: new CircleStyle({
              radius: 8,
              fill: new Fill({ color: color + '99' }),
              stroke: new Stroke({ color: '#ffffff', width: 2 })
            })
          });
        }
        return new Style({
          stroke: new Stroke({ color, width: 3, lineDash: [4, 8, 2, 8] }),
          fill: new Fill({ color: color + '33' }),
          text: textStyle
        });
      }
    });
    vectorLayer.set('name', 'main-vector');
    baseLayerRef.current = new TileLayer({ source: getLayerSource('osm') as any });
    cadastreLayerRef.current = new TileLayer({ visible: false, opacity: 0.5 });
    const map = new Map({
      layers: [
        baseLayerRef.current,
        cadastreLayerRef.current,
        vectorLayer,
        new VectorLayer({ source: pinSource.current })
      ],
      view: new View({ center: fromLonLat([2.3522, 48.8566]), zoom: 18, maxZoom: 22 }),
      controls: defaultControls({ zoom: false, rotate: false }),
    });
    mapInstance.current = map;
    map.setTarget(mapElement.current);
    // Multiple updateSize calls to ensure correct rendering after flex/sidebar layout shifts
    setTimeout(() => map.updateSize(), 50);
    setTimeout(() => map.updateSize(), 500);
    resizeObserverRef.current = new ResizeObserver(() => {
      if (mapInstance.current) mapInstance.current.updateSize();
    });
    resizeObserverRef.current.observe(mapElement.current);
    return () => {
      if (resizeObserverRef.current) resizeObserverRef.current.disconnect();
      if (mapInstance.current) {
        mapInstance.current.setTarget(undefined);
      }
    };
  }, []);
  return (
    <div className="w-full h-full relative">
      <div ref={mapElement} className="absolute inset-0" />
      <div className="absolute inset-0 pointer-events-none border-[16px] border-background border-double opacity-5" />
    </div>
  );
}