export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export type CatalogCategory = 'plant' | 'hardscape' | 'water' | 'structure';
export interface CatalogItem {
  id: string;
  name: string;
  category: CatalogCategory;
  price: number;
  description: string;
  icon: string;
  tags: string[];
}
export interface Project {
  id: string;
  name: string;
  date: string;
  thumbnail: string;
  designData?: any; // Serialized GeoJSON
  catalog?: CatalogItem[]; // Project-specific catalog overrides
}
export interface User {
  id: string;
  name: string;
}
export interface ExportResponse {
  base64: string;
  filename: string;
}