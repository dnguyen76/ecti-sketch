import * as XLSX from 'xlsx';
import { getCenter } from 'ol/extent';
import { Feature } from 'ol';
import { getArea, toLonLat } from '../utils';
import type { CatalogItem, CatalogCategory } from '@shared/types';
export function generateProjectCSV(features: Feature[]): string {
  const headers = [
    'ID', 'Nom', 'Catégorie', 'Prix (€)', 'Icône',
    'Type Géo', 'Longitude (WGS84)', 'Latitude (WGS84)', 'Surface (m2)', 'Metadata'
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
      lonLat = toLonLat(centroid);
    }
    const businessData = {
      name: props.name,
      price: props.price,
      tags: props.tags,
      description: props.description,
      export_date: new Date().toISOString()
    };
    // Sanitize values and wrap JSON to prevent CSV breakages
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
      JSON.stringify(businessData).replace(/"/g, '""')
    ];
  });
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell)}"`).join(','))
  ].join('\n');
  return csvContent;
}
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
        tags: row.tags ? String(row.tags).split(',').map(s => s.trim()) : []
      });
    });
  });
  if (items.length === 0) throw new Error('Aucun élément de catalogue valide trouvé dans le fichier.');
  return items;
}
export function generateSampleCatalogExcel(): Blob {
  const sampleData: Record<string, any[]> = {
    'Plants': [
      { id: 'p1', name: 'Chêne pédonculé', price: 150, icon: '🌳', description: 'Quercus robur.', tags: 'Arbre, Natif' },
      { id: 'p2', name: 'Lavande de Provence', price: 12, icon: '🌿', description: 'Lavandula parfumée.', tags: 'Soleil' },
      { id: 'p3', name: 'Cerisier du Japon', price: 85, icon: '🌸', description: 'Prunus serrulata.', tags: 'Fleurs' },
      { id: 'p4', name: 'Buis boule', price: 45, icon: '🟢', description: 'Taille architecturale.', tags: 'Topiaire' },
      { id: 'p5', name: 'Graminée Stipa', price: 15, icon: '🌾', description: 'Cheveux d\'ange.', tags: 'Moderne' },
      { id: 'p6', name: 'Hêtre commun', price: 35, icon: '🌳', description: 'Haie bocagère.', tags: 'Structure' },
      { id: 'p7', name: 'Olivier centenaire', price: 450, icon: '🫒', description: 'Sujet isolé.', tags: 'Prestige' },
      { id: 'p8', name: 'Hortensia bleu', price: 28, icon: '🌸', description: 'Hydrangea.', tags: 'Ombre' },
      { id: 'p9', name: 'Érable du Japon', price: 95, icon: '🍁', description: 'Feuillage rouge.', tags: 'Zen' },
      { id: 'p10', name: 'Bambou sacré', price: 35, icon: '🎋', description: 'Nandina.', tags: 'Persistant' },
      { id: 'p11', name: 'Photinia Red Robin', price: 32, icon: '🍃', description: 'Haie persistante.', tags: 'Couleur' },
      { id: 'p12', name: 'Bambou Fargesia', price: 48, icon: '🎋', description: 'Non traçant.', tags: 'Brise-vue' },
      { id: 'p13', name: 'Rosier grimpant', price: 38, icon: '🌹', description: 'Rosa hybrida.', tags: 'Fleurs' },
      { id: 'p14', name: 'Cyprès de Leyland', price: 25, icon: '🌲', description: 'Croissance rapide.', tags: 'Haie' },
      { id: 'p15', name: 'Fusain du Japon', price: 20, icon: '🌳', description: 'Euonymus.', tags: 'Bordure' },
      { id: 'p16', name: 'Houx commun', price: 30, icon: '🔴', description: 'Ilex aquifolium.', tags: 'Hiver' },
      { id: 'p17', name: 'Sapin de Nordmann', price: 65, icon: '🎄', description: 'Abies nordmanniana.', tags: 'Conifère' },
      { id: 'p18', name: 'Lilas commun', price: 28, icon: '🍇', description: 'Syringa.', tags: 'Printemps' },
      { id: 'p19', name: 'Magnolia stellata', price: 75, icon: '🌼', description: 'Étoilé blanc.', tags: 'Lent' },
      { id: 'p20', name: 'Thuya Emeraude', price: 22, icon: '🌲', description: 'Colonne étroite.', tags: 'Vertical' },
      { id: 'p21', name: 'Abélia à grandes fleurs', price: 18, icon: '🌸', description: 'Longue floraison.', tags: 'Arbuste' },
      { id: 'p22', name: 'Céanothe rampant', price: 16, icon: '🔵', description: 'Bleu intense.', tags: 'Couvre-sol' },
      { id: 'p23', name: 'Cotoneaster', price: 14, icon: '🍒', description: 'Baies décoratives.', tags: 'Robuste' },
      { id: 'p24', name: 'Forcythia', price: 19, icon: '🟡', description: 'Éclat jaune.', tags: 'Printemps' },
      { id: 'p25', name: 'Millepertuis', price: 12, icon: '🌼', description: 'Hypericum.', tags: 'Facile' },
      { id: 'p26', name: 'Perovskia', price: 14, icon: '🟣', description: 'Sauge d\'Afghanistan.', tags: 'Sec' },
      { id: 'p27', name: 'Weigelia', price: 22, icon: '🌸', description: 'Feuillage pourpre.', tags: 'Fleurs' },
      { id: 'p28', name: 'Viorne obier', price: 24, icon: '⚪', description: 'Boule de neige.', tags: 'Champêtre' },
      { id: 'p29', name: 'Seringat', price: 26, icon: '✨', description: 'Philadelphus parfumé.', tags: 'Blanc' },
      { id: 'p30', name: 'Cornouiller blanc', price: 20, icon: '🪵', description: 'Bois coloré.', tags: 'Hiver' }
    ],
    'Hardscape': [
      { id: 'h1', name: 'Travertin Beige', price: 55, icon: '🧱', description: 'Naturel noble.', tags: 'Terrasse' },
      { id: 'h2', name: 'Pas japonais ardoise', price: 18, icon: '⚫', description: 'Schiste clivé.', tags: 'Allée' },
      { id: 'h3', name: 'Gravier blanc', price: 14, icon: '⚪', description: 'Concassé pur.', tags: 'Minéral' },
      { id: 'h4', name: 'Bordure Corten', price: 22, icon: '➖', description: 'Acier patinable.', tags: 'Bordure' },
      { id: 'h5', name: 'Pavé Granit Gris', price: 45, icon: '🔲', description: 'Traditionnel.', tags: 'Route' },
      { id: 'h6', name: 'Bordure pavé granit', price: 28, icon: '⬜', description: 'Granit brut.', tags: 'Finition' },
      { id: 'h7', name: 'Lame composite', price: 42, icon: '🪵', description: 'Sans entretien.', tags: 'Deck' },
      { id: 'h8', name: 'Piquet schiste', price: 35, icon: '🗿', description: 'Monolithe.', tags: 'Vertical' },
      { id: 'h9', name: 'Galets de rivière', price: 12, icon: '🔘', description: 'Arrondis.', tags: 'Bassin' },
      { id: 'h10', name: 'Paillage bois', price: 8, icon: '🍂', description: 'Copeaux bruns.', tags: 'Sol' },
      { id: 'h11', name: 'Dalle grès cérame', price: 52, icon: '🔳', description: '20mm épaisseur.', tags: 'Moderne' },
      { id: 'h12', name: 'Nid d\'abeille', price: 16, icon: '🕸️', description: 'Stabilisateur.', tags: 'Allée' },
      { id: 'h13', name: 'Gazon synthétique', price: 38, icon: '🟩', description: 'Réalisme HD.', tags: 'Vert' },
      { id: 'h14', name: 'Bordure bois', price: 15, icon: '🪵', description: 'Rondins autoclave.', tags: 'Naturel' },
      { id: 'h15', name: 'Sable stabilisé', price: 10, icon: '⏳', description: 'Pétanque.', tags: 'Sport' }
    ],
    'Water': [
      { id: 'w1', name: 'Bassin carpe koï', price: 850, icon: '🐟', description: 'Écosystème complet.', tags: 'Bassin' },
      { id: 'w2', name: 'Fontaine fonte', price: 195, icon: '⛲', description: 'Style ancien.', tags: 'Eau' },
      { id: 'w3', name: 'Pompe solaire', price: 45, icon: '☀️', description: 'Jet autonome.', tags: 'Solaire' },
      { id: 'w4', name: 'Cascade inox', price: 320, icon: '🚿', description: 'Lame d\'eau.', tags: 'Moderne' },
      { id: 'w5', name: 'Nénuphar blanc', price: 25, icon: '🪷', description: 'Plante flottante.', tags: 'Fleur' }
    ],
    'Structures': [
      { id: 's1', name: 'Pergola bioclimatique', price: 2450, icon: '🛖', description: 'Aluminium.', tags: 'Luxe' },
      { id: 's2', name: 'Abri de jardin', price: 1800, icon: '🏠', description: 'Bois 28mm.', tags: 'Abri' },
      { id: 's3', name: 'Banc fonte/chêne', price: 320, icon: '💺', description: 'Style Paris.', tags: 'Mobilier' },
      { id: 's4', name: 'Balisage solaire', price: 15, icon: '🕯️', description: 'LED inox.', tags: 'Lumière' },
      { id: 's5', name: 'Arche à rosiers', price: 85, icon: '⛩️', description: 'Métal noir.', tags: 'Support' },
      { id: 's6', name: 'Brasero design', price: 280, icon: '🔥', description: 'Foyer extérieur.', tags: 'Feu' },
      { id: 's7', name: 'Voile d\'ombrage', price: 110, icon: '⛵', description: 'Tissu tendu.', tags: 'Ombre' },
      { id: 's8', name: 'Carré potager', price: 65, icon: '🪴', description: 'Mélèze naturel.', tags: 'Potager' },
      { id: 's9', name: 'Éclairage piquet', price: 42, icon: '🔦', description: 'Spot orientable.', tags: 'Accent' },
      { id: 's10', name: 'Nichoir bois', price: 24, icon: '🐦', description: 'Biodiversité.', tags: 'Faune' }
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