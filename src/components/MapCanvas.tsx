import React, { useEffect, useRef, useCallback } from 'react';
import 'ol/ol.css';
import { Map, View, Feature } from 'ol';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { defaults as defaultControls } from 'ol/control';
import { Draw, Select, Modify, Snap } from 'ol/interaction';
import { Style, Stroke, Fill, Text, Icon, Circle as CircleStyle } from 'ol/style';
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
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const initialLoaded = useRef(false);
  const isMounted = useRef(true);
  const activeCatalogItemRef = useRef<CatalogItem | null>(null);
  const logViewChangeRef = useRef<((evt: any) => void) | null>(null);
  const logSizeChangeRef = useRef<((evt: any) => void) | null>(null);
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);
  const triggerChange = useCallback(() => {
    if (isMounted.current && onFeaturesChange) {
      onFeaturesChange(vectorSource.current.getFeatures());
    }
  }, [onFeaturesChange]);
  useEffect(() => {
    if (vectorSource.current && !initialLoaded.current) {
      const features = deserializeFeatures(initialData);
      console.log('MapCanvas post-load deserialized features:', features.length);
      vectorSource.current.clear();
      if (features.length > 0) {
        vectorSource.current.addFeatures(features);
        const extent = vectorSource.current.getExtent();
        console.log('MapCanvas initialData fit triggered: extent', JSON.stringify(extent), 'current center', JSON.stringify(mapInstance.current?.getView().getCenter() || null), 'zoom', mapInstance.current?.getView().getZoom());
        console.trace();
        console.log('MapCanvas: fitting to initial features extent', extent);
        if (mapInstance.current) {
          mapInstance.current.getView().fit(extent, {
            padding: [100, 100, 100, 100],
            duration: 1000,
            maxZoom: 20
          });
        }
        triggerChange();
      }
      initialLoaded.current = true;
    }
  }, [initialData, triggerChange]);
  useEffect(() => {
    console.log('MapCanvas layerSettings useEffect triggered by deps change:', JSON.stringify(layerSettings));
    console.trace();
    if (!mapInstance.current) return;
    console.log('MapCanvas: updating layer settings', layerSettings.baseLayer, 'cadastre:', layerSettings.showCadastre, 'opacity:', layerSettings.cadastreOpacity);
    
    const view = mapInstance.current!.getView();
    const center = view.getCenter();
    const zoom = view.getZoom();
    
    if (baseLayerRef.current) {
      const source = layerSettings.baseLayer === 'ign-ortho'
        ? getLayerSource('ign-ortho')
        : new OSM();
      baseLayerRef.current.setSource(source as any);
    }
    if (cadastreLayerRef.current) {
      cadastreLayerRef.current.setVisible(layerSettings.showCadastre);
      cadastreLayerRef.current.setOpacity(layerSettings.cadastreOpacity);
      if (layerSettings.showCadastre && !cadastreLayerRef.current.getSource()) {
        cadastreLayerRef.current.setSource(getLayerSource('cadastre') as any);
      }
    }

    console.log('MapCanvas layerSettings restoring view: center to', JSON.stringify(center), 'zoom to', zoom, 'was center', JSON.stringify(view.getCenter()), 'zoom', view.getZoom());
    console.trace();
    if (center) view.setCenter(center);
    view.setZoom(zoom || 18);
    console.log('MapCanvas layerSettings restored view: now center', JSON.stringify(view.getCenter()), 'zoom', view.getZoom());
  }, [layerSettings]);
  useEffect(() => {
    if (targetLocation && mapInstance.current) {
      const view = mapInstance.current.getView();
      const coords = fromLonLat(targetLocation.coords);
      console.log('MapCanvas targetLocation useEffect: animating to', targetLocation.name || 'null', 'coords', JSON.stringify(coords), 'current center', JSON.stringify(view.getCenter()), 'zoom', view.getZoom());
      console.trace();
      console.log('MapCanvas: animating view to targetLocation', targetLocation ? targetLocation.name : 'null');
      view.animate({ center: coords, zoom: 20, duration: 1200 });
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
    console.log('MapCanvas interactions useEffect triggered: activeTool=', activeTool);
    console.trace();
    if (!mapInstance.current) return;
    console.log('MapCanvas: changing interactions for activeTool:', activeTool);
    const map = mapInstance.current;
    const interactions = map.getInteractions().getArray();
    const toRemove = interactions.filter(i =>
      i instanceof Draw || i instanceof Select || i instanceof Modify || i instanceof Snap
    );
    toRemove.forEach(i => map.removeInteraction(i));
    const snap = new Snap({ source: vectorSource.current });
    if (activeTool === 'draw') {
      const type = activeCatalogItemRef.current ? getGeometryTypeForItem(activeCatalogItemRef.current.category) : 'Polygon';
      const draw = new Draw({ source: vectorSource.current, type: type as any });
      const drawEndHandler = (event: any) => {
        if (activeCatalogItemRef.current) {
          event.feature.setProperties({
            id: activeCatalogItemRef.current!.id,
            name: activeCatalogItemRef.current!.name,
            category: activeCatalogItemRef.current!.category,
            icon: activeCatalogItemRef.current!.icon,
            price: activeCatalogItemRef.current!.price,
            tags: activeCatalogItemRef.current!.tags,
            description: activeCatalogItemRef.current!.description
          });
        }
        console.log('MapCanvas post-draw triggerChange features:', vectorSource.current.getFeatures().length);
        triggerChange();
      };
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
        style: (feature) => {
          const vectorLayer = map.getLayers().getArray().find(l => l instanceof VectorLayer && l.get('name') === 'main-vector') as VectorLayer<any>;
          const baseStyle = vectorLayer?.getStyle();
          const styles = (typeof baseStyle === 'function' ? baseStyle(feature, 1) : baseStyle) as any;
          const styleArray = Array.isArray(styles) ? styles : [styles];
          return styleArray.map((s: any) => {
            const clone = s.clone();
            const stroke = clone.getStroke();
            if (stroke) {
              stroke.setWidth(stroke.getWidth() + 2);
              stroke.setColor('#F4D03F');
            }
            return clone;
          });
        }
      });
      const modify = new Modify({ features: select.getFeatures() });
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
      const select = new Select({ multi: true });
      const selectHandler = (e: any) => {
        if (e.selected.length > 0) {
          e.selected.forEach((f: any) => vectorSource.current.removeFeature(f));
          select.getFeatures().clear();
          triggerChange();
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
    baseLayerRef.current = new TileLayer({ source: new OSM() });
    cadastreLayerRef.current = new TileLayer({ visible: false, opacity: 0.5 });
    const map = new Map({
      target: mapElement.current,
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
    
    const logViewChange = (evt: any) => {
      const view = map.getView();
      if (evt.target === view) {
        console.log('MapCanvas VIEW CHANGE', evt.type, {
          center: JSON.stringify(view.getCenter()),
          resolution: view.getResolution(),
          zoom: view.getZoom()
        });
        console.trace();
      }
    };
    const logSizeChange = (evt: any) => {
      console.log('MapCanvas MAP SIZE CHANGE:', JSON.stringify(map.getSize()));
      console.trace();
    };
    const view = map.getView();
    view.on('change:center', logViewChange);
    view.on('change:resolution', logViewChange);
    map.on('change:size', logSizeChange);
    
    console.log('MapCanvas initial updateSize called');
    console.trace();
    map.updateSize();
    resizeObserverRef.current = new ResizeObserver(() => {
      console.log('MapCanvas resizeObserver updateSize triggered');
      console.trace();
      if (mapInstance.current) mapInstance.current.updateSize();
    });
    resizeObserverRef.current.observe(mapElement.current);
    logViewChangeRef.current = logViewChange;
    logSizeChangeRef.current = logSizeChange;

    return () => {
      if (resizeObserverRef.current) resizeObserverRef.current.disconnect();
      if (mapInstance.current && logViewChangeRef.current) {
        const view = mapInstance.current.getView();
        view.un('change:center', logViewChangeRef.current);
        view.un('change:resolution', logViewChangeRef.current);
        if (logSizeChangeRef.current) {
          mapInstance.current.un('change:size', logSizeChangeRef.current);
        }
        mapInstance.current.setTarget(undefined);
      }
    };
  }, []);
  return (
    <div className="w-full h-full relative">
      <div ref={mapElement} className="absolute inset-0 grayscale-[0.05] contrast-[0.95] brightness-[1.02]" />
      <div className="absolute inset-0 pointer-events-none border-[16px] border-background border-double opacity-5" />
    </div>
  );
}