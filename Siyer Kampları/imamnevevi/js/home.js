import { APP_CONTENT } from '../data/app-content.js';
import { APP_SETTINGS } from '../data/app-settings.js';
import { getEpisodeByDay, TOTAL_EPISODES, TOTAL_QUESTIONS } from '../data/episodes.js';
import { getState, getStatsSummary, setHomeLayout } from './storage.js';
import { escapeHtml, getDailyEpisodeDay, getDayLabel, ICONS } from './utils.js';

const CARD_ICON_MAP = {
  episodes: ICONS.calendar,
  reading: ICONS.list,
  quiz: ICONS.quiz,
  game: ICONS.game,
  favorites: ICONS.heart
};

export function renderHome(container, onNavigate) {
  const state = getState();
  const stats = getStatsSummary();
  const dailyDay = getDailyEpisodeDay(TOTAL_EPISODES);
  const dailyEp = getEpisodeByDay(dailyDay) || getEpisodeByDay(1);
  const lastEp = state.lastDay ? getEpisodeByDay(state.lastDay) : null;
  const readingTotal = APP_CONTENT.readingPlan.length;
  const pool = APP_CONTENT.hadithPool || [];
  let hadithIdx = new Date().getDate() % Math.max(1, pool.length);

  const progressPct = Math.round((stats.readCount / TOTAL_EPISODES) * 100);
  const readingPct = Math.round((stats.readingCount / readingTotal) * 100);

  container.innerHTML = `
    <section class="hero-card">
      <div class="hero-top">
        <div class="hero-logo">
          <img src="./assets/images/logo.png" alt="İmâm Nevevî Kampı" />
        </div>
        <div class="hero-copy">
          <h1>${escapeHtml(APP_CONTENT.heroTitle)}</h1>
          <p>${escapeHtml(APP_CONTENT.heroDescription)}</p>
        </div>
      </div>

      <div class="hero-actions">
        <button class="btn btn-primary" id="btn-home-start">15 Bölümlük Kampa Başla</button>
        <a class="btn btn-secondary" href="${APP_SETTINGS.pdfUrl}" target="_blank" rel="noopener">
          ${ICONS.download} 75 Sayfalık Ders Notları (PDF)
        </a>
      </div>

      <div class="hero-progress-wrap">
        <div class="hero-progress-row">
          <span>Ders İlerlemesi: <strong>${stats.readCount} / ${TOTAL_EPISODES}</strong></span>
          <span>%${progressPct}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${progressPct}%"></div>
        </div>
      </div>
    </section>

    ${
      lastEp
        ? `
      <section class="continue-card card" id="btn-continue-last" role="button" tabindex="0">
        <div class="continue-badge">Kaldığın Yerden Devam Et</div>
        <div class="continue-row">
          <div>
            <strong>${getDayLabel(lastEp.day)} — ${escapeHtml(lastEp.title)}</strong>
            <p>${escapeHtml(lastEp.subtitle)}</p>
          </div>
          <span class="btn btn-primary btn-sm">Dersi Aç</span>
        </div>
      </section>
    `
        : ''
    }

    <section class="hadith-card card">
      <div class="hadith-head">
        <span class="badge badge-gold">İmâm Nevevî’nin 40 Hadisinden • Günün Hadisi</span>
        <button class="btn btn-secondary btn-sm" id="btn-next-hadith" type="button">Başka Hadis</button>
      </div>
      <p class="hadith-ar" id="hadith-ar" dir="rtl">${escapeHtml(pool[hadithIdx]?.arapca || '')}</p>
      <p class="hadith-tr" id="hadith-tr">${escapeHtml(pool[hadithIdx]?.turkce || '')}</p>
    </section>

    <section class="daily-spotlight card">
      <div class="daily-spotlight-head">
        <span class="badge badge-primary">Günün Dersi • ${getDayLabel(dailyEp.day)}</span>
        <span class="daily-subtitle">${escapeHtml(dailyEp.subtitle)}</span>
      </div>
      <h2 class="daily-title">${escapeHtml(dailyEp.title)}</h2>
      <p class="daily-quote">“${escapeHtml(dailyEp.quote)}”</p>
      <div class="daily-actions">
        <button class="btn btn-primary btn-sm" id="btn-open-daily">Dersi Oku</button>
        <button class="btn btn-secondary btn-sm" id="btn-daily-quiz">5 Soruluk Testi Çöz</button>
      </div>
    </section>

    <section class="stats-strip">
      <div class="stat-box">
        <div class="stat-num">${stats.readCount} / ${TOTAL_EPISODES}</div>
        <div class="stat-lbl">Okunan Ders</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">${stats.readingCount} / ${readingTotal}</div>
        <div class="stat-lbl">Okuma Günü (%${readingPct})</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">${stats.solvedCorrect} / ${TOTAL_QUESTIONS}</div>
        <div class="stat-lbl">Doğru Soru</div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>Kamp Bölümleri</h2>
        <div class="layout-toggle" role="group" aria-label="Görünüm düzeni">
          <button class="icon-btn ${state.homeLayout === 'grid' ? 'active' : ''}" id="btn-layout-grid" title="Izgara görünümü">${ICONS.grid}</button>
          <button class="icon-btn ${state.homeLayout === 'list' ? 'active' : ''}" id="btn-layout-list" title="Liste görünümü">${ICONS.list}</button>
        </div>
      </div>

      <div class="home-cards ${state.homeLayout === 'list' ? 'is-list' : ''}">
        ${APP_CONTENT.homeCards
          .map(
            (card) => `
          <button class="home-nav-card" data-route="${card.route}">
            <div class="home-card-icon">${CARD_ICON_MAP[card.id] || ICONS.calendar}</div>
            <div class="home-card-body">
              <div class="home-card-title">${escapeHtml(card.title)}</div>
              <div class="home-card-sub">${escapeHtml(card.subtitle)}</div>
            </div>
          </button>`
          )
          .join('')}
      </div>
    </section>

    <footer class="home-footer">
      <p class="dua-line">${escapeHtml(APP_CONTENT.duaText)}</p>
      <a class="contact-link" href="${APP_SETTINGS.contactUrl}" target="_blank" rel="noopener">
        ${ICONS.external} ${escapeHtml(APP_CONTENT.contactLabel)}
      </a>
    </footer>
  `;

  container.querySelector('#btn-home-start')?.addEventListener('click', () => onNavigate('episodes'));
  container.querySelector('#btn-continue-last')?.addEventListener('click', () => {
    if (lastEp) onNavigate('episode', { day: lastEp.day });
  });
  container.querySelector('#btn-open-daily')?.addEventListener('click', () => onNavigate('episode', { day: dailyEp.day }));
  container.querySelector('#btn-daily-quiz')?.addEventListener('click', () => onNavigate('quiz', { day: dailyEp.day, tab: 'offline' }));

  container.querySelector('#btn-next-hadith')?.addEventListener('click', () => {
    if (!pool.length) return;
    hadithIdx = (hadithIdx + 1) % pool.length;
    const arEl = container.querySelector('#hadith-ar');
    const trEl = container.querySelector('#hadith-tr');
    if (arEl) arEl.textContent = pool[hadithIdx].arapca;
    if (trEl) trEl.textContent = pool[hadithIdx].turkce;
  });

  container.querySelector('#btn-layout-grid')?.addEventListener('click', () => {
    setHomeLayout('grid');
    renderHome(container, onNavigate);
  });
  container.querySelector('#btn-layout-list')?.addEventListener('click', () => {
    setHomeLayout('list');
    renderHome(container, onNavigate);
  });

  container.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => onNavigate(btn.dataset.route));
  });
}
