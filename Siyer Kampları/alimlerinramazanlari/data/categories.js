export const CATEGORIES = [
  { id: 'all', name: 'Tümü (30)' },
  { id: 'ilim', name: 'İlim & Tefsir' },
  { id: 'sunnet', name: 'Sünnet & Hadis' },
  { id: 'ihya', name: 'Oruç & İhyâ' },
  { id: 'sabir', name: 'Zindan & Sabır' },
  { id: 'davet', name: 'Davet & İrşad' },
  { id: 'cihad', name: 'Cihad & Direniş' },
  { id: 'bayram', name: 'Kadir & Bayram' }
];

export function getCategoryById(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId) || null;
}

export function getCategoryName(categoryId) {
  const found = getCategoryById(categoryId);
  return found ? found.name : 'Ramazan';
}

export function getCategoryLabel(categoryId) {
  return getCategoryName(categoryId);
}
