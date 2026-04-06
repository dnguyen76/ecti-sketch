import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import GeoJSON from 'ol/format/GeoJSON';
import { Feature } from 'ol';
import XYZ from 'ol/source/XYZ';
import TileWMS from 'ol/source/TileWMS';
import { getArea } from 'ol/sphere';
import { toLonLat } from 'ol/proj';
import { getCenter } from 'ol/extent';
import type { CatalogCategory } from "@shared/types";
export { getArea, toLonLat };
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
/**
 * Encodes a string to Base64 in a way that is safe for UTF-8 characters (accents).
 */
export function toBase64(str: string): string {
  const utf8Encoded = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => {
    return String.fromCharCode(parseInt(p1, 16));
  });
  return btoa(utf8Encoded);
}
/**
 * Returns the appropriate OpenLayers geometry type for a given catalog category.
 */
export function getGeometryTypeForItem(category: CatalogCategory): 'Point' | 'Polygon' {
  switch (category) {
    case 'plant':
    case 'structure':
      return 'Point';
    case 'hardscape':
    case 'water':
    default:
      return 'Polygon';
  }
}
/**
 * Serializes OpenLayers features to a GeoJSON object with injected metadata for server-side processing.
 * Enhanced for Phase 16: Includes raw projection coordinates (EPSG:3857) for "Plan Coté".
 */
export function serializeFeatures(features: Feature[]): any {
  if (!features || features.length === 0) return { type: 'FeatureCollection', features: [] };
  const processedFeatures = features.map(f => {
    const clone = f.clone();
    const geom = clone.getGeometry();
    const type = geom?.getType();
    let area = 0;
    let centroidLonLat: number[] = [0, 0];
    let projX = 0;
    let projY = 0;
    if (geom) {
      if (type === 'Polygon' || type === 'MultiPolygon') {
        area = getArea(geom);
      }
      const extent = geom.getExtent();
      const center = getCenter(extent);
      // Raw projection coordinates (meters)
      projX = center[0];
      projY = center[1];
      // Geographic coordinates
      centroidLonLat = toLonLat(center);
    }
    clone.setProperties({
      ...clone.getProperties(),
      _ecti_area: area,
      _ecti_centroid: centroidLonLat,
      _ecti_proj_x: projX,
      _ecti_proj_y: projY,
      _ecti_geom_type: type
    });
    return clone;
  });
  const format = new GeoJSON();
  return format.writeFeaturesObject(processedFeatures, {
    dataProjection: 'EPSG:4326',
    featureProjection: 'EPSG:3857',
  });
}
/**
 * Deserializes a GeoJSON object into OpenLayers features.
 */
export function deserializeFeatures(geojson: any): Feature[] {
  if (!geojson || (geojson.type === 'FeatureCollection' && (!geojson.features || geojson.features.length === 0))) return [];
  const format = new GeoJSON();
  try {
    return format.readFeatures(geojson, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    }) as Feature[];
  } catch (err) {
    console.error('Failed to deserialize features:', err);
    return [];
  }
}
/**
 * Geographic Layer Sources for IGN France
 */
export const LAYER_SOURCES = {
  OSM: {
    id: 'osm',
    title: 'Standard Map',
    attribution: '© OpenStreetMap contributors',
  },
  IGN_ORTHO: {
    id: 'ign-ortho',
    title: 'Satellite (IGN)',
    url: 'https://wmts.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
    attribution: '© IGN GéoPortail',
  },
  CADASTRE: {
    id: 'cadastre',
    title: 'Cadastre (Parcels)',
    url: 'https://data.geopf.fr/wms-v/wms',
    params: {
      'LAYERS': 'CADASTRALPARCELS.PARCELS',
      'TILED': true,
      'FORMAT': 'image/png',
      'TRANSPARENT': true,
    },
    attribution: '© Direction Générale des Finances Publiques',
  }
};
export function getLayerSource(layerId: string) {
  if (layerId === 'osm') {
    return new XYZ({
      url: '/proxy/tiles/osm/{z}/{x}/{y}.png',
      attributions: LAYER_SOURCES.OSM.attribution,
    });
  }
  if (layerId === 'ign-ortho') {
    return new XYZ({
      url: '/proxy/tiles/ortho/{z}/{x}/{y}.jpeg',
      attributions: LAYER_SOURCES.IGN_ORTHO.attribution,
      maxZoom: 19,
    });
  }
  if (layerId === 'cadastre') {
    return new TileWMS({
      url: '/proxy/wms/cadastre',
      params: LAYER_SOURCES.CADASTRE.params,
      attributions: LAYER_SOURCES.CADASTRE.attribution,
    });
  }
  return null;
}