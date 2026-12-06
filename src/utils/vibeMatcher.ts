import { PRODUCTS } from '../data/products';
import type { Product } from '../types';

export type VibePreset = 'Aesthetic' | 'Cool' | 'Birthday' | 'Tech' | 'Cozy';

export const VIBE_PRESETS: VibePreset[] = [
  'Aesthetic',
  'Cool',
  'Birthday',
  'Tech',
  'Cozy',
];

const VIBE_PRODUCT_IDS: Record<VibePreset, string[]> = {
  Aesthetic: [
    'hm-04',
    'hm-01',
    'cl-02',
    'cl-04',
    'hm-02',
    'cl-07',
    'hm-06',
    'hm-09',
    'hm-10',
    'cl-17',
    'hm-05',
    'hm-08',
  ],
  Cool: [
    'cl-01',
    'cl-03',
    'cl-06',
    'gd-01',
    'cl-05',
    'cl-08',
    'gd-04',
    'gd-08',
    'cl-10',
    'cl-15',
    'gd-03',
    'cl-16',
  ],
  Birthday: [
    'gd-04',
    'hm-04',
    'cl-06',
    'hm-01',
    'gd-01',
    'hm-02',
    'cl-04',
    'gd-06',
    'hm-06',
    'cl-13',
    'gd-08',
    'hm-09',
  ],
  Tech: [
    'gd-01',
    'gd-04',
    'gd-08',
    'gd-03',
    'gd-02',
    'gd-05',
    'gd-06',
    'gd-07',
    'gd-09',
    'gd-10',
  ],
  Cozy: [
    'hm-01',
    'hm-02',
    'hm-03',
    'hm-04',
    'hm-05',
    'hm-06',
    'hm-07',
    'hm-08',
    'hm-09',
    'hm-10',
  ],
};

export type VibeMatchResult = {
  reply: string;
  products: Product[];
};

export function matchProductsForVibe(query: string): VibeMatchResult {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    const defaultIds = VIBE_PRODUCT_IDS.Aesthetic;
    const products = defaultIds
      .map(id => PRODUCTS.find(p => p.id === id))
      .filter((p): p is Product => Boolean(p));
    return {
      reply: `Here are curated drops for an Aesthetic vibe:`,
      products,
    };
  }

  const matchedPreset = VIBE_PRESETS.find(
    preset => normalized === preset.toLowerCase() || normalized.includes(preset.toLowerCase()),
  );

  if (matchedPreset) {
    const ids = VIBE_PRODUCT_IDS[matchedPreset];
    const products = ids
      .map(id => PRODUCTS.find(p => p.id === id))
      .filter((p): p is Product => Boolean(p));
    return {
      reply: `Curated ${products.length} ${matchedPreset} drops for you:`,
      products,
    };
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const keywordMatches = PRODUCTS.filter(product => {
    const haystack = `${product.name} ${product.brand} ${product.category}`.toLowerCase();
    return tokens.some(tok => haystack.includes(tok));
  });

  if (keywordMatches.length > 0) {
    return {
      reply: `Found ${keywordMatches.length} matching drops for "${query.trim()}":`,
      products: keywordMatches,
    };
  }

  const fallback = [...PRODUCTS]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);
  return {
    reply: `Top rated picks inspired by "${query.trim()}":`,
    products: fallback,
  };
}
