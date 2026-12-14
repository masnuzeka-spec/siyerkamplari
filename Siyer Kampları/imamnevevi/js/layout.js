import { APP_SETTINGS } from '../data/app-settings.js';
import { APP_CONTENT } from '../data/app-content.js';
import { getState, setTheme, stepFontScale } from './storage.js';
import { escapeHtml, ICONS, showToast } from './utils.js';

let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

export function renderHeader(onNavigate) {
  const header = document.getElementById('app-header');
  if (!header) return;

  header.innerHTML = `
    <div class="portal-bar">
      <div class="portal-bar-inner">
        <a class="portal-back-link" href="https://siyerkamplari.com.tr" rel="noopener">
          ${ICONS.back}
          <span>Siyer Kampları’na Dön</span>
        </a>
        <button class="portal-install-btn" id="btn-install-open" title="Uygulamayı telefona yükle">
          ${ICONS.install}
          <span>Telefona Yükle</span>
        </button>
      </div>
    </div>
    <div class="header-inner">
      <div class="brand-wrap" id="brand-home-btn" role="button" tabindex="0" aria-label="Ana sayfaya dön">
        <div class="brand-logo">
          <img src="./assets/images/logo.png" alt="İmâm Nevevî Kampı" />
        </div>
        <div class="brand-text">
          <div class="brand-title">${escapeHtml(APP_SETTINGS.appName)}</div>
          <div class="brand-sub">${escapeHtml(APP_SETTINGS.appSubtitle)}</div>
        </div>
      </div>

      <div class="header-actions">
        <button class="icon-btn" id="btn-font-dec" title="Yazı boyutunu küçült" aria-label="Yazıyı küçült">A-</button>
        <button class="icon-btn" id="btn-font-inc" title="Yazı boyutunu büyüt" aria-label="Yazıyı büyüt">A+</button>
        <button class="icon-btn" id="btn-theme-open" title="Tema seç" aria-label="Tema seç">${ICONS.palette}</button>
      </div>
    </div>
  `;

  const goHome = () => onNavigate('home');
  header.querySelector('#brand-home-btn')?.addEventListener('click', goHome);
  header.querySelector('#brand-home-btn')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') goHome();
  });

  header.querySelector('#btn-font-dec')?.addEventListener('click', () => {
    const scale = stepFontScale(-APP_SETTINGS.fontScaleLimits.step);
    showToast(`Yazı boyutu: %${Math.round(scale * 100)}`);
  });
  header.querySelector('#btn-font-inc')?.addEventListener('click', () => {
    const scale = stepFontScale(APP_SETTINGS.fontScaleLimits.step);
    showToast(`Yazı boyutu: %${Math.round(scale * 100)}`);
  });
  header.querySelector('#btn-theme-open')?.addEventListener('click', openThemeModal);
  header.querySelector('#btn-install-open')?.addEventListener('click', openInstallModal);
}

export function renderBottomNav(activeRoute, onNavigate) {
  const nav = document.getElementById('app-bottom-nav');
  if (!nav) return;

  const items = [
    { id: 'home', label: 'Ana Sayfa', icon: ICONS.home },
    { id: 'episodes', label: '15 Ders', icon: ICONS.calendar },
    { id: 'reading', label: 'Okuma', icon: ICONS.list },
    { id: 'quiz', label: 'Denemeler', icon: ICONS.quiz },
    { id: 'favorites', label: 'Favoriler', icon: ICONS.heart }
  ];

  const normalized = activeRoute === 'episode' ? 'episodes' : activeRoute;

  nav.innerHTML = `
    <div class="bottom-nav-inner">
      ${items
        .map(
          (item) => `
          <button class="nav-item ${normalized === item.id ? 'active' : ''}" data-nav="${item.id}">
            ${item.icon}
            <span>${item.label}</span>
          </button>`
        )
        .join('')}
    </div>
  `;

  nav.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => onNavigate(btn.dataset.nav));
  });
}

export function openModal(title, bodyHtml) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.setAttribute('aria-hidden', 'false');
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="modal-header">
          <h3 class="modal-title">${escapeHtml(title)}</h3>
          <button class="icon-btn" id="modal-close-btn" aria-label="Kapat">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    </div>
  `;
  root.querySelector('#modal-close-btn')?.addEventListener('click', closeModal);
  root.querySelector('#modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}

export function openThemeModal() {
  const current = getState().theme;
  const html = `
    <div class="theme-grid">
      ${APP_SETTINGS.themes
        .map(
          (t) => `
        <button class="theme-option ${current === t.id ? 'active' : ''}" data-theme-pick="${t.id}">
          <span class="theme-swatch" style="background:${t.swatch}"></span>
          <div>
            <div class="theme-opt-name">${escapeHtml(t.name)}</div>
            <div class="theme-opt-desc">${escapeHtml(t.desc)}</div>
          </div>
        </button>`
        )
        .join('')}
    </div>
  `;
  openModal('Okuma Teması Seç', html);
  document.querySelectorAll('[data-theme-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTheme(btn.dataset.themePick);
      showToast('Tema güncellendi');
      closeModal();
    });
  });
}

export function openInstallModal() {
  const canDirectInstall = Boolean(deferredInstallPrompt);
  const html = `
    <p style="margin-bottom:12px;">Bu uygulamayı telefonunun ana ekranına ekleyerek çevrimdışı ders notlarına ve okuma takvimine tek dokunuşla ulaşabilirsin.</p>
    ${
      canDirectInstall
        ? `<button class="btn btn-primary" id="btn-trigger-pwa" style="width:100%;margin-bottom:14px;">Şimdi Ana Ekrana Yükle</button>`
        : ''
    }
    <div class="install-steps">
      <div class="install-step">
        <strong>Android (Chrome):</strong> Sağ üstteki üç nokta (⋮) menüsünden <em>"Ana ekrana ekle"</em> veya <em>"Uygulamayı yükle"</em> seçeneğine dokun.
      </div>
      <div class="install-step">
        <strong>iPhone / iPad (Safari):</strong> Alttaki <em>Paylaş</em> simgesine dokun ve listeden <em>"Ana Ekrana Ekle"</em> seçeneğini seç.
      </div>
    </div>
  `;
  openModal('Telefona Uygulama Olarak Yükle', html);
  document.querySelector('#btn-trigger-pwa')?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    closeModal();
  });
}

export function openIntroModal(onDone) {
  const html = `
    <div class="intro-paragraphs">
      ${APP_CONTENT.introModal.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
    </div>
    <button class="btn btn-primary" id="btn-intro-ok" style="width:100%;margin-top:16px;">Kampa Başla</button>
  `;
  openModal(APP_CONTENT.introModal.title, html);
  document.querySelector('#btn-intro-ok')?.addEventListener('click', () => {
    closeModal();
    if (onDone) onDone();
  });
}
