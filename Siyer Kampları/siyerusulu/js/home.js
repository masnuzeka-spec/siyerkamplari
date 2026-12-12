// Siyer Usulü — Güvenli Ana Sayfa Görünümü

import { APP_CONTENT } from '../data/app-content.js';
import { APP_SETTINGS } from '../data/app-settings.js';
import { EPISODES, getEpisodeByDay } from '../data/episodes.js';
import { getState, getStatsSummary, setHomeLayout } from './storage.js';
import { openIntroModal } from './layout.js';
import { ICONS, escapeHtml, getDailyEpisodeDay, getDayLabel } from './utils.js';

const CARD_ICONS = {
  episodes: ICONS.calendar,
  quiz: ICONS.quiz,
  game: ICONS.game,
  favorites: ICONS.heart
};

// app-content.js içinde homeCards eksik veya farklı isimli olursa devreye girecek varsayılan kartlar
const DEFAULT_HOME_CARDS = [
  {
    id: 'episodes',
    route: 'episodes',
    title: 'Tüm Bölümler',
    subtitle: '33 dersin özeti, temel ilkeleri ve günlük amelleri'
  },
  {
    id: 'quiz',
    route: 'quiz',
    title: 'Bilgi Testi',
    subtitle: 'Bölüm bazlı ve karma sorularla kendini ölç'
  },
  {
    id: 'game',
    route: 'game',
    title: 'İpucu Oyunu',
    subtitle: 'İpuçlarından Siyer Usulü kavram ve derslerini tahmin et'
  },
  {
    id: 'favorites',
    route: 'favorites',
    title: 'Favoriler & Notlar',
    subtitle: 'Kaydettiğin bölümler, notların ve başarı belgen'
  }
];

export function renderHome(container, onNavigate) {
  const state = getState();
  const stats = getStatsSummary();
  const totalEpisodes = Array.isArray(EPISODES) && EPISODES.length > 0 ? EPISODES.length : 33;
  const totalQuestions = Array.isArray(EPISODES)
    ? EPISODES.reduce((sum, ep) => sum + (Array.isArray(ep.questions) ? ep.questions.length : 0), 0) || totalEpisodes * 5
    : 165;

  const dailyDay = getDailyEpisodeDay(totalEpisodes);
  const dailyEp = getEpisodeByDay(dailyDay) || EPISODES[0] || { day: 1, title: 'Siyer Usulü', konu: 'Siyer Usulü' };
  const progressPct = Math.round((stats.readCount / totalEpisodes) * 100);

  const heroTitle = APP_CONTENT?.heroTitle || APP_SETTINGS?.appName || 'Siyer Usulü';
  const heroDesc =
    APP_CONTENT?.heroDescription ||
    APP_CONTENT?.heroSubtitle ||
    APP_SETTINGS?.subtitle ||
    'Siyer-i Nebî’yi doğru anlama, kaynakları tanıma ve hayata taşıma ilkelerini 33 derste inceleyen interaktif çalışma.';
  const homeCards = Array.isArray(APP_CONTENT?.homeCards) && APP_CONTENT.homeCards.length > 0
    ? APP_CONTENT.homeCards
    : DEFAULT_HOME_CARDS;
  const duaText = APP_CONTENT?.duaText || 'Rabbimiz, ilmimizle amel etmeyi ve Efendimiz’in (sas) izini hakkıyla sürmeyi nasip eylesin.';
  const contactLabel = APP_CONTENT?.contactLabel || 'Görüş ve Öneriler İçin İletişim';
  const contactUrl = APP_SETTINGS?.contactUrl || APP_SETTINGS?.telegramUrl || 'https://t.me/ByKim1';

  container.innerHTML = `
    <div class="home-stack fade-in">
      <section class="home-hero">
        <div class="home-logo-frame">
          <img src="./assets/images/logo.png" alt="${escapeHtml(heroTitle)}" />
        </div>
        <h1>${escapeHtml(heroTitle)}</h1>
        <p class="home-hero-desc justify-text">${escapeHtml(heroDesc)}</p>
        <div class="home-hero-actions">
          <button class="btn btn-primary" id="btn-home-start">${totalEpisodes} Derslik Çalışmaya Başla</button>
          <button class="btn btn-secondary btn-sm" id="btn-home-info">${ICONS.info} Uygulama Hakkında</button>
        </div>
      </section>

      <section class="daily-card">
        <div class="daily-card-content">
          <span class="badge badge-hero">Günün Bölümü • ${escapeHtml(getDayLabel(dailyEp.day))}</span>
          <h2 class="daily-card-title">${escapeHtml(dailyEp.konu || dailyEp.title)}</h2>
          <p class="daily-card-sub">${escapeHtml(dailyEp.title)}</p>
        </div>
        <button class="btn btn-accent" data-open-ep="${dailyEp.day}">Bölüme Git</button>
      </section>

      <div class="home-grid-bar">
        <div class="layout-toggle" role="group" aria-label="Görünüm düzeni">
          <button class="${state.homeLayout === 'grid' ? 'active' : ''}" data-layout="grid" title="Kutu görünümü" aria-label="Kutu görünümü">${ICONS.grid}</button>
          <button class="${state.homeLayout === 'list' ? 'active' : ''}" data-layout="list" title="Liste görünümü" aria-label="Liste görünümü">${ICONS.list}</button>
        </div>
      </div>

      <section class="home-cards ${state.homeLayout === 'list' ? 'list-mode' : ''}">
        ${homeCards
          .map(
            (card) => `
          <button class="nav-card" data-route="${escapeHtml(card.route || card.id)}">
            <span class="nav-card-icon">${CARD_ICONS[card.id] || ICONS.calendar}</span>
            <span class="nav-card-body">
              <span class="nav-card-title" style="display:block;">${escapeHtml(card.title)}</span>
              <span class="nav-card-sub" style="display:block;">${escapeHtml(card.subtitle || '')}</span>
            </span>
          </button>`
          )
          .join('')}
      </section>

      <section class="card">
        <div class="stats-strip">
          <div class="stat-box">
            <div class="stat-num">${stats.readCount} / ${totalEpisodes}</div>
            <div class="stat-label">Tamamlanan Bölüm</div>
          </div>
          <div class="stat-box">
            <div class="stat-num">${stats.solvedCorrect} / ${totalQuestions}</div>
            <div class="stat-label">Doğru Soru</div>
          </div>
          <div class="stat-box">
            <div class="stat-num">${stats.noteCount}</div>
            <div class="stat-label">Tefekkür Notu</div>
          </div>
        </div>
        <div class="progress-track" aria-label="Kamp ilerlemesi">
          <div class="progress-fill" style="width:${progressPct}%"></div>
        </div>
      </section>

      <footer class="home-footer-note">
        <p class="dua-line">${escapeHtml(duaText)}</p>
        <a class="contact-pill" href="${escapeHtml(contactUrl)}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(contactLabel)}
        </a>
      </footer>
    </div>
  `;

  container.querySelector('#btn-home-start')?.addEventListener('click', () => onNavigate('episodes'));
  container.querySelector('#btn-home-info')?.addEventListener('click', () => openIntroModal());
  container.querySelector('[data-open-ep]')?.addEventListener('click', (e) => {
    onNavigate('episode', { day: Number(e.currentTarget.dataset.openEp) });
  });
  container.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => onNavigate(btn.dataset.route));
  });
  container.querySelectorAll('[data-layout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setHomeLayout(btn.dataset.layout);
      renderHome(container, onNavigate);
    });
  });
}
