import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import GeoJSON from 'ol/format/GeoJSON';
import { Feature } from 'ol';
import XYZ from 'ol/source/XYZ';
import TileWMS from 'ol/source/TileWMS';
import { getArea } from 'ol/sphere';
import { toLonLat } from 'ol/proj';
import type { CatalogCategory } from "@shared/types";
export { getArea, toLonLat };
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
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
 * Serializes OpenLayers features to a GeoJSON object.
 */
export function serializeFeatures(features: Feature[]): any {
  if (!features || features.length === 0) return { type: 'FeatureCollection', features: [] };
  const format = new GeoJSON();
  console.log('serialize input len:', features?.length || 0);
  return format.writeFeaturesObject(features, {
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
    const features = format.readFeatures(geojson, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    }) as Feature[];
    console.log('deserialize success input/output len:', geojson?.features?.length || 0, features.length);
    return features;
  } catch (err) {
    console.error('Failed to deserialize features:', err);
    return [];
  }
}
/**
 * Geographic Layer Sources for IGN France (Géoplateforme)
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
    url: 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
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
  if (layerId === 'ign-ortho') {
    return new XYZ({
      url: LAYER_SOURCES.IGN_ORTHO.url,
      attributions: LAYER_SOURCES.IGN_ORTHO.attribution,
      maxZoom: 19,
    });
  }
  if (layerId === 'cadastre') {
    return new TileWMS({
      url: LAYER_SOURCES.CADASTRE.url,
      params: LAYER_SOURCES.CADASTRE.params,
      attributions: LAYER_SOURCES.CADASTRE.attribution,
    });
  }
  return null;
}