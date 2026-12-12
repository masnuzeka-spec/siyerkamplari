// Siyer Usulü — Uygulama Ayarları (Tüm Modüllerle Tam Uyumlu)

export const APP_SETTINGS = {
  appName: 'Siyer Usulü',
  shortName: 'Siyer Usulü',
  subtitle: 'Samed Medresesi • 33 Derslik İnteraktif Çalışma',
  portalUrl: 'https://siyerkamplari.com.tr',
  portalLabel: 'Siyer Kampları Ana Sayfa',
  playlistUrl: 'https://www.youtube.com/playlist?list=PLYblxiEFBY-7K-Z9Jx_lO7hCooRGAsoZ-',
  telegramUrl: 'https://t.me/ByKim1',
  contactUrl: 'https://t.me/ByKim1',
  storageKey: 'siyerusulu_state_v1',
  storageVersion: '1.0',
  defaultTheme: 'sepia',
  defaultFontSize: 'md',
  defaults: {
    theme: 'sepia',
    fontScale: 1,
    homeLayout: 'grid'
  },
  themes: [
    { id: 'sepia', label: 'Sepya' },
    { id: 'light', label: 'Aydınlık' },
    { id: 'dark', label: 'Gece' }
  ],
  fontScaleLimits: {
    min: 0.85,
    max: 1.3,
    step: 0.05
  }
};
