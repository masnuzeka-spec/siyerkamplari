export const CATEGORIES = [
  { id: 'all', label: 'Tümü (15)' },
  { id: 'siyer', label: 'Siyer & Hayat' },
  { id: '40hadis', label: '40 Hadis Okumaları' },
  { id: 'usul', label: 'Hadis Usulü & Eserler' },
  { id: 'akaid', label: 'Akaid & İrfan' }
];

export function getCategoryById(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId) || null;
}

export function getCategoryName(categoryId) {
  const found = getCategoryById(categoryId);
  return found ? found.label : (categoryId || '');
}

export function getCategoryLabel(categoryId) {
  return getCategoryName(categoryId);
}
