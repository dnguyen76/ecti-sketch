import * as XLSX from 'xlsx';
import { Feature } from 'ol';
import { getArea, getCenter } from './utils';
import type { CatalogItem, CatalogCategory } from '@shared/types';
/**
 * Generates a professional CSV report for the landscape project.
 */
export function generateProjectCSV(features: Feature[]): string {
  const headers = [
    'ID', 'Name', 'Category', 'Price (€)', 'Icon', 'Tags', 
    'Geometry Type', 'Centroid Lon', 'Centroid Lat', 'Area (m2)', 'Properties'
  ];
  const rows = features.map(f => {
    const props = f.getProperties();
    const geom = f.getGeometry();
    const type = geom?.getType() ?? 'Unknown';
    // Geometry calculations
    let area = 0;
    let centroid: number[] = [0, 0];
    if (geom) {
      if (type === 'Polygon' || type === 'MultiPolygon') {
        area = getArea(geom);
      }
      const extent = geom.getExtent();
      centroid = getCenter(extent);
    }
    return [
      props.id || 'N/A',
      props.name || 'Unnamed',
      props.category || 'N/A',
      props.price || 0,
      props.icon || '',
      (props.tags || []).join('; '),
      type,
      centroid[0].toFixed(6),
      centroid[1].toFixed(6),
      area.toFixed(2),
      JSON.stringify(Object.fromEntries(Object.entries(props).filter(([k]) => k !== 'geometry')))
    ];
  });
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');
  return csvContent;
}
/**
 * Parses a multi-sheet Excel file into a CatalogItem array.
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
    rows.forEach((row, index) => {
      if (!row.id || !row.name) {
        console.warn(`Skipping invalid row ${index} in ${sheetName}`);
        return;
      }
      items.push({
        id: String(row.id),
        name: String(row.name),
        category: category,
        price: Number(row.price) || 0,
        description: String(row.description || ''),
        icon: String(row.icon || '📍'),
        tags: row.tags ? String(row.tags).split(',').map(s => s.trim()) : []
      });
    });
  });
  if (items.length === 0) throw new Error('No valid items found in Excel sheets (Plants, Hardscape, Water, Structures)');
  return items;
}
/**
 * Generates a multi-sheet Excel file from a catalog.
 */
export function generateCatalogExcel(catalog: CatalogItem[]): Blob {
  const workbook = XLSX.utils.book_new();
  const groups: Record<string, CatalogItem[]> = {
    'Plants': catalog.filter(i => i.category === 'plant'),
    'Hardscape': catalog.filter(i => i.category === 'hardscape'),
    'Water': catalog.filter(i => i.category === 'water'),
    'Structures': catalog.filter(i => i.category === 'structure')
  };
  Object.entries(groups).forEach(([name, items]) => {
    const data = items.map(i => ({
      id: i.id,
      name: i.name,
      price: i.price,
      description: i.description,
      icon: i.icon,
      tags: i.tags.join(', ')
    }));
    const sheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, sheet, name);
  });
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}