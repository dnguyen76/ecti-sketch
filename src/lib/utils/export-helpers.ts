import * as XLSX from 'xlsx';
import { getCenter } from 'ol/extent';
import { Feature } from 'ol';
import { getArea, toLonLat } from '../utils';
import type { CatalogItem, CatalogCategory } from '@shared/types';
import { MOCK_CATALOG } from '@shared/mock-data';
/**
 * Generates a branded CSV export for ECTI-Sketch projects.
 */
export function generateProjectCSV(features: Feature[]): string {
  const headers = [
    'ECTI_ID', 'Nom_Element', 'Categorie', 'Prix_Unitaire_HT_Eur', 'Icone',
    'Type_Geometrie', 'Longitude', 'Latitude', 'Surface_M2', 'Etiquettes', 'Description'
  ];
  const rows = features.map(f => {
    const props = f.getProperties();
    const geom = f.getGeometry();
    const type = geom?.getType() ?? 'Unknown';
    let area = 0;
    let lonLat: number[] = [0, 0];
    if (geom) {
      // Precise calculation for Polygons (WGS84)
      if (type === 'Polygon' || type === 'MultiPolygon') {
        area = getArea(geom);
      }
      const extentBox = geom.getExtent();
      const centroid = extentBox ? getCenter(extentBox) : [0, 0];
      lonLat = toLonLat(centroid);
    }
    const tags = Array.isArray(props.tags) ? props.tags.join('; ') : String(props.tags || '');
    const description = String(props.description || '').replace(/[\n\r]+/g, ' ');
    return [
      props.id || 'N/A',
      props.name || 'Sans nom',
      props.category || 'N/A',
      props.price || 0,
      props.icon || '',
      type,
      lonLat[0].toFixed(8),
      lonLat[1].toFixed(8),
      area.toFixed(2),
      tags,
      description
    ];
  });
  const csvContent = [
    // Branded header comment
    `# Export genere par ECTI-Sketch - Design Paysager`,
    headers.join(','),
    ...rows.map(row => row.map(cell => {
      const safeVal = String(cell).replace(/"/g, '""');
      return `"${safeVal}"`;
    }).join(','))
  ].join('\n');
  return csvContent;
}
/**
 * Parses an Excel catalog file for ECTI-Sketch.
 */
export async function parseCatalogExcel(file: File): Promise<CatalogItem[]> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const items: CatalogItem[] = [];
  const categoryMap: Record<string, CatalogCategory> = {
    'Plants': 'plant',
    'Hardscape': 'hardscape',
    'Water': 'water',
    'Structures': 'structure'
  };
  workbook.SheetNames.forEach(sheetName => {
    const category = categoryMap[sheetName];
    if (!category) return;
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<any>(sheet);
    rows.forEach((row) => {
      if (!row.id || !row.name) return;
      items.push({
        id: String(row.id),
        name: String(row.name),
        category,
        price: Number(row.price) || 0,
        description: String(row.description || ''),
        icon: String(row.icon || '📍'),
        tags: row.tags ? String(row.tags).split(/[,;]+/).map(s => s.trim()) : []
      });
    });
  });
  if (items.length === 0) throw new Error('Aucun élément ECTI valide trouvé dans le fichier.');
  return items;
}
/**
 * Generates the sample ECTI-Sketch professional catalog template.
 */
export function generateSampleCatalogExcel(): Blob {
  const workbook = XLSX.utils.book_new();
  const sheets: Record<string, any[]> = {
    'Plants': [],
    'Hardscape': [],
    'Water': [],
    'Structures': []
  };
  MOCK_CATALOG.forEach(item => {
    const row = {
      id: item.id,
      name: item.name,
      price: item.price,
      icon: item.icon,
      description: item.description,
      tags: item.tags.join(', ')
    };
    if (item.category === 'plant') sheets['Plants'].push(row);
    if (item.category === 'hardscape') sheets['Hardscape'].push(row);
    if (item.category === 'water') sheets['Water'].push(row);
    if (item.category === 'structure') sheets['Structures'].push(row);
  });
  Object.entries(sheets).forEach(([name, data]) => {
    const sheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, sheet, name);
  });
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}