import * as XLSX from 'xlsx';
import { getCenter } from 'ol/extent';
import { Feature } from 'ol';
import { getArea, toLonLat } from '../utils';
import type { CatalogItem, CatalogCategory } from '@shared/types';
/**
 * Generates a professional CSV report for the landscape project.
 * Corrects projection from Web Mercator (EPSG:3857) to Lon/Lat (EPSG:4326).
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
    let lonLat: number[] = [0, 0];
    if (geom) {
      if (type === 'Polygon' || type === 'MultiPolygon') {
        area = getArea(geom);
      }
      const extentBox = geom.getExtent();
      const centroid = extentBox ? getCenter(extentBox) : [0, 0];
      // Convert EPSG:3857 (Map) to EPSG:4326 (WGS84)
      lonLat = toLonLat(centroid);
    }
    return [
      props.id || 'N/A',
      props.name || 'Unnamed',
      props.category || 'N/A',
      props.price || 0,
      props.icon || '',
      (props.tags || []).join('; '),
      type,
      lonLat[0].toFixed(6),
      lonLat[1].toFixed(6),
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
    rows.forEach((row) => {
      if (!row.id || !row.name) return;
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
  if (items.length === 0) throw new Error('No valid items found in Excel.');
  return items;
}
/**
 * Generates a sample catalog with 50+ realistic French landscape items.
 */
export function generateSampleCatalogExcel(): Blob {
  const sampleData: Record<string, any[]> = {
    'Plants': [
      { id: 'p1', name: 'Chêne pédonculé', price: 150, icon: '🌳', description: 'Arbre majestueux pour grands jardins.', tags: 'Arbre, Ombrage' },
      { id: 'p2', name: 'Lavande de Provence', price: 12, icon: '🌿', description: 'Parfumée et mellifère.', tags: 'Arbuste, Soleil' },
      { id: 'p3', name: 'Cerisier du Japon', price: 85, icon: '🌸', description: 'Floraison printanière spectaculaire.', tags: 'Arbre, Fleurs' },
      { id: 'p4', name: 'Buis boule', price: 45, icon: '🟢', description: 'Idéal pour l\'art topiaire.', tags: 'Persistant, Taille' },
      { id: 'p5', name: 'Graminée Stipa', price: 15, icon: '🌾', description: 'Cheveux d\'ange mouvants au vent.', tags: 'Graminée, Moderne' },
      { id: 'p6', name: 'Hêtre pourpre', price: 120, icon: '🌳', description: 'Feuillage sombre contrasté.', tags: 'Arbre, Haie' },
      { id: 'p7', name: 'Olivier centenaire', price: 450, icon: '🫒', description: 'Symbole de paix, très résistant.', tags: 'Arbre, Méditerranéen' },
      { id: 'p8', name: 'Hortensia bleu', price: 28, icon: '🌸', description: 'Floraison généreuse en terre acide.', tags: 'Fleurs, Ombre' },
      { id: 'p9', name: 'Érable du Japon', price: 95, icon: '🍁', description: 'Feuillage rouge ciselé.', tags: 'Petit Arbre, Ornement' },
      { id: 'p10', name: 'Bambou sacré', price: 35, icon: '🎋', description: 'Feuillage persistant changeant.', tags: 'Arbuste, Japonais' },
      { id: 'p11', name: 'Glycine de Chine', price: 55, icon: '🍇', description: 'Grimpante parfumée violette.', tags: 'Grimpante, Parfum' },
      { id: 'p12', name: 'Rosier ancien', price: 32, icon: '🌹', description: 'Fleurs doubles très parfumées.', tags: 'Fleur, Classique' },
      { id: 'p13', name: 'Cyprès de Provence', price: 40, icon: '🌲', description: 'Silhouette élancée typique.', tags: 'Conifère, Vertical' },
      { id: 'p14', name: 'Magnolia grandiflora', price: 110, icon: '🌼', description: 'Grandes fleurs blanches odorantes.', tags: 'Arbre, Persistant' },
      { id: 'p15', name: 'Thym serpolet', price: 8, icon: '🌱', description: 'Couvre-sol aromatique.', tags: 'Vivace, Rocaille' },
      { id: 'p16', name: 'Miscanthus Sinensis', price: 22, icon: '🌾', description: 'Grande graminée structurante.', tags: 'Graminée, Brise-vue' },
      { id: 'p17', name: 'Charme commun', price: 25, icon: '🌳', description: 'Idéal pour haies denses.', tags: 'Arbre, Charmille' },
      { id: 'p18', name: 'Sauge officinale', price: 10, icon: '🌿', description: 'Feuillage grisâtre persistant.', tags: 'Aromatique, Soleil' },
      { id: 'p19', name: 'Cornouiller sanguin', price: 18, icon: '🪵', description: 'Bois rouge décoratif en hiver.', tags: 'Arbuste, Couleur' },
      { id: 'p20', name: 'Vigne vierge', price: 24, icon: '🍂', description: 'Couleurs d\'automne flamboyantes.', tags: 'Grimpante, Mur' }
    ],
    'Hardscape': [
      { id: 'h1', name: 'Travertin Beige', price: 55, icon: '🧱', description: 'Dalles en pierre naturelle.', tags: 'Terrasse, Pierre' },
      { id: 'h2', name: 'Pas japonais ardoise', price: 18, icon: '⚫', description: 'Cheminement discret.', tags: 'Allée, Ardoise' },
      { id: 'h3', name: 'Gravier blanc Carrare', price: 14, icon: '⚪', description: 'Sac de 25kg, décoratif.', tags: 'Minéral, Allée' },
      { id: 'h4', name: 'Bordure Acier Corten', price: 22, icon: '➖', description: 'Effet rouillé design.', tags: 'Bordure, Métal' },
      { id: 'h5', name: 'Pavé Granit Gris', price: 45, icon: '🔲', description: 'Robustesse éternelle.', tags: 'Route, Pierre' },
      { id: 'h6', name: 'Lame bois composite', price: 38, icon: '🪵', description: 'Entretien facile, aspect bois.', tags: 'Terrasse, Durable' },
      { id: 'h7', name: 'Galets de rivière', price: 12, icon: '🔘', description: 'Finition pour massifs.', tags: 'Minéral, Finition' },
      { id: 'h8', name: 'Sable stabilisé', price: 8, icon: '⏳', description: 'Pour boulodrome ou allée.', tags: 'Allée, Sport' },
      { id: 'h9', name: 'Dalle grès cérame', price: 48, icon: '🔳', description: 'Carrelage extérieur haute résistance.', tags: 'Terrasse, Moderne' },
      { id: 'h10', name: 'Paillage copeaux bois', price: 10, icon: '🍂', description: 'Protection thermique des sols.', tags: 'Organique, Sol' }
    ],
    'Water': [
      { id: 'w1', name: 'Bassin carpe koï', price: 850, icon: '🐟', description: 'Grand bassin avec filtration.', tags: 'Eau, Vivant' },
      { id: 'w2', name: 'Fontaine murale fonte', price: 195, icon: '⛲', description: 'Style classique européen.', tags: 'Eau, Décor' },
      { id: 'w3', name: 'Pompe solaire jet', price: 45, icon: '☀️', description: 'Autonome et écologique.', tags: 'Accessoire, Solaire' },
      { id: 'w4', name: 'Cascade en rocaille', price: 650, icon: '🌊', description: 'Kit cascade complet.', tags: 'Eau, Naturel' },
      { id: 'w5', name: 'Nénuphar blanc', price: 25, icon: '🪷', description: 'Plante aquatique oxygénante.', tags: 'Plante, Aquatique' },
      { id: 'w6', name: 'Bassin préformé 500L', price: 280, icon: '💧', description: 'Installation rapide.', tags: 'Bassin, PVC' },
      { id: 'w7', name: 'Spot immergé LED', price: 35, icon: '💡', description: 'Éclairage nocturne du bassin.', tags: 'Lumière, Étanche' },
      { id: 'w8', name: 'Skimmer de surface', price: 95, icon: '🧹', description: 'Nettoyage automatique feuilles.', tags: 'Entretien, Bassin' },
      { id: 'w9', name: 'Ponton bois', price: 320, icon: '🪜', description: 'Accès surplombant l\'eau.', tags: 'Structure, Bois' },
      { id: 'w10', name: 'Roseau filtrant', price: 15, icon: '🎋', description: 'Phyto-épuration naturelle.', tags: 'Plante, Écologie' }
    ],
    'Structures': [
      { id: 's1', name: 'Pergola bioclimatique', price: 2450, icon: '🛖', description: 'Lames orientables alu.', tags: 'Abri, Moderne' },
      { id: 's2', name: 'Abri de jardin bois', price: 1800, icon: '🏠', description: 'Stockage outillage 9m2.', tags: 'Rangement, Bois' },
      { id: 's3', name: 'Banc fonte et chêne', price: 320, icon: '💺', description: 'Mobilier urbain classique.', tags: 'Assise, Confort' },
      { id: 's4', name: 'Balisage solaire LED', price: 15, icon: '🕯️', description: 'Éclairage d\'allée doux.', tags: 'Lumière, Solaire' },
      { id: 's5', name: 'Tonnelle fer forgé', price: 480, icon: '🎠', description: 'Romantique pour rosiers.', tags: 'Support, Décor' },
      { id: 's6', name: 'Brasero design alu', price: 250, icon: '🔥', description: 'Chauffage extérieur convivial.', tags: 'Chauffage, Moderne' },
      { id: 's7', name: 'Voile d\'ombrage', price: 120, icon: '⛵', description: 'Protection UV triangulaire.', tags: 'Ombre, Tissu' },
      { id: 's8', name: 'Carré potager bois', price: 75, icon: '🪴', description: 'Culture surélevée ergonomique.', tags: 'Culture, Bois' },
      { id: 's9', name: 'Nichoir à oiseaux', price: 28, icon: '🏠', description: 'Favorise la biodiversité.', tags: 'Faune, Bois' },
      { id: 's10', name: 'Éclairage projecteur', price: 65, icon: '🔦', description: 'Mise en valeur des arbres.', tags: 'Lumière, Sécurité' }
    ]
  };
  const workbook = XLSX.utils.book_new();
  Object.entries(sampleData).forEach(([name, data]) => {
    const sheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, sheet, name);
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