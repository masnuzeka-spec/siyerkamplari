export const CATEGORIES = [
  { id: 'all', name: 'Tümü (31)' },
  { id: 'iftar', name: 'İftar & Sofra' },
  { id: 'kuran', name: 'Kur’ân & İlim' },
  { id: 'itikaf', name: 'İtikâf & Gece' },
  { id: 'oruc', name: 'Oruç Bilinci' },
  { id: 'infak', name: 'İnfak & İhlâs' },
  { id: 'cihad', name: 'Cihad & Şehadet' },
  { id: 'bayram', name: 'Bayram' }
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
