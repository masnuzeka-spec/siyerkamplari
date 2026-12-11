export const APP_SETTINGS = {
  appName: 'Efendimiz’in (sas) Ramazanları',
  appSubtitle: '31 Günlük Ramazan Kampı',
  storageKey: 'efendimizin_ramazanlari_v1',
  storageVersion: '1.0.0',
  playlistUrl: 'https://www.youtube.com/playlist?list=PLYblxiEFBY-621tGwzcuyr1-TQ90IdOjg',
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
