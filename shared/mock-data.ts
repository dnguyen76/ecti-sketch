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
  {
    id: 'p1',
    name: 'Chêne Majestueux',
    category: 'plant',
    price: 150,
    description: 'A large oak tree providing deep shade.',
    icon: '🌳',
    tags: ['Tree', 'Deciduous', 'Large']
  },
  {
    id: 'p2',
    name: 'Lavande de Provence',
    category: 'plant',
    price: 12,
    description: 'Fragrant purple flowers, attracts bees.',
    icon: '🌿',
    tags: ['Shrub', 'Fragrant', 'Perennial']
  },
  {
    id: 'h1',
    name: 'Dalle de Pierre Bleue',
    category: 'hardscape',
    price: 45,
    description: 'Natural stone paving for patios.',
    icon: '🧱',
    tags: ['Stone', 'Paving', 'Natural']
  },
  {
    id: 'w1',
    name: 'Bassin Zen',
    category: 'water',
    price: 500,
    description: 'Small decorative water feature.',
    icon: '💧',
    tags: ['Water', 'Ornament', 'Zen']
  },
  {
    id: 's1',
    name: 'Pergola en Bois',
    category: 'structure',
    price: 850,
    description: 'Wooden structure for climbing plants.',
    icon: '🛖',
    tags: ['Wood', 'Structure', 'Shade']
  }
];
export const MOCK_PROJECTS = [
  { id: 'proj-1', name: 'Jardin de Ville - Paris', date: '2024-03-20', thumbnail: 'https://images.unsplash.com/photo-1558905619-1725426374c2?q=80&w=400&h=300&auto=format&fit=crop' },
  { id: 'proj-2', name: 'Terrasse Contemporaine', date: '2024-03-18', thumbnail: 'https://images.unsplash.com/photo-1590059345025-a18765275d8d?q=80&w=400&h=300&auto=format&fit=crop' },
];