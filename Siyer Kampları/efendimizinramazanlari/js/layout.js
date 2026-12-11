import { APP_SETTINGS } from '../data/app-settings.js';
import { APP_CONTENT } from '../data/app-content.js';
import { getState, setTheme, stepFontScale } from './storage.js';
import { ICONS, escapeHtml, showToast } from './utils.js';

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
        <button class="portal-install-btn" id="btn-install-open" title="Telefona yükle">
          ${ICONS.install}
          <span>Telefona Yükle</span>
        </button>
      </div>
    </div>
    <div class="header-inner">
      <button class="header-brand" data-go="home" aria-label="Ana sayfaya dön">
        <span class="header-logo-wrap">
          <img src="./assets/images/logo.png" alt="Efendimiz’in (sas) Ramazanları" />
        </span>
        <span class="header-title-group">
          <span class="header-title">${escapeHtml(APP_SETTINGS.appName)}</span>
          <span class="header-sub">${escapeHtml(APP_SETTINGS.appSubtitle)}</span>
        </span>
      </button>

      <div class="header-actions">
        <div class="font-ctl-group" role="group" aria-label="Yazı boyutu">
          <button class="icon-btn" id="btn-font-dec" title="Yazıyı küçült" aria-label="Yazıyı küçült">A-</button>
          <button class="icon-btn" id="btn-font-inc" title="Yazıyı büyüt" aria-label="Yazıyı büyüt">A+</button>
        </div>
        <button class="icon-btn" id="btn-theme-open" title="Tema seç" aria-label="Tema seç">${ICONS.palette}</button>
      </div>
    </div>
  `;

  header.querySelector('[data-go="home"]')?.addEventListener('click', () => onNavigate('home'));
  header.querySelector('#btn-font-dec')?.addEventListener('click', () => {
    const scale = stepFontScale(-APP_SETTINGS.fontScaleLimits.step);
    showToast(`Yazı ölçeği: %${Math.round(scale * 100)}`);
  });
  header.querySelector('#btn-font-inc')?.addEventListener('click', () => {
    const scale = stepFontScale(APP_SETTINGS.fontScaleLimits.step);
    showToast(`Yazı ölçeği: %${Math.round(scale * 100)}`);
  });
  header.querySelector('#btn-theme-open')?.addEventListener('click', openThemeModal);
  header.querySelector('#btn-install-open')?.addEventListener('click', openInstallModal);
}

export function renderBottomNav(activeRoute, onNavigate) {
  const nav = document.getElementById('app-bottom-nav');
  if (!nav) return;

  const items = [
    { id: 'home', label: 'Ana Sayfa', icon: ICONS.home },
    { id: 'episodes', label: '31 Gün', icon: ICONS.calendar },
    { id: 'quiz', label: 'Testler', icon: ICONS.quiz },
    { id: 'game', label: 'Oyun', icon: ICONS.game },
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
  root.classList.add('open');
  root.setAttribute('aria-hidden', 'false');
  root.innerHTML = `
    <div class="modal-panel" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <div class="modal-head">
        <h3>${escapeHtml(title)}</h3>
        <button class="modal-close" id="modal-close-btn" aria-label="Kapat">✕</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
    </div>
  `;

  root.querySelector('#modal-close-btn')?.addEventListener('click', closeModal);
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.remove('open');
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
          <span>
            <span class="theme-name">${escapeHtml(t.name)}</span>
            <span class="theme-desc">${escapeHtml(t.desc)}</span>
          </span>
        </button>`
        )
        .join('')}
    </div>
  `;
  openModal('Tema Seçimi', html);

  document.querySelectorAll('[data-theme-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTheme(btn.dataset.themePick);
      const picked = APP_SETTINGS.themes.find((t) => t.id === btn.dataset.themePick);
      showToast(`Tema: ${picked ? picked.name : 'Güncellendi'}`);
      openThemeModal();
    });
  });
}

export function openInstallModal() {
  const hasNative = Boolean(deferredInstallPrompt);
  const html = `
    <div style="display:flex;flex-direction:column;gap:12px;font-size:0.88rem;">
      <p class="justify-text">Uygulamayı telefonunuzun ana ekranına ekleyerek çevrimdışı önbellek desteğiyle tam ekran kullanabilirsiniz.</p>
      ${
        hasNative
          ? `<button class="btn btn-primary btn-block" id="btn-native-install">Uygulamayı Şimdi Yükle</button>`
          : ''
      }
      <div class="card card-tight">
        <strong>Android (Chrome / Edge):</strong>
        <p style="margin-top:4px;color:var(--text-secondary);">Tarayıcının sağ üstündeki üç nokta (⋮) menüsüne dokunup <strong>“Ana ekrana ekle”</strong> veya <strong>“Uygulamayı yükle”</strong> seçeneğini onaylayın.</p>
      </div>
      <div class="card card-tight">
        <strong>iPhone / iPad (Safari):</strong>
        <p style="margin-top:4px;color:var(--text-secondary);">Alt çubuktaki <strong>Paylaş</strong> simgesine dokunup <strong>“Ana Ekrana Ekle”</strong> seçeneğini seçin.</p>
      </div>
    </div>
  `;
  openModal('Telefona Uygulama Olarak Yükle', html);

  document.getElementById('btn-native-install')?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    closeModal();
  });
}

export function openIntroModal(onDone) {
  const { title, paragraphs } = APP_CONTENT.introModal;
  const html = `
    <div style="display:flex;flex-direction:column;gap:11px;font-size:0.9rem;">
      ${paragraphs.map((p) => `<p class="justify-text">${escapeHtml(p)}</p>`).join('')}
      <button class="btn btn-primary btn-block" id="btn-intro-start" style="margin-top:6px;">Keşfetmeye Başla</button>
    </div>
  `;
  openModal(title, html);
  document.getElementById('btn-intro-start')?.addEventListener('click', () => {
    closeModal();
    if (onDone) onDone();
  });
}
