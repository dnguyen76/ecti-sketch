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
export const MOCK_CATALOG: CatalogItem[] = [
  // ARBRES & ARBUSTES (1-35)
  { id: 'p1', name: 'Chêne Majestueux', category: 'plant', price: 150, description: 'Quercus robur - Arbre de grande envergure.', icon: '🌳', tags: ['Arbre', 'Caduc'] },
  { id: 'p2', name: 'Olivier Centenaire', category: 'plant', price: 450, description: 'Olea europaea - Sujet d\'exception.', icon: '🫒', tags: ['Arbre', 'Persistant'] },
  { id: 'p3', name: 'Cerisier du Japon', category: 'plant', price: 85, description: 'Prunus serrulata - Floraison printanière.', icon: '🌸', tags: ['Arbre', 'Fleurs'] },
  { id: 'p4', name: 'Érable du Japon Bloodgood', category: 'plant', price: 115, description: 'Acer palmatum - Feuillage pourpre intense.', icon: '🍁', tags: ['Arbre', 'Zen'] },
  { id: 'p5', name: 'Cyprès d\'Italie', category: 'plant', price: 55, description: 'Cupressus sempervirens - Silhouette étroite.', icon: '🌲', tags: ['Arbre', 'Vertical'] },
  { id: 'p6', name: 'Bouleau Blanc Jacquemontii', category: 'plant', price: 85, description: 'Écorce d\'un blanc pur éclatant.', icon: '⚪', tags: ['Arbre', 'Caduc'] },
  { id: 'p7', name: 'Magnolia Grandiflora', category: 'plant', price: 120, description: 'Grandes fleurs blanches parfumées.', icon: '🌼', tags: ['Arbre', 'Persistant'] },
  { id: 'p8', name: 'Pin Parasol', category: 'plant', price: 180, description: 'Pinus pinea - Forme sculpturale.', icon: '⛱️', tags: ['Arbre', 'Méditerranéen'] },
  { id: 'p9', name: 'Cèdre du Liban', category: 'plant', price: 210, description: 'Cedrus libani - Port majestueux.', icon: '🌲', tags: ['Arbre', 'Conifère'] },
  { id: 'p10', name: 'Tilleul à petites feuilles', category: 'plant', price: 75, description: 'Tilia cordata - Ombrage idéal.', icon: '🌳', tags: ['Arbre', 'Parfumé'] },
  { id: 'p11', name: 'Lavande de Provence', category: 'plant', price: 12, description: 'Lavandula angustifolia - Odorant.', icon: '🌿', tags: ['Arbuste', 'Parfumé'] },
  { id: 'p12', name: 'Laurier Rose', category: 'plant', price: 28, description: 'Nerium oleander - Floraison estivale.', icon: '🌺', tags: ['Arbuste', 'Couleur'] },
  { id: 'p13', name: 'Buis Boule', category: 'plant', price: 45, description: 'Buxus sempervirens - Taille topiaire.', icon: '🟢', tags: ['Arbuste', 'Structure'] },
  { id: 'p14', name: 'Hortensia Bleu', category: 'plant', price: 24, description: 'Hydrangea macrophylla - Terre de bruyère.', icon: '💎', tags: ['Arbuste', 'Ombre'] },
  { id: 'p15', name: 'Oranger du Mexique', category: 'plant', price: 32, description: 'Choisya ternata - Feuillage persistant.', icon: '🍃', tags: ['Arbuste', 'Blanc'] },
  { id: 'p16', name: 'Photinia Red Robin', category: 'plant', price: 22, description: 'Jeunes pousses rouges éclatantes.', icon: '🍁', tags: ['Arbuste', 'Haie'] },
  { id: 'p17', name: 'Fusain du Japon', category: 'plant', price: 18, description: 'Euonymus japonicus - Robuste.', icon: '🌳', tags: ['Arbuste', 'Bordure'] },
  { id: 'p18', name: 'Abélia à grandes fleurs', category: 'plant', price: 20, description: 'Floraison longue et parfumée.', icon: '🌸', tags: ['Arbuste', 'Décoratif'] },
  { id: 'p19', name: 'Rosier Buisson', category: 'plant', price: 19, description: 'Rosa sp. - Nombreux coloris.', icon: '🌹', tags: ['Arbuste', 'Fleurs'] },
  { id: 'p20', name: 'Bambou Fargesia', category: 'plant', price: 48, description: 'Bambou non traçant pour haies.', icon: '🎋', tags: ['Arbuste', 'Brise-vue'] },
  { id: 'p21', name: 'Amélanchier du Canada', category: 'plant', price: 45, description: 'Floraison blanche et fruits comestibles.', icon: '🌳', tags: ['Arbre', 'Fruits'] },
  { id: 'p22', name: 'Charme Commun (Haie)', category: 'plant', price: 15, description: 'Carpinus betulus - Idéal pour charmilles.', icon: '🌿', tags: ['Arbuste', 'Haie'] },
  { id: 'p23', name: 'Troène Commun', category: 'plant', price: 15, description: 'Ligustrum vulgare - Idéal haies.', icon: '🌿', tags: ['Arbuste', 'Persistant'] },
  { id: 'p24', name: 'Liquidambar Styraciflua', category: 'plant', price: 95, description: 'Coloration automnale exceptionnelle.', icon: '🍁', tags: ['Arbre', 'Automne'] },
  { id: 'p25', name: 'Viorne Boule de Neige', category: 'plant', price: 30, description: 'Viburnum opulus.', icon: '⚪', tags: ['Arbuste', 'Caduc'] },
  { id: 'p81', name: 'Albizia Julibrissin', category: 'plant', price: 85, description: 'Arbre à soie - Ombrage léger.', icon: '🌸', tags: ['Arbre', 'Exotique'] },
  { id: 'p82', name: 'Saule Pleureur', category: 'plant', price: 75, description: 'Salix babylonica - Port retombant.', icon: '🌿', tags: ['Arbre', 'Eau'] },
  { id: 'p83', name: 'Cercis Siliquastrum', category: 'plant', price: 65, description: 'Arbre de Judée - Fleurs violettes.', icon: '🟣', tags: ['Arbre', 'Printemps'] },
  { id: 'p84', name: 'Eucalyptus Gunnii', category: 'plant', price: 45, description: 'Feuillage bleuté persistant.', icon: '🍃', tags: ['Arbre', 'Couleur'] },
  { id: 'p85', name: 'Ginkgo Biloba', category: 'plant', price: 110, description: 'L\'arbre aux quarante écus.', icon: '🍂', tags: ['Arbre', 'Prestige'] },
  // VIVACES & GRAMINÉES (36-70)
  { id: 'p26', name: 'Miscanthus Gracillimus', category: 'plant', price: 16, description: 'Graminée ornementale élégante.', icon: '🌾', tags: ['Graminée', 'Structure'] },
  { id: 'p27', name: 'Sauge Officinale', category: 'plant', price: 8, description: 'Feuillage gris-vert aromatique.', icon: '🍃', tags: ['Vivace', 'Aromatique'] },
  { id: 'p28', name: 'Pivoine de Chine', category: 'plant', price: 22, description: 'Paeonia lactiflora - Grosses fleurs.', icon: '🌸', tags: ['Vivace', 'Prestige'] },
  { id: 'p29', name: 'Graminée Stipa tenuifolia', category: 'plant', price: 14, description: 'Cheveux d\'ange légers.', icon: '🌾', tags: ['Graminée', 'Mouvement'] },
  { id: 'p30', name: 'Heuchera Palace Purple', category: 'plant', price: 12, description: 'Feuillage pourpre persistant.', icon: '🟣', tags: ['Vivace', 'Couleur'] },
  { id: 'p31', name: 'Glycine de Chine', category: 'plant', price: 38, description: 'Grimpante à grappes violettes.', icon: '🍇', tags: ['Grimpante', 'Parfumé'] },
  { id: 'p32', name: 'Lierre d\'Irlande', category: 'plant', price: 9, description: 'Hedera helix - Couvre-sol efficace.', icon: '🌿', tags: ['Grimpante', 'Ombre'] },
  { id: 'p33', name: 'Agapanthe Bleue', category: 'plant', price: 18, description: 'Fleurs en ombelles élégantes.', icon: '🔵', tags: ['Vivace', 'Été'] },
  { id: 'p34', name: 'Fougère Mâle', category: 'plant', price: 15, description: 'Dryopteris filix-mas.', icon: '🌿', tags: ['Vivace', 'Ombre'] },
  { id: 'p35', name: 'Romarin Rampant', category: 'plant', price: 11, description: 'Rosmarinus officinalis prostratus.', icon: '🌿', tags: ['Aromatique', 'Sec'] },
  { id: 'p36', name: 'Carex Testacea', category: 'plant', price: 13, description: 'Graminée aux reflets orangés.', icon: '🌾', tags: ['Graminée', 'Couleur'] },
  { id: 'p37', name: 'Rudbeckia Goldsturm', category: 'plant', price: 10, description: 'Floraison lumineuse et durable.', icon: '🌻', tags: ['Vivace', 'Soleil'] },
  { id: 'p38', name: 'Echinacea Purpurea', category: 'plant', price: 12, description: 'Fleurs mellifères.', icon: '🌸', tags: ['Vivace', 'Biodiversité'] },
  { id: 'p39', name: 'Pennisetum Hameln', category: 'plant', price: 15, description: 'Herbe aux écouvillons.', icon: '🌾', tags: ['Graminée', 'Automne'] },
  { id: 'p40', name: 'Géranium Vivace Rozanne', category: 'plant', price: 9, description: 'Floraison bleue continue.', icon: '🟣', tags: ['Vivace', 'Couvre-sol'] },
  { id: 'p86', name: 'Gaura de Lindheimer', category: 'plant', price: 11, description: 'Fleurs papillons blanches.', icon: '🦋', tags: ['Vivace', 'Léger'] },
  { id: 'p87', name: 'Verbena Bonariensis', category: 'plant', price: 10, description: 'Verveine de Buenos Aires - Aérienne.', icon: '🟣', tags: ['Vivace', 'Vertical'] },
  { id: 'p88', name: 'Nepeta Six Hills Giant', category: 'plant', price: 12, description: 'Menthe à chat décorative bleue.', icon: '🌿', tags: ['Vivace', 'Mellifère'] },
  { id: 'p89', name: 'Anémone Honorine Jobert', category: 'plant', price: 14, description: 'Anémone du Japon blanche.', icon: '⚪', tags: ['Vivace', 'Automne'] },
  { id: 'p90', name: 'Hostas Variétés Mixtes', category: 'plant', price: 15, description: 'Feuillage décoratif pour ombre.', icon: '🍃', tags: ['Vivace', 'Ombre'] },
  // MINÉRAL & BOIS (71-90)
  { id: 'h1', name: 'Dalle Pierre Bleue', category: 'hardscape', price: 65, description: 'Pierre naturelle belge haute qualité.', icon: '🧱', tags: ['Pierre', 'Terrasse'] },
  { id: 'h2', name: 'Lame Bois IPÉ', category: 'hardscape', price: 110, description: 'Bois exotique classe 4, durable.', icon: '🪵', tags: ['Bois', 'Prestige'] },
  { id: 'h3', name: 'Gravier Blanc Carrare', category: 'hardscape', price: 18, description: 'Concassé pur 8/12mm.', icon: '⚪', tags: ['Minéral', 'Décoratif'] },
  { id: 'h4', name: 'Pas Japonais Grès Noir', category: 'hardscape', price: 25, description: 'Dalle irrégulière en grès naturel.', icon: '⚫', tags: ['Allée', 'Zen'] },
  { id: 'h5', name: 'Bordure Acier Corten', category: 'hardscape', price: 32, description: 'Bordure flexible patinable.', icon: '➖', tags: ['Métal', 'Contemporain'] },
  { id: 'h6', name: 'Pavé Granit Gris 10x10', category: 'hardscape', price: 55, description: 'Format classique robuste.', icon: '🔲', tags: ['Pierre', 'Allée'] },
  { id: 'h7', name: 'Travertin Silver Mix', category: 'hardscape', price: 58, description: 'Teintes grises naturelles élégantes.', icon: '🧱', tags: ['Pierre', 'Moderne'] },
  { id: 'h8', name: 'Galets de Rivière Polis', category: 'hardscape', price: 14, description: 'Finition ronde naturelle.', icon: '🔘', tags: ['Minéral', 'Bassin'] },
  { id: 'h11', name: 'Ardoise Pilée Noire', category: 'hardscape', price: 16, description: 'Paillis minéral contrasté.', icon: '⬛', tags: ['Minéral', 'Moderne'] },
  { id: 'h12', name: 'Dalle Grès Cérame 2cm', category: 'hardscape', price: 75, description: 'Anti-dérapant pour piscines.', icon: '🔳', tags: ['Céramique', 'Terrasse'] },
  { id: 'h91', name: 'Sable de Quartz Doré', category: 'hardscape', price: 12, description: 'Sable fin pour joints et décors.', icon: '🏜️', tags: ['Minéral', 'Finition'] },
  { id: 'h92', name: 'Lame Bois Cèdre Rouge', category: 'hardscape', price: 85, description: 'Naturellement imputrescible.', icon: '🪵', tags: ['Bois', 'Naturel'] },
  { id: 'h93', name: 'Muret en Schiste Noir', category: 'hardscape', price: 120, description: 'Pierres sèches pour soutènement.', icon: '🧱', tags: ['Pierre', 'Structure'] },
  { id: 'h94', name: 'Stabilisateur Alvéolaire', category: 'hardscape', price: 22, description: 'Plaque pour gravier drainant.', icon: '🕸️', tags: ['Technique', 'Allée'] },
  // EAU & STRUCTURES (91-110)
  { id: 'w1', name: 'Miroir d\'eau Design', category: 'water', price: 1200, description: 'Bassin plat à débordement.', icon: '💧', tags: ['Bassin', 'Luxe'] },
  { id: 'w5', name: 'Cascade Lame Inox', category: 'water', price: 380, description: 'Lame d\'eau murale.', icon: '🌊', tags: ['Eau', 'Moderne'] },
  { id: 'w9', name: 'Sphère Granit Fontainière', category: 'water', price: 550, description: 'Décoration bouillonnante.', icon: '🔮', tags: ['Fontaine', 'Minéral'] },
  { id: 's1', name: 'Pergola Bioclimatique Lames', category: 'structure', price: 3500, description: 'Aluminium motorisé.', icon: '🛖', tags: ['Structure', 'Luxe'] },
  { id: 's2', name: 'Abri Jardin Design', category: 'structure', price: 2200, description: 'Toit plat, bardage bois.', icon: '🏠', tags: ['Bâtiment', 'Rangement'] },
  { id: 's3', name: 'Banc Public Fonte Paris', category: 'structure', price: 420, description: 'Modèle historique.', icon: '💺', tags: ['Mobilier', 'Classique'] },
  { id: 's4', name: 'Table Jardin Alu Anthracite', category: 'structure', price: 850, description: 'Mobilier haut de gamme.', icon: '🍽️', tags: ['Mobilier', 'Moderne'] },
  { id: 's6', name: 'Brasero Corten Outdoor', category: 'structure', price: 295, description: 'Foyer design extérieur.', icon: '🔥', tags: ['Feu', 'Ambiance'] },
  { id: 's95', name: 'Voile d\'Ombrage Australe', category: 'structure', price: 185, description: 'Haute résistance vent.', icon: '⛵', tags: ['Ombre', 'Tissu'] },
  { id: 's96', name: 'Spot LED Orientable Inox', category: 'structure', price: 45, description: 'Éclairage architectural.', icon: '💡', tags: ['Lumière', 'Jardin'] },
  { id: 's97', name: 'Cuisine d\'Été Modulaire', category: 'structure', price: 4500, description: 'Plan de travail pierre.', icon: '🍳', tags: ['Structure', 'Luxe'] },
  { id: 's98', name: 'Trellis Bois Losange', category: 'structure', price: 35, description: 'Support pour plantes grimpantes.', icon: '🧇', tags: ['Support', 'Bois'] },
  { id: 's99', name: 'Clôture Aluminium Lame', category: 'structure', price: 150, description: 'Brise-vue contemporain.', icon: '🚪', tags: ['Structure', 'Sécurité'] },
  { id: 's100', name: 'Arche Design Minimaliste', category: 'structure', price: 180, description: 'Passage décoratif acier.', icon: '⛩️', tags: ['Support', 'Design'] }
];
export const MOCK_PROJECTS = [
  { id: 'proj-1', name: 'Jardin de Ville - Paris', date: '2024-03-20', thumbnail: 'https://images.unsplash.com/photo-1558905619-1725426374c2?q=80&w=400&h=300&auto=format&fit=crop' },
  { id: 'proj-2', name: 'Terrasse Contemporaine', date: '2024-03-18', thumbnail: 'https://images.unsplash.com/photo-1590059345025-a18765275d8d?q=80&w=400&h=300&auto=format&fit=crop' },
];