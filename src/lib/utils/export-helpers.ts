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
 * Generates a sample catalog with 60+ realistic professional landscape items.
 */
export function generateSampleCatalogExcel(): Blob {
  const sampleData: Record<string, any[]> = {
    'Plants': [
      { id: 'p1', name: 'Chêne pédonculé', price: 150, icon: '🌳', description: 'Arbre majestueux (Quercus robur).', tags: 'Arbre, Ombrage, Natif' },
      { id: 'p2', name: 'Lavande de Provence', price: 12, icon: '🌿', description: 'Lavandula angustifolia parfumée.', tags: 'Arbuste, Soleil, Mellifère' },
      { id: 'p3', name: 'Cerisier du Japon', price: 85, icon: '🌸', description: 'Prunus serrulata Kanzan.', tags: 'Arbre, Fleurs, Ornement' },
      { id: 'p4', name: 'Buis boule', price: 45, icon: '🟢', description: 'Buxus sempervirens taillé.', tags: 'Persistant, Taille, Bordure' },
      { id: 'p5', name: 'Graminée Stipa', price: 15, icon: '🌾', description: 'Stipa tenuissima (Cheveux d\'ange).', tags: 'Graminée, Moderne, Sec' },
      { id: 'p6', name: 'Hêtre commun', price: 35, icon: '🌳', description: 'Fagus sylvatica pour haies.', tags: 'Arbre, Haie, Natif' },
      { id: 'p7', name: 'Olivier centenaire', price: 450, icon: '🫒', description: 'Olea europaea de collection.', tags: 'Arbre, Méditerranéen, Prestige' },
      { id: 'p8', name: 'Hortensia bleu', price: 28, icon: '🌸', description: 'Hydrangea macrophylla.', tags: 'Fleurs, Ombre, Terre Acide' },
      { id: 'p9', name: 'Érable du Japon', price: 95, icon: '🍁', description: 'Acer palmatum Atropurpureum.', tags: 'Petit Arbre, Couleur, Zen' },
      { id: 'p10', name: 'Bambou sacré', price: 35, icon: '🎋', description: 'Nandina domestica.', tags: 'Arbuste, Japonais, Persistant' },
      { id: 'p11', name: 'Glycine de Chine', price: 55, icon: '🍇', description: 'Wisteria sinensis grimpante.', tags: 'Grimpante, Parfum, Printemps' },
      { id: 'p12', name: 'Rosier ancien', price: 32, icon: '🌹', description: 'Rosa gallica très odorant.', tags: 'Fleur, Classique, Romantique' },
      { id: 'p13', name: 'Cyprès de Provence', price: 40, icon: '🌲', description: 'Cupressus sempervirens Totem.', tags: 'Conifère, Vertical, Méditerranéen' },
      { id: 'p14', name: 'Magnolia grandiflora', price: 110, icon: '🌼', description: 'Magnolia d\'été persistant.', tags: 'Arbre, Fleurs, Blanc' },
      { id: 'p15', name: 'Thym serpolet', price: 8, icon: '🌱', description: 'Thymus praecox rampant.', tags: 'Vivace, Rocaille, Aromatique' },
      { id: 'p16', name: 'Miscanthus Sinensis', price: 22, icon: '🌾', description: 'Eulalie Gracillimus.', tags: 'Graminée, Brise-vue, Hiver' },
      { id: 'p17', name: 'Charme commun', price: 25, icon: '🌳', description: 'Carpinus betulus pour charmilles.', tags: 'Arbre, Haie, Architecture' },
      { id: 'p18', name: 'Sauge officinale', price: 10, icon: '🌿', description: 'Salvia officinalis.', tags: 'Aromatique, Soleil, Gris' },
      { id: 'p19', name: 'Cornouiller sanguin', price: 18, icon: '🪵', description: 'Cornus sanguinea bois rouge.', tags: 'Arbuste, Couleur, Hiver' },
      { id: 'p20', name: 'Vigne vierge', price: 24, icon: '🍂', description: 'Parthenocissus tricuspidata.', tags: 'Grimpante, Mur, Automne' },
      { id: 'p21', name: 'Laurier du Portugal', price: 45, icon: '🍃', description: 'Prunus lusitanica persistant.', tags: 'Arbuste, Haie, Sombre' },
      { id: 'p22', name: 'Hêtre pourpre', price: 120, icon: '🌳', description: 'Fagus sylvatica Purpurea.', tags: 'Arbre, Couleur, Majestueux' },
      { id: 'p23', name: 'Gaura blanc', price: 12, icon: '🦋', description: 'Gaura lindheimeri.', tags: 'Vivace, Léger, Été' },
      { id: 'p24', name: 'Ciste de Montpellier', price: 14, icon: '💠', description: 'Cistus monspeliensis.', tags: 'Arbuste, Méditerranéen, Sec' },
      { id: 'p25', name: 'Liquidambar', price: 135, icon: '🍁', description: 'Copalme d\'Amérique.', tags: 'Arbre, Automne, Couleurs' }
    ],
    'Hardscape': [
      { id: 'h1', name: 'Travertin Beige', price: 55, icon: '🧱', description: 'Dalles Opus Incertum.', tags: 'Terrasse, Pierre, Naturel' },
      { id: 'h2', name: 'Pas japonais ardoise', price: 18, icon: '⚫', description: 'Schiste clivé.', tags: 'Allée, Ardoise, Japonais' },
      { id: 'h3', name: 'Gravier blanc Carrare', price: 14, icon: '⚪', description: 'Calcaire concassé blanc pur.', tags: 'Minéral, Allée, Moderne' },
      { id: 'h4', name: 'Bordure Acier Corten', price: 22, icon: '➖', description: 'Séparation souple auto-patinable.', tags: 'Bordure, Métal, Design' },
      { id: 'h5', name: 'Pavé Granit Gris', price: 45, icon: '🔲', description: 'Format 10x10x10.', tags: 'Route, Pierre, Tradition' },
      { id: 'h6', name: 'Lame bois composite', price: 38, icon: '🪵', description: 'Decking haute densité.', tags: 'Terrasse, Durable, Entretien' },
      { id: 'h7', name: 'Galets de rivière', price: 12, icon: '🔘', description: 'Mélange arrondi 40/60.', tags: 'Minéral, Finition, Bassin' },
      { id: 'h8', name: 'Sable stabilisé', price: 8, icon: '⏳', description: 'Mélange sable/chaux/liant.', tags: 'Allée, Sport, Pétanque' },
      { id: 'h9', name: 'Dalle grès cérame', price: 48, icon: '🔳', description: 'Antidérapant R11.', tags: 'Terrasse, Moderne, Durable' },
      { id: 'h10', name: 'Paillage copeaux bois', price: 10, icon: '🍂', description: 'Mulch de pin maritime.', tags: 'Organique, Sol, Protection' },
      { id: 'h11', name: 'Bordure béton P1', price: 15, icon: '📏', description: 'Bordure droite grise.', tags: 'Bordure, Béton, Technique' },
      { id: 'h12', name: 'Gazon synthétique HD', price: 42, icon: '🟩', description: 'Fibre 40mm réaliste.', tags: 'Sol, Moderne, Vert' },
      { id: 'h13', name: 'Piquet schiste', price: 25, icon: '🗿', description: 'Monolithe décoratif.', tags: 'Vertical, Minéral, Zen' },
      { id: 'h14', name: 'Nid d\'abeille gravier', price: 18, icon: '🕸️', description: 'Stabilisateur de graviers.', tags: 'Technique, Allée, Drainant' },
      { id: 'h15', name: 'Pas japonais grès', price: 20, icon: '🟤', description: 'Pierre des Indes ronde.', tags: 'Allée, Pierre, Naturel' }
    ],
    'Water': [
      { id: 'w1', name: 'Bassin carpe koï', price: 850, icon: '🐟', description: 'Système complet avec filtre UV.', tags: 'Eau, Vivant, Bassin' },
      { id: 'w2', name: 'Fontaine murale fonte', price: 195, icon: '⛲', description: 'Style Renaissance.', tags: 'Eau, Décor, Classique' },
      { id: 'w3', name: 'Pompe solaire jet', price: 45, icon: '☀️', description: 'Kit jet d\'eau autonome.', tags: 'Accessoire, Solaire, Eau' },
      { id: 'w4', name: 'Cascade en rocaille', price: 650, icon: '🌊', description: 'Ensemble de pierres percées.', tags: 'Eau, Naturel, Mouvement' },
      { id: 'w5', name: 'Nénuphar blanc', price: 25, icon: '🪷', description: 'Nymphaea alba.', tags: 'Plante, Aquatique, Fleurs' },
      { id: 'w6', name: 'Bassin préformé 500L', price: 280, icon: '💧', description: 'Polyéthylène haute résistance.', tags: 'Bassin, PVC, Technique' },
      { id: 'w7', name: 'Spot immergé LED', price: 35, icon: '💡', description: 'Eclairage RGB submersible.', tags: 'Lumière, Étanche, Ambiance' },
      { id: 'w8', name: 'Skimmer de surface', price: 95, icon: '🧹', description: 'Nettoyage automatique.', tags: 'Entretien, Bassin, Eau' },
      { id: 'w9', name: 'Ponton bois', price: 320, icon: '🪜', description: 'Sapin traité autoclave.', tags: 'Structure, Bois, Accès' },
      { id: 'w10', name: 'Roseau filtrant', price: 15, icon: '🎋', description: 'Phragmites australis.', tags: 'Plante, Écologie, Filtre' },
      { id: 'w11', name: 'Goulotte inox cascade', price: 145, icon: '🚿', description: 'Lame d\'eau design.', tags: 'Eau, Moderne, Inox' }
    ],
    'Structures': [
      { id: 's1', name: 'Pergola bioclimatique', price: 2450, icon: '🛖', description: 'Lames orientables motorisées.', tags: 'Abri, Moderne, Luxe' },
      { id: 's2', name: 'Abri de jardin bois', price: 1800, icon: '🏠', description: 'Madriers 28mm épicéa.', tags: 'Rangement, Bois, Cabanon' },
      { id: 's3', name: 'Banc fonte et chêne', price: 320, icon: '💺', description: 'Style parc parisien.', tags: 'Assise, Confort, Classique' },
      { id: 's4', name: 'Balisage solaire LED', price: 15, icon: '🕯️', description: 'Borne aluminium brossé.', tags: 'Lumière, Solaire, Allée' },
      { id: 's5', name: 'Tonnelle fer forgé', price: 480, icon: '🎠', description: 'Structure romantique.', tags: 'Support, Décor, Jardin' },
      { id: 's6', name: 'Brasero design alu', price: 250, icon: '🔥', description: 'Foyer extérieur moderne.', tags: 'Chauffage, Convivialité' },
      { id: 's7', name: 'Voile d\'ombrage', price: 120, icon: '⛵', description: 'Tissu HDPE déperlant.', tags: 'Ombre, Tissu, Design' },
      { id: 's8', name: 'Carré potager bois', price: 75, icon: '🪴', description: 'Potager surélevé mélèze.', tags: 'Culture, Bois, Urbain' },
      { id: 's9', name: 'Nichoir à oiseaux', price: 28, icon: '🏠', description: 'Abri biodiversité.', tags: 'Faune, Nature, Bois' },
      { id: 's10', name: 'Éclairage projecteur', price: 65, icon: '🔦', description: 'Projecteur piquet COB.', tags: 'Lumière, Sécurité, Accent' },
      { id: 's11', name: 'Arche à rosiers', price: 85, icon: '⛩️', description: 'Acier époxy noir.', tags: 'Support, Vertical, Fleurs' }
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