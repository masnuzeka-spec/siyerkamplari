import { APP_CONTENT } from '../data/app-content.js';
import { getState, toggleReadingDay } from './storage.js';
import { escapeHtml, ICONS, showToast } from './utils.js';

let activeFilter = 'all';

export function renderReadingPlan(container, onNavigate) {
  const state = getState();
  const plan = APP_CONTENT.readingPlan || [];
  const doneSet = new Set(state.readingDays || []);
  const doneCount = doneSet.size;
  const total = plan.length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  const filtered = plan.filter((item) => {
    const isDone = doneSet.has(item.id);
    if (activeFilter === 'pending') return !isDone;
    if (activeFilter === 'done') return isDone;
    return true;
  });

  container.innerHTML = `
    <section class="section-block">
      <div class="section-head">
        <h1>Riyâzü’s-Sâlihîn Okuma Takvimi</h1>
        <span class="section-head-meta">${doneCount} / ${total} Gün</span>
      </div>

      <div class="card reading-summary-card">
        <div class="hero-progress-row">
          <span><strong>15 Günde 1903 Hadis</strong> • Tamamlanan: ${doneCount} / ${total}</span>
          <span><strong>%${pct}</strong></span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <p class="reading-helper">
          Her günün hadis aralığını tamamladığında kutucuğa dokunarak işaretleyebilirsin. Kayıtların bu cihazda saklanır.
        </p>
      </div>

      <div class="chip-row" role="tablist" aria-label="Okuma filtresi">
        <button class="chip ${activeFilter === 'all' ? 'active' : ''}" data-rfilter="all">Tümü (${total})</button>
        <button class="chip ${activeFilter === 'pending' ? 'active' : ''}" data-rfilter="pending">Bekleyen (${total - doneCount})</button>
        <button class="chip ${activeFilter === 'done' ? 'active' : ''}" data-rfilter="done">Tamamlanan (${doneCount})</button>
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state">Bu filtrede gösterilecek okuma günü bulunmuyor.</div>`
          : `
        <div class="reading-list">
          ${filtered
            .map((item) => {
              const isDone = doneSet.has(item.id);
              return `
              <button class="reading-row card ${isDone ? 'is-done' : ''}" data-toggle-reading="${item.id}" type="button">
                <span class="reading-check ${isDone ? 'checked' : ''}" aria-hidden="true">
                  ${isDone ? ICONS.check : ''}
                </span>
                <div class="reading-info">
                  <div class="reading-title-row">
                    <strong>${item.gun}. Gün Okuması</strong>
                    <span class="badge ${isDone ? 'badge-primary' : 'badge-soft'}">Hadis ${escapeHtml(item.aralik)}</span>
                  </div>
                  <div class="reading-dates">
                    <span>${escapeHtml(item.hicri)}</span>
                    <span>•</span>
                    <span>${escapeHtml(item.miladi)}</span>
                  </div>
                </div>
              </button>`;
            })
            .join('')}
        </div>`
      }
    </section>
  `;

  container.querySelectorAll('[data-rfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.rfilter;
      renderReadingPlan(container, onNavigate);
    });
  });

  container.querySelectorAll('[data-toggle-reading]').forEach((row) => {
    row.addEventListener('click', () => {
      const id = row.dataset.toggleReading;
      const done = toggleReadingDay(id);
      showToast(done ? 'Okuma günü tamamlandı olarak işaretlendi' : 'Okuma işareti kaldırıldı');
      renderReadingPlan(container, onNavigate);
    });
  });
}
