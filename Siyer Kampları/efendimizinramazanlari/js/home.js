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

export function renderHome(container, onNavigate) {
  const state = getState();
  const stats = getStatsSummary();
  const dailyDay = getDailyEpisodeDay(EPISODES.length);
  const dailyEp = getEpisodeByDay(dailyDay);
  const progressPct = Math.round((stats.readCount / EPISODES.length) * 100);

  container.innerHTML = `
    <div class="home-stack fade-in">
      <section class="home-hero">
        <div class="home-logo-frame">
          <img src="./assets/images/logo.png" alt="Efendimiz’in (sas) Ramazanları" />
        </div>
        <h1>${escapeHtml(APP_CONTENT.heroTitle)}</h1>
        <p class="home-hero-desc justify-text">${escapeHtml(APP_CONTENT.heroDescription)}</p>
        <div class="home-hero-actions">
          <button class="btn btn-primary" id="btn-home-start">31 Günlük Kampa Başla</button>
          <button class="btn btn-secondary btn-sm" id="btn-home-info">${ICONS.info} Uygulama Hakkında</button>
        </div>
      </section>

      <section class="daily-card">
        <div class="daily-card-content">
          <span class="badge badge-hero">Günün Bölümü • ${escapeHtml(getDayLabel(dailyEp.day))}</span>
          <h2 class="daily-card-title">${escapeHtml(dailyEp.tema)}</h2>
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
        ${APP_CONTENT.homeCards
          .map(
            (card) => `
          <button class="nav-card" data-route="${card.route}">
            <span class="nav-card-icon">${CARD_ICONS[card.id] || ICONS.calendar}</span>
            <span class="nav-card-body">
              <span class="nav-card-title" style="display:block;">${escapeHtml(card.title)}</span>
              <span class="nav-card-sub" style="display:block;">${escapeHtml(card.subtitle)}</span>
            </span>
          </button>`
          )
          .join('')}
      </section>

      <section class="card">
        <div class="stats-strip">
          <div class="stat-box">
            <div class="stat-num">${stats.readCount} / 31</div>
            <div class="stat-label">Tamamlanan Gün</div>
          </div>
          <div class="stat-box">
            <div class="stat-num">${stats.solvedCorrect} / 155</div>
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
        <p class="dua-line">${escapeHtml(APP_CONTENT.duaText)}</p>
        <a class="contact-pill" href="${APP_SETTINGS.contactUrl}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(APP_CONTENT.contactLabel)}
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
