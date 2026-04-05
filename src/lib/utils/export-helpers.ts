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
        console.warn(`Skipping invalid row ${index} in ${sheetName}: Missing ID or Name`);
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
  if (items.length === 0) {
    throw new Error('No valid items found. Ensure your Excel has sheets named: Plants, Hardscape, Water, or Structures with "id" and "name" columns.');
  }
  return items;
}
/**
 * Generates a sample catalog with 50+ realistic French landscape items.
 */
export function generateSampleCatalogExcel(): Blob {
  const sampleData: Record<string, any[]> = {
    'Plants': [
      { id: 'p1', name: 'Chêne pédonculé', price: 150, icon: '🌳', description: 'Arbre majestueux à grand développement.', tags: 'Arbre, Feuillu' },
      { id: 'p2', name: 'Érable du Japon', price: 85, icon: '🍁', description: 'Feuillage rouge flamboyant en automne.', tags: 'Petit Arbre, Ornemental' },
      { id: 'p3', name: 'Lavande officinale', price: 12, icon: '🌿', description: 'Parfumée et mellifère.', tags: 'Arbuste, Méditerranéen' },
      { id: 'p4', name: 'Buis boule', price: 45, icon: '🟢', description: 'Idéal pour l\'art topiaire.', tags: 'Persistant, Taille' },
      { id: 'p5', name: 'Graminée Stipa', price: 15, icon: '🌾', description: 'Cheveux d\'ange mouvants au vent.', tags: 'Graminée, Moderne' },
      { id: 'p6', name: 'Hêtre pourpre', price: 120, icon: '🌳', description: 'Grand arbre au feuillage sombre.', tags: 'Arbre, Haie' },
      { id: 'p7', name: 'Olivier centenaire', price: 450, icon: '🫒', description: 'Pièce maîtresse du jardin.', tags: 'Arbre, Méditerranéen' },
      { id: 'p8', name: 'Hortensia bleu', price: 28, icon: '🌸', description: 'Floraison généreuse en terre acide.', tags: 'Fleur, Ombre' },
      { id: 'p9', name: 'Roseau de Chine', price: 18, icon: '🎋', description: 'Grande graminée structurante.', tags: 'Graminée, Brise-vue' },
      { id: 'p10', name: 'Glycine de Chine', price: 55, icon: '🍇', description: 'Grimpante aux fleurs tombantes violettes.', tags: 'Grimpante, Parfumée' },
      ...Array.from({ length: 10 }).map((_, i) => ({
        id: `px-${i}`, name: `Variété horticole ${i + 11}`, price: 20 + i, icon: '🌱', description: 'Plante de pépinière sélectionnée.', tags: 'Jardin, Déco'
      }))
    ],
    'Hardscape': [
      { id: 'h1', name: 'Dalle en Grès d\'Inde', price: 65, icon: '🧱', description: 'Pierre naturelle antidérapante.', tags: 'Terrasse, Pierre' },
      { id: 'h2', name: 'Gravier blanc Carrare', price: 12, icon: '⚪', description: 'Sac de 25kg pour allées.', tags: 'Allée, Minéral' },
      { id: 'h3', name: 'Bordure Acier Corten', price: 22, icon: '➖', description: 'Effet rouillé design.', tags: 'Bordure, Métal' },
      { id: 'h4', name: 'Pavé Granit Gris', price: 45, icon: '🔲', description: 'Robustesse éternelle.', tags: 'Route, Pierre' },
      { id: 'h5', name: 'Pas japonais ardoise', price: 18, icon: '⚫', description: 'Cheminement discret sur gazon.', tags: 'Allée, Ardoise' },
      ...Array.from({ length: 5 }).map((_, i) => ({
        id: `hx-${i}`, name: `Revêtement sol ${i + 6}`, price: 30 + (i * 10), icon: '🔳', description: 'Matériau de construction extérieur.', tags: 'Sol, Aménagement'
      }))
    ],
    'Water': [
      { id: 'w1', name: 'Bassin préformé 500L', price: 280, icon: '💧', description: 'Installation rapide pour poissons.', tags: 'Bassin, PVC' },
      { id: 'w2', name: 'Fontaine Murale Fonte', price: 195, icon: '⛲', description: 'Style classique européen.', tags: 'Fontaine, Métal' },
      { id: 'w3', name: 'Cascade en Rocaille', price: 650, icon: '🌊', description: 'Kit complet avec pompe.', tags: 'Eau, Naturel' },
      { id: 'w4', name: 'Jet d\'eau Solaire', price: 45, icon: '☀️', description: 'Autonome et écologique.', tags: 'Accessoire, Solaire' },
      { id: 'w5', name: 'Nénuphar Blanc', price: 25, icon: '🪷', description: 'Plante aquatique oxygénante.', tags: 'Plante, Aquatique' },
      ...Array.from({ length: 5 }).map((_, i) => ({
        id: `wx-${i}`, name: `Module Eau ${i + 6}`, price: 100 + (i * 50), icon: '🐳', description: 'Élément hydraulique décoratif.', tags: 'Eau, Jardin'
      }))
    ],
    'Structures': [
      { id: 's1', name: 'Pergola Aluminium', price: 1250, icon: '🛖', description: 'Toit bioclimatique orientable.', tags: 'Abri, Moderne' },
      { id: 's2', name: 'Tonnelle en Fer Forgé', price: 480, icon: '🎠', description: 'Idéal pour rosiers grimpants.', tags: 'Support, Romantique' },
      { id: 's3', name: 'Abri de Jardin Bois', price: 2100, icon: '🏠', description: 'Madriers de 28mm épaisseur.', tags: 'Rangement, Bois' },
      { id: 's4', name: 'Banc de Parc Fonte', price: 320, icon: '💺', description: 'Assise confortable 3 places.', tags: 'Mobilier, Public' },
      { id: 's5', name: 'Éclairage Spot LED', price: 35, icon: '💡', description: 'Basse consommation étanche.', tags: 'Luminaire, Sécurité' },
      ...Array.from({ length: 5 }).map((_, i) => ({
        id: `sx-${i}`, name: `Équipement ${i + 6}`, price: 150 + (i * 100), icon: '🏗️', description: 'Structure fixe ou mobile.', tags: 'Construction, Jardin'
      }))
    ]
  };
  const workbook = XLSX.utils.book_new();
  Object.entries(sampleData).forEach(([sheetName, data]) => {
    const sheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
  });
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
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