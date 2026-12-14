export const CATEGORIES = [
  { id: 'all', label: 'Tümü' },
  { id: 'usul', label: 'Hadis Usulü' },
  { id: 'hafiza', label: 'Hâfıza & Rivayet' },
  { id: 'fikih', label: 'Fıkıh & Tefsir' },
  { id: 'tenkit', label: 'Tenkit & Kitâbet' },
  { id: 'fedakarlik', label: 'İlim Yolculuğu' }
];

export function getCategoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export function getCategoryName(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? (found.name || found.label) : 'Genel';
}

export function getCategoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? (found.label || found.name) : 'Genel';
}
