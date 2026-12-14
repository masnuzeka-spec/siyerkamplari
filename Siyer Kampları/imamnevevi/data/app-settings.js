export const APP_SETTINGS = {
  appName: 'İmâm Nevevî Kampı',
  appSubtitle: '15 Ders • Okuma Takvimi • 10 Canlı Deneme',
  storageKey: 'imam_nevevi_kampi_v2',
  storageVersion: '2.0.0',
  googleApiUrl: 'https://script.google.com/macros/s/AKfycbxemdQxu8xlRiBWtfBlOGc5VD3uKKDfweXdPA_pFwHQzTyD0DVP_DLWkUBZ2QHLpCe_/exec',
  pdfUrl: './imam-nevevi-kampi-ders-notlari.pdf',
  contactUrl: 'https://t.me/ByKim1',
  defaults: {
    theme: 'sepia',
    fontScale: 1,
    homeLayout: 'grid'
  },
  fontScaleLimits: {
    min: 0.85,
    max: 1.25,
    step: 0.05
  },
  themes: [
    {
      id: 'sepia',
      name: 'Kitap Kağıdı',
      desc: 'Sıcak sepya (Varsayılan)',
      swatch: '#F5EFE2'
    },
    {
      id: 'light',
      name: 'Fildişi & Zümrüt',
      desc: 'Aydınlık ve ferah',
      swatch: '#FFFFFF'
    },
    {
      id: 'dark',
      name: 'Gece & Kandil',
      desc: 'Gece okuması için',
      swatch: '#0D1619'
    },
    {
      id: 'emerald',
      name: 'Zümrüt Medrese',
      desc: 'Yumuşak zümrüt tonu',
      swatch: '#DFEAE3'
    }
  ]
};
