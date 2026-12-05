export const LISTING_CATEGORIES = [
  'Textbooks',
  'Electronics',
  'Supplies',
  'Furniture',
  'Clothing',
  'Other',
] as const;

export const LISTING_CONDITIONS = ['New', 'Like New', 'Good', 'Fair'] as const;

export const PICKUP_LOCATIONS = [
  'TFDL main entrance',
  'MacEwan Hall west entrance',
  'ICT main lobby',
  'Science Theatres',
  'EEEL lobby',
  'Olympic Oval',
] as const;

export const MAX_PRICE_OPTIONS = [
  { label: 'Any', value: undefined },
  { label: '≤ $20', value: 20 },
  { label: '≤ $50', value: 50 },
  { label: '≤ $100', value: 100 },
] as const;
