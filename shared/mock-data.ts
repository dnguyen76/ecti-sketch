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
  // PLANTS - ARBRES (1-10)
  { id: 'p1', name: 'Chêne Majestueux', category: 'plant', price: 150, description: 'Quercus robur - Arbre de grande envergure.', icon: '🌳', tags: ['Arbre', 'Caduc'] },
  { id: 'p2', name: 'Olivier Centenaire', category: 'plant', price: 450, description: 'Olea europaea - Sujet d\'exception.', icon: '🫒', tags: ['Arbre', 'Persistant'] },
  { id: 'p3', name: 'Cerisier du Japon', category: 'plant', price: 85, description: 'Prunus serrulata - Floraison printanière.', icon: '🌸', tags: ['Arbre', 'Fleurs'] },
  { id: 'p4', name: 'Érable du Japon', category: 'plant', price: 95, description: 'Acer palmatum - Feuillage flamboyant.', icon: '🍁', tags: ['Arbre', 'Zen'] },
  { id: 'p5', name: 'Cyprès d\'Italie', category: 'plant', price: 55, description: 'Cupressus sempervirens - Silhouette étroite.', icon: '🌲', tags: ['Arbre', 'Vertical'] },
  { id: 'p6', name: 'Bouleau Blanc', category: 'plant', price: 65, description: 'Betula pendula - Écorce décorative.', icon: '⚪', tags: ['Arbre', 'Caduc'] },
  { id: 'p7', name: 'Magnolia Grandiflora', category: 'plant', price: 120, description: 'Grandes fleurs blanches parfumées.', icon: '🌼', tags: ['Arbre', 'Persistant'] },
  { id: 'p8', name: 'Pin Parasol', category: 'plant', price: 180, description: 'Pinus pinea - Forme sculpturale.', icon: '⛱️', tags: ['Arbre', 'Méditerranéen'] },
  { id: 'p9', name: 'Cèdre du Liban', category: 'plant', price: 210, description: 'Cedrus libani - Port majestueux.', icon: '🌲', tags: ['Arbre', 'Conifère'] },
  { id: 'p10', name: 'Tilleul à petites feuilles', category: 'plant', price: 75, description: 'Tilia cordata - Ombrage idéal.', icon: '🌳', tags: ['Arbre', 'Parfumé'] },
  // PLANTS - ARBUSTES (11-25)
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
  { id: 'p21', name: 'Lilas Mauve', category: 'plant', price: 35, description: 'Syringa vulgaris - Printanier.', icon: '🟣', tags: ['Arbuste', 'Printemps'] },
  { id: 'p22', name: 'Hibiscus Althéa', category: 'plant', price: 26, description: 'Fleurs en trompette.', icon: '🌺', tags: ['Arbuste', 'Soleil'] },
  { id: 'p23', name: 'Troène Commun', category: 'plant', price: 15, description: 'Ligustrum vulgare - Idéal haies.', icon: '🌿', tags: ['Arbuste', 'Persistant'] },
  { id: 'p24', name: 'Seringat Odorant', category: 'plant', price: 24, description: 'Parfum de jasmin.', icon: '✨', tags: ['Arbuste', 'Blanc'] },
  { id: 'p25', name: 'Viorne Boule de Neige', category: 'plant', price: 30, description: 'Viburnum opulus.', icon: '⚪', tags: ['Arbuste', 'Caduc'] },
  // PLANTS - VIVACES & GRAMINÉES (26-45)
  { id: 'p26', name: 'Miscanthus Gracillimus', category: 'plant', price: 16, description: 'Graminée ornementale élégante.', icon: '🌾', tags: ['Graminée', 'Structure'] },
  { id: 'p27', name: 'Sauge Officinale', category: 'plant', price: 8, description: 'Feuillage gris-vert aromatique.', icon: '🍃', tags: ['Vivace', 'Aromatique'] },
  { id: 'p28', name: 'Pivoine de Chine', category: 'plant', price: 22, description: 'Paeonia lactiflora - Grosses fleurs.', icon: '🌸', tags: ['Vivace', 'Prestige'] },
  { id: 'p29', name: 'Graminée Stipa', category: 'plant', price: 14, description: 'Cheveux d\'ange légers.', icon: '🌾', tags: ['Graminée', 'Mouvement'] },
  { id: 'p30', name: 'Heuchera Pourpre', category: 'plant', price: 12, description: 'Feuillage coloré persistant.', icon: '🟣', tags: ['Vivace', 'Couleur'] },
  { id: 'p31', name: 'Glycine de Chine', category: 'plant', price: 38, description: 'Grimpante à grappes violettes.', icon: '🍇', tags: ['Grimpante', 'Parfumé'] },
  { id: 'p32', name: 'Lierre d\'Irlande', category: 'plant', price: 9, description: 'Hedera helix - Couvre-sol efficace.', icon: '🌿', tags: ['Grimpante', 'Ombre'] },
  { id: 'p33', name: 'Agapanthe Bleue', category: 'plant', price: 18, description: 'Fleurs en ombelles élégantes.', icon: '🔵', tags: ['Vivace', 'Été'] },
  { id: 'p34', name: 'Fougère Mâle', category: 'plant', price: 15, description: 'Dryopteris filix-mas.', icon: '🌿', tags: ['Vivace', 'Ombre'] },
  { id: 'p35', name: 'Romarin Rampant', category: 'plant', price: 11, description: 'Rosmarinus officinalis prostratus.', icon: '🌿', tags: ['Aromatique', 'Sec'] },
  { id: 'p36', name: 'Carex Testacea', category: 'plant', price: 13, description: 'Graminée aux reflets orangés.', icon: '🌾', tags: ['Graminée', 'Couleur'] },
  { id: 'p37', name: 'Rudbeckia Jaune', category: 'plant', price: 10, description: 'Floraison lumineuse et durable.', icon: '🌻', tags: ['Vivace', 'Soleil'] },
  { id: 'p38', name: 'Echinacea Purpurea', category: 'plant', price: 12, description: 'Fleurs mellifères.', icon: '🌸', tags: ['Vivace', 'Biodiversité'] },
  { id: 'p39', name: 'Pennisetum Alopecuroides', category: 'plant', price: 15, description: 'Herbe aux écouvillons.', icon: '🌾', tags: ['Graminée', 'Automne'] },
  { id: 'p40', name: 'Géranium Vivace', category: 'plant', price: 9, description: 'Géranium Rozanne - Florifère.', icon: '🟣', tags: ['Vivace', 'Couvre-sol'] },
  { id: 'p41', name: 'Festuca Glauca', category: 'plant', price: 8, description: 'Fétuque bleue en coussin.', icon: '🔵', tags: ['Graminée', 'Rocaille'] },
  { id: 'p42', name: 'Gaura de Lindheimer', category: 'plant', price: 11, description: 'Fleurs papillons blanches.', icon: '🦋', tags: ['Vivace', 'Léger'] },
  { id: 'p43', name: 'Anémone du Japon', category: 'plant', price: 14, description: 'Floraison de fin d\'été.', icon: '🌸', tags: ['Vivace', 'Automne'] },
  { id: 'p44', name: 'Hellebore d\'Hiver', category: 'plant', price: 19, description: 'Rose de Noël.', icon: '❄️', tags: ['Vivace', 'Hiver'] },
  { id: 'p45', name: 'Nepeta Facassenii', category: 'plant', price: 9, description: 'Menthe à chat décorative.', icon: '🟣', tags: ['Vivace', 'Mellifère'] },
  // HARDSCAPE - MINÉRAL & BOIS (46-60)
  { id: 'h1', name: 'Dalle Pierre Bleue', category: 'hardscape', price: 65, description: 'Pierre naturelle belge haute qualité.', icon: '🧱', tags: ['Pierre', 'Terrasse'] },
  { id: 'h2', name: 'Lame Bois IPÉ', category: 'hardscape', price: 110, description: 'Bois exotique classe 4, durable.', icon: '🪵', tags: ['Bois', 'Prestige'] },
  { id: 'h3', name: 'Gravier Blanc Carrare', category: 'hardscape', price: 18, description: 'Concassé pur 8/12mm.', icon: '⚪', tags: ['Minéral', 'Décoratif'] },
  { id: 'h4', name: 'Pas Japonais Grès', category: 'hardscape', price: 25, description: 'Dalle irrégulière en grès naturel.', icon: '⚫', tags: ['Allée', 'Zen'] },
  { id: 'h5', name: 'Bordure Acier Corten', category: 'hardscape', price: 32, description: 'Bordure flexible patinable.', icon: '➖', tags: ['Métal', 'Contemporain'] },
  { id: 'h6', name: 'Pavé Granit Gris', category: 'hardscape', price: 55, description: 'Format 10x10 classique.', icon: '🔲', tags: ['Pierre', 'Allée'] },
  { id: 'h7', name: 'Travertin Beige Mix', category: 'hardscape', price: 48, description: 'Dallage en travertin naturel.', icon: '🧱', tags: ['Pierre', 'Méditerranéen'] },
  { id: 'h8', name: 'Galets de Rivière', category: 'hardscape', price: 14, description: 'Galets ronds polis par l\'eau.', icon: '🔘', tags: ['Minéral', 'Bassin'] },
  { id: 'h9', name: 'Bordure Pave Granit', category: 'hardscape', price: 22, description: 'Finition robuste pour massifs.', icon: '⬜', tags: ['Bordure', 'Granit'] },
  { id: 'h10', name: 'Paillage Ecorce Pin', category: 'hardscape', price: 9, description: 'Limitation de l\'évaporation.', icon: '🍂', tags: ['Naturel', 'Sol'] },
  { id: 'h11', name: 'Ardoise Pilée Noire', category: 'hardscape', price: 16, description: 'Paillis minéral contrasté.', icon: '⬛', tags: ['Minéral', 'Moderne'] },
  { id: 'h12', name: 'Dalle Grès Cérame 2cm', category: 'hardscape', price: 75, description: 'Anti-dérapant, facile d\'entretien.', icon: '🔳', tags: ['Céramique', 'Terrasse'] },
  { id: 'h13', name: 'Stabilisateur Gravier', category: 'hardscape', price: 20, description: 'Nid d\'abeille pour allées carrossables.', icon: '🕸️', tags: ['Technique', 'Allée'] },
  { id: 'h14', name: 'Mur Pierre Sèche', category: 'hardscape', price: 150, description: 'Muret décoratif sans mortier.', icon: '🧱', tags: ['Pierre', 'Artisanat'] },
  { id: 'h15', name: 'Lame Bois Mélèze', category: 'hardscape', price: 55, description: 'Alternative locale durable.', icon: '🪵', tags: ['Bois', 'Naturel'] },
  // WATER - ÉLÉMENTS AQUATIQUES (61-70)
  { id: 'w1', name: 'Miroir d\'eau Design', category: 'water', price: 1200, description: 'Bassin plat à débordement.', icon: '💧', tags: ['Bassin', 'Luxe'] },
  { id: 'w2', name: 'Fontaine Murale Fonte', category: 'water', price: 280, description: 'Style traditionnel européen.', icon: '⛲', tags: ['Fontaine', 'Classique'] },
  { id: 'w3', name: 'Jet d\'eau Vertical', category: 'water', price: 450, description: 'Buse inox avec pompe intégrée.', icon: '🚿', tags: ['Eau', 'Animation'] },
  { id: 'w4', name: 'Bassin Préformé PE', category: 'water', price: 150, description: 'Facile à installer (500L).', icon: '🥣', tags: ['Bassin', 'Kit'] },
  { id: 'w5', name: 'Cascade Lame Inox', category: 'water', price: 380, description: 'Lame d\'eau silencieuse.', icon: '🌊', tags: ['Eau', 'Moderne'] },
  { id: 'w6', name: 'Nénuphar Blanc', category: 'water', price: 32, description: 'Nymphaea alba - Plante flottante.', icon: '🪷', tags: ['Plante', 'Bassin'] },
  { id: 'w7', name: 'Pompe Solaire Flottante', category: 'water', price: 45, description: 'Autonome pour petit bassin.', icon: '☀️', tags: ['Technique', 'Solaire'] },
  { id: 'w8', name: 'Éclairage Submersible', category: 'water', price: 85, description: 'Projecteur LED RGB pour bassin.', icon: '💡', tags: ['Lumière', 'Bassin'] },
  { id: 'w9', name: 'Sphère Granit Fontainière', category: 'water', price: 550, description: 'Décoration bouillonnante.', icon: '🔮', tags: ['Fontaine', 'Minéral'] },
  { id: 'w10', name: 'Caniveau Design Inox', category: 'water', price: 95, description: 'Gestion esthétique des eaux.', icon: '➖', tags: ['Drainage', 'Finition'] },
  // STRUCTURE - AMÉNAGEMENTS (71-80)
  { id: 's1', name: 'Pergola Bioclimatique', category: 'structure', price: 3500, description: 'Aluminium à lames orientables.', icon: '🛖', tags: ['Structure', 'Luxe'] },
  { id: 's2', name: 'Abri Jardin Bois', category: 'structure', price: 1800, description: 'Sapin nordique 10m2.', icon: '🏠', tags: ['Bâtiment', 'Rangement'] },
  { id: 's3', name: 'Banc Public Fonte', category: 'structure', price: 420, description: 'Modèle historique parisien.', icon: '💺', tags: ['Mobilier', 'Classique'] },
  { id: 's4', name: 'Table Jardin Métal', category: 'structure', price: 850, description: 'Design contemporain époxy.', icon: '🍽️', tags: ['Mobilier', 'Moderne'] },
  { id: 's5', name: 'Arche à Rosiers', category: 'structure', price: 110, description: 'Acier thermolaqué noir.', icon: '⛩️', tags: ['Support', 'Fleurs'] },
  { id: 's6', name: 'Brasero de Terrasse', category: 'structure', price: 295, description: 'Acier corten épaisseur 3mm.', icon: '🔥', tags: ['Feu', 'Ambiance'] },
  { id: 's7', name: 'Voile d\'Ombrage Triangulaire', category: 'structure', price: 145, description: 'Protection UV haute densité.', icon: '⛵', tags: ['Ombre', 'Tissu'] },
  { id: 's8', name: 'Pot Carré Terre Cuite', category: 'structure', price: 65, description: 'Fabrication artisanale.', icon: '🏺', tags: ['Décoration', 'Pot'] },
  { id: 's9', name: 'Balisage LED Solaire', category: 'structure', price: 18, description: 'Borne inox avec détecteur.', icon: '🕯️', tags: ['Lumière', 'Solaire'] },
  { id: 's10', name: 'Carré Potager Élevé', category: 'structure', price: 85, description: 'Bois traité classe 3.', icon: '🪴', tags: ['Jardinage', 'Bois'] }
];
export const MOCK_PROJECTS = [
  { id: 'proj-1', name: 'Jardin de Ville - Paris', date: '2024-03-20', thumbnail: 'https://images.unsplash.com/photo-1558905619-1725426374c2?q=80&w=400&h=300&auto=format&fit=crop' },
  { id: 'proj-2', name: 'Terrasse Contemporaine', date: '2024-03-18', thumbnail: 'https://images.unsplash.com/photo-1590059345025-a18765275d8d?q=80&w=400&h=300&auto=format&fit=crop' },
];