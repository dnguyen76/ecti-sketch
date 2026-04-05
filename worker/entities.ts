import { IndexedEntity } from "./core-utils";
import type { Project } from "@shared/types";
import { MOCK_PROJECTS, MOCK_CATALOG } from "@shared/mock-data";
/**
 * ProjectEntity: Stores ECTI-Sketch landscape design projects including GeoJSON and custom catalogs.
 * Professional Update: Every project is initialized with the full 80+ item French ECTI catalog.
 */
export class ProjectEntity extends IndexedEntity<Project> {
  static readonly entityName = "project";
  static readonly indexName = "projects";
  static readonly initialState: Project = {
    id: "",
    name: "Nouveau Projet ECTI",
    date: new Date().toISOString().split('T')[0],
    thumbnail: "https://images.unsplash.com/photo-1558905619-1725426374c2?q=80&w=400&h=300&auto=format&fit=crop",
    designData: { type: "FeatureCollection", features: [] },
    catalog: MOCK_CATALOG
  };
  // Seed with mock data if the index is empty, ensuring they also have the full professional catalog
  static seedData = MOCK_PROJECTS.map(p => ({
    ...p,
    designData: (p as any).designData || { type: "FeatureCollection", features: [] },
    catalog: MOCK_CATALOG, // Force updated ECTI catalog on seeds
    date: p.date || new Date().toISOString().split('T')[0]
  }));
  async updateDesign(designData: any): Promise<Project> {
    return await this.mutate(s => ({
      ...s,
      designData: designData || { type: "FeatureCollection", features: [] }
    }));
  }
  async updateCatalog(catalog: any[]): Promise<Project> {
    return await this.mutate(s => ({
      ...s,
      // Default to MOCK_CATALOG if empty to prevent accidental ECTI data loss
      catalog: catalog && catalog.length > 0 ? catalog : MOCK_CATALOG
    }));
  }
}