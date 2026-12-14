export const CATEGORIES = [
  { id: 'all', name: 'Tümü (31)' },
  { id: 'ibadet', name: 'İbadet & Sünnet' },
  { id: 'kuran', name: 'Kur’ân & İlim' },
  { id: 'bedir', name: 'Bedir & Cihad' },
  { id: 'fetih', name: 'Mekke’nin Fethi' },
  { id: 'ahlak', name: 'Aile & Ahlâk' },
  { id: 'davet', name: 'Davet & Strateji' },
  { id: 'bayram', name: 'Fitre & Bayram' }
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
