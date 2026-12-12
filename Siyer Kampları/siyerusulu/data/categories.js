export const CATEGORIES = [
  { id: 'all', name: 'Tümü', label: 'Tümü' },
  { id: 'usul', name: 'Siyer Usulü & İlim', label: 'Siyer Usulü & İlim' },
  { id: 'cografya', name: 'Siyer Coğrafyası & İnançlar', label: 'Siyer Coğrafyası & İnançlar' },
  { id: 'nubuvvet', name: 'Nübüvvet & Vahiy Süreci', label: 'Nübüvvet & Vahiy Süreci' },
  { id: 'gorevler', name: 'Nebevî Görevler', label: 'Nebevî Görevler' },
  { id: 'ornek', name: 'Örnek Şahsiyet (sas)', label: 'Örnek Şahsiyet (sas)' }
];

export function getCategoryById(id) {
  return CATEGORIES.find((cat) => cat.id === id) || null;
}

export function getCategoryName(id) {
  const found = getCategoryById(id);
  return found ? found.name : 'Genel';
}

export function getCategoryLabel(id) {
  const found = getCategoryById(id);
  return found ? found.label : 'Genel';
}
