import { IndexedEntity } from "./core-utils";
import type { Project } from "@shared/types";
import { MOCK_PROJECTS, MOCK_CATALOG } from "@shared/mock-data";
/**
 * ProjectEntity: Stores landscape design projects including their GeoJSON data and custom catalogs.
 */
export class ProjectEntity extends IndexedEntity<Project> {
  static readonly entityName = "project";
  static readonly indexName = "projects";
  static readonly initialState: Project = {
    id: "",
    name: "New Design",
    date: new Date().toISOString().split('T')[0],
    thumbnail: "https://images.unsplash.com/photo-1558905619-1725426374c2?q=80&w=400&h=300&auto=format&fit=crop",
    designData: { type: "FeatureCollection", features: [] },
    catalog: MOCK_CATALOG
  };
  // Seed with mock data if the index is empty
  static seedData = MOCK_PROJECTS.map(p => ({
    ...p,
    designData: { type: "FeatureCollection", features: [] },
    catalog: MOCK_CATALOG
  }));
  async updateDesign(designData: any): Promise<Project> {
    return await this.mutate(s => ({ ...s, designData }));
  }
  async updateCatalog(catalog: any[]): Promise<Project> {
    return await this.mutate(s => ({ ...s, catalog }));
  }
}