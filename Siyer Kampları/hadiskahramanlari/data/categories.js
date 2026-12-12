// Hadis Kahramanları — Kategori Tanımları ve Yardımcı Fonksiyonlar

export const CATEGORIES = [
  { id: 'all', label: 'Tümü' },
  { id: 'usul', label: 'Hadis Usulü' },
  { id: 'hafiza', label: 'Hâfıza & Rivayet' },
  { id: 'fikih', label: 'Fıkıh & Tefsir' },
  { id: 'tenkit', label: 'Tenkit & Kitâbet' },
  { id: 'fedakarlik', label: 'İlim Yolculuğu' }
];

/**
 * Verilen kategori kimliğine (id) karşılık gelen Türkçe kategori adını döndürür.
 * @param {string} categoryId
 * @returns {string}
 */
export function getCategoryName(categoryId) {
  const found = CATEGORIES.find((cat) => cat.id === categoryId);
  return found ? found.label : (categoryId || '');
}

/**
 * Verilen kategori kimliğine ait tüm kategori nesnesini döndürür.
 * @param {string} categoryId
 * @returns {{id: string, label: string} | null}
 */
export function getCategoryById(categoryId) {
  return CATEGORIES.find((cat) => cat.id === categoryId) || null;
}

/**
 * getCategoryName için alternatif takma ad (uyumluluk amaçlı).
 * @param {string} categoryId
 * @returns {string}
 */
export function getCategoryLabel(categoryId) {
  return getCategoryName(categoryId);
}
