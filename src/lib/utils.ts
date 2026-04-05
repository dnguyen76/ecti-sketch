import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import GeoJSON from 'ol/format/GeoJSON';
import { Feature } from 'ol';
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
/**
 * Serializes OpenLayers features to a GeoJSON object.
 */
export function serializeFeatures(features: Feature[]): any {
  const format = new GeoJSON();
  return format.writeFeaturesObject(features, {
    dataProjection: 'EPSG:4326',
    featureProjection: 'EPSG:3857',
  });
}
/**
 * Deserializes a GeoJSON object into OpenLayers features.
 */
export function deserializeFeatures(geojson: any): Feature[] {
  if (!geojson) return [];
  const format = new GeoJSON();
  return format.readFeatures(geojson, {
    dataProjection: 'EPSG:4326',
    featureProjection: 'EPSG:3857',
  }) as Feature[];
}