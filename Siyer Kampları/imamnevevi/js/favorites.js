import { getEpisodeByDay, TOTAL_EPISODES, TOTAL_QUESTIONS } from '../data/episodes.js';
import { getState, getStatsSummary } from './storage.js';
import { downloadCertificate } from './sharing.js';
import { escapeHtml, getDayLabel, ICONS } from './utils.js';

let activeTab = 'favs';

export function renderFavorites(container, onNavigate) {
  const state = getState();
  const stats = getStatsSummary();

  const favEpisodes = state.favorites.map((d) => getEpisodeByDay(d));
  const readEpisodes = state.readDays.map((d) => getEpisodeByDay(d));
  const noteEntries = Object.entries(state.notes)
    .map(([day, text]) => ({ ep: getEpisodeByDay(Number(day)), text }))
    .sort((a, b) => a.ep.day - b.ep.day);

  let contentHtml = '';
  if (activeTab === 'favs') {
    contentHtml = favEpisodes.length
      ? `<div class="calendar-grid">
          ${favEpisodes
            .map(
              (ep) => `
            <button class="episode-card" data-open-day="${ep.day}">
              <div class="episode-card-top">
                <span class="day-pill">${escapeHtml(getDayLabel(ep.day))}</span>
                <span style="color:var(--accent);">★</span>
              </div>
              <div class="episode-card-sahabi">${escapeHtml(ep.konu)}</div>
              <div class="episode-card-title">${escapeHtml(ep.title)}</div>
            </button>`
            )
            .join('')}
        </div>`
      : `<div class="empty-state">
          <h3>Henüz favori bölüm eklenmedi</h3>
          <p>Beğendiğin bölümlerin içinden “Favorilere Ekle” düğmesiyle burada kendi listeni oluşturabilirsin.</p>
        </div>`;
  } else if (activeTab === 'notes') {
    contentHtml = noteEntries.length
      ? `<div style="display:flex;flex-direction:column;gap:10px;">
          ${noteEntries
            .map(
              ({ ep, text }) => `
            <div class="card card-tight">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                <span class="badge">${escapeHtml(getDayLabel(ep.day))} • ${escapeHtml(ep.konu)}</span>
                <button class="btn btn-secondary btn-sm" data-open-day="${ep.day}">Bölüme Git</button>
              </div>
              <p class="justify-text" style="font-size:0.88rem;">${escapeHtml(text)}</p>
            </div>`
            )
            .join('')}
        </div>`
      : `<div class="empty-state">
          <h3>Henüz tefekkür notun yok</h3>
          <p>Her bölüm sayfasının altındaki “Kişisel Tefekkür Notum” alanına kaydettiğin notlar burada toplanır.</p>
        </div>`;
  } else {
    contentHtml = readEpisodes.length
      ? `<div class="calendar-grid">
          ${readEpisodes
            .map(
              (ep) => `
            <button class="episode-card done" data-open-day="${ep.day}">
              <div class="episode-card-top">
                <span class="day-pill">${escapeHtml(getDayLabel(ep.day))}</span>
                <span class="badge badge-success">Tamam</span>
              </div>
              <div class="episode-card-sahabi">${escapeHtml(ep.konu)}</div>
              <div class="episode-card-title">${escapeHtml(ep.title)}</div>
            </button>`
            )
            .join('')}
        </div>`
      : `<div class="empty-state">
          <h3>Henüz tamamlanan gün işaretlenmedi</h3>
          <p>Bölümleri okudukça veya izledikçe “Okudum / İzledim” düğmesine basarak kamp ilerlemeni takip edebilirsin.</p>
        </div>`;
  }

  container.innerHTML = `
    <div class="fade-in">
      <div class="section-head">
        <h1>Favoriler, Notlar & Belge</h1>
        <span class="section-head-meta">${stats.readCount} / ${TOTAL_EPISODES} Ders</span>
      </div>

      <div class="seg-tabs" role="tablist">
        <button class="seg-tab ${activeTab === 'favs' ? 'active' : ''}" data-seg="favs">Favoriler (${favEpisodes.length})</button>
        <button class="seg-tab ${activeTab === 'notes' ? 'active' : ''}" data-seg="notes">Notlar (${noteEntries.length})</button>
        <button class="seg-tab ${activeTab === 'done' ? 'active' : ''}" data-seg="done">Tamamlanan (${readEpisodes.length})</button>
      </div>

      ${contentHtml}

      <section class="cert-box">
        <h2 style="font-size:1.35rem;">İsimli Kamp Katılım Belgesi (PNG)</h2>
        <p class="justify-text" style="font-size:0.84rem;color:var(--text-secondary);">
          Adını veya öğrencinin adını yazarak mevcut ilerlemenle (${stats.readCount}/${TOTAL_EPISODES} ders, ${stats.readingCount || 0}/15 okuma günü, ${stats.solvedCorrect}/${TOTAL_QUESTIONS} doğru soru) şık bir katılım belgesi indirebilirsin.
        </p>
        <input type="text" id="cert-name-input" class="text-input" placeholder="Adınız Soyadınız" maxlength="48" />
        <button class="btn btn-primary" id="btn-dl-cert">${ICONS.download} Katılım Belgesi İndir (PNG)</button>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-seg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.seg;
      renderFavorites(container, onNavigate);
    });
  });

  container.querySelectorAll('[data-open-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onNavigate('episode', { day: Number(btn.dataset.openDay) });
    });
  });

  container.querySelector('#btn-dl-cert')?.addEventListener('click', () => {
    const name = container.querySelector('#cert-name-input')?.value || '';
    downloadCertificate(name, stats);
  });
}
