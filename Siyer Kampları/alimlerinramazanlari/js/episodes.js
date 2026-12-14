import { EPISODES, getEpisodeByDay } from '../data/episodes.js';
import { CATEGORIES, getCategoryName } from '../data/categories.js';
import { APP_SETTINGS } from '../data/app-settings.js';
import { getState, saveNote, toggleFavorite, toggleReadDay } from './storage.js';
import { downloadLessonCard } from './sharing.js';
import { ICONS, escapeHtml, getDayLabel, normalizeTr, showToast } from './utils.js';

let activeCategory = 'all';
let searchQuery = '';

export function renderEpisodesList(container, onNavigate) {
  const state = getState();
  const q = normalizeTr(searchQuery);

  const filtered = EPISODES.filter((ep) => {
    const catOk = activeCategory === 'all' || ep.category === activeCategory;
    if (!catOk) return false;
    if (!q) return true;
    const sectionsText = Array.isArray(ep.summarySections)
      ? ep.summarySections
          .map(
            (sec) =>
              `${sec.title || sec.heading || ''} ${(sec.bullets || []).map((b) => `${b.lead} ${b.text}`).join(' ')}`
          )
          .join(' ')
      : '';
    const hay = normalizeTr(`${ep.day} ${ep.alim} ${ep.title} ${ep.summary} ${sectionsText}`);
    return hay.includes(q);
  });

  container.innerHTML = `
    <div class="fade-in">
      <div class="section-head">
        <h1>30 Günlük Ramazan Takvimi</h1>
        <span class="section-head-meta">${state.readDays.length} / 30 tamamlandı</span>
      </div>

      <div class="search-box" style="margin-bottom:10px;">
        ${ICONS.search}
        <input
          type="search"
          id="ep-search-input"
          class="search-input"
          placeholder="Âlim, gün veya konu ara…"
          value="${escapeHtml(searchQuery)}"
        />
      </div>

      <div class="chip-row" role="tablist" aria-label="Ramazan kategorileri">
        ${CATEGORIES.map(
          (cat) => `
          <button class="chip ${activeCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
            ${escapeHtml(cat.name)}
          </button>`
        ).join('')}
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state" style="margin-top:14px;">
              <h3>Sonuç bulunamadı</h3>
              <p>Arama kelimesini veya kategori filtresini değiştirerek tekrar deneyebilirsiniz.</p>
            </div>`
          : `<div class="calendar-grid">
              ${filtered
                .map((ep) => {
                  const isRead = state.readDays.includes(ep.day);
                  const isFav = state.favorites.includes(ep.day);
                  const quizRec = state.quizScores[String(ep.day)];
                  return `
                  <button class="episode-card ${isRead ? 'done' : ''} ${ep.day === 30 ? 'eid' : ''}" data-ep-day="${ep.day}">
                    <div class="episode-card-top">
                      <span class="day-pill">${escapeHtml(getDayLabel(ep.day))}</span>
                      <span class="episode-card-icons">
                        ${isRead ? `<span class="badge badge-success" style="padding:2px 7px;font-size:0.68rem;">Tamam</span>` : ''}
                        ${isFav ? `<span style="color:var(--accent);" title="Favori">★</span>` : ''}
                      </span>
                    </div>
                    <div class="episode-card-sahabi">${escapeHtml(ep.alim)}</div>
                    <div class="episode-card-title">${escapeHtml(ep.title)}</div>
                    <div class="episode-card-foot">
                      <span>${escapeHtml(getCategoryName(ep.category))}</span>
                      <span>${quizRec ? `Test: ${quizRec.score}/5` : '5 Soru →'}</span>
                    </div>
                  </button>`;
                })
                .join('')}
            </div>`
      }
    </div>
  `;

  const input = container.querySelector('#ep-search-input');
  input?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderEpisodesList(container, onNavigate);
    const nextInput = container.querySelector('#ep-search-input');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
    }
  });

  container.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderEpisodesList(container, onNavigate);
    });
  });

  container.querySelectorAll('[data-ep-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onNavigate('episode', { day: Number(btn.dataset.epDay) });
    });
  });
}

export function renderEpisodeDetail(container, day, onNavigate) {
  const ep = getEpisodeByDay(day);
  const state = getState();
  const isRead = state.readDays.includes(ep.day);
  const isFav = state.favorites.includes(ep.day);
  const noteText = state.notes[String(ep.day)] || '';
  const quizRec = state.quizScores[String(ep.day)];
  const prevEp = ep.day > 1 ? getEpisodeByDay(ep.day - 1) : null;
  const nextEp = ep.day < EPISODES.length ? getEpisodeByDay(ep.day + 1) : null;
  const ytWatchUrl = `https://www.youtube.com/watch?v=${ep.videoId}&list=PLYblxiEFBY-7cYjb056p_ESAofXZXsAND`;
  const summarySections = Array.isArray(ep.summarySections) ? ep.summarySections : [];

  container.innerHTML = `
    <div class="detail-stack fade-in">
      <div class="back-bar">
        <button class="btn btn-secondary btn-sm" id="btn-back-list">${ICONS.back} 30 Günlük Takvim</button>
        <a class="btn btn-secondary btn-sm" href="${APP_SETTINGS.playlistUrl}" target="_blank" rel="noopener noreferrer">
          Oynatma Listesi ${ICONS.external}
        </a>
      </div>

      <section class="detail-hero">
        <div class="detail-hero-badges">
          <span class="badge badge-hero">${escapeHtml(getDayLabel(ep.day))}</span>
          <span class="badge badge-hero">${escapeHtml(getCategoryName(ep.category))}</span>
          ${isRead ? `<span class="badge badge-hero">✓ Tamamlandı</span>` : ''}
        </div>
        <h1>${escapeHtml(ep.alim)}</h1>
        <p class="detail-hero-sub">${escapeHtml(ep.title)}</p>
      </section>

      <section class="card">
        <h2 class="detail-section-title">Bölüm Sohbetini İzle / Dinle</h2>
        <div class="video-wrap">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${ep.videoId}?rel=0"
            title="${escapeHtml(ep.title)}"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
        <div class="video-actions">
          <span style="font-size:0.78rem;color:var(--text-muted);">Muhammed Emin Yıldırım • Siyer TV</span>
          <a class="btn btn-secondary btn-sm" href="${ytWatchUrl}" target="_blank" rel="noopener noreferrer">
            YouTube’da Aç ${ICONS.external}
          </a>
        </div>
      </section>

      <section class="card">
        <h2 class="detail-section-title">Ramazan Hatırası ve Detaylı Özet</h2>
        <p class="justify-text summary-lead">${escapeHtml(ep.summary)}</p>
        ${
          summarySections.length > 0
            ? `<div class="summary-sections">
                ${summarySections
                  .map(
                    (sec, sIdx) => `
                  <div class="summary-section-block">
                    <h3 class="summary-section-heading">
                      <span class="summary-section-num">${sIdx + 1}</span>
                      <span>${escapeHtml(sec.title || sec.heading || '')}</span>
                    </h3>
                    <ul class="summary-bullet-list">
                      ${(sec.bullets || [])
                        .map((b) => {
                          const leadText = String(b.lead || '').trim();
                          const formattedLead = leadText.endsWith(':') ? leadText : `${leadText}:`;
                          return `
                        <li class="summary-bullet-item">
                          <span class="summary-bullet-dot" aria-hidden="true"></span>
                          <span class="summary-bullet-body justify-text">
                            <strong>${escapeHtml(formattedLead)}</strong> ${escapeHtml(b.text)}
                          </span>
                        </li>`;
                        })
                        .join('')}
                    </ul>
                  </div>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </section>

      <section class="card">
        <h2 class="detail-section-title">Hayatımıza Taşıyacağımız Dersler</h2>
        <ul class="lesson-list">
          ${ep.lessons
            .map(
              (lesson, i) => `
            <li class="lesson-item">
              <span class="lesson-num">${i + 1}</span>
              <span class="justify-text">${escapeHtml(lesson)}</span>
            </li>`
            )
            .join('')}
        </ul>
      </section>

      <section class="action-box">
        <div class="action-box-label">Günün Ramazan Ameli</div>
        <p class="justify-text" style="font-weight:600;">${escapeHtml(ep.dailyAction)}</p>
      </section>

      <section class="detail-action-grid">
        <button class="btn ${isRead ? 'btn-success' : 'btn-primary'}" id="btn-toggle-read">
          ${ICONS.check} ${isRead ? 'Tamamlandı' : 'Okudum / İzledim'}
        </button>
        <button class="btn btn-accent" id="btn-start-ep-quiz">
          ${quizRec ? `Testi Tekrarla (${quizRec.score}/5)` : '5 Soruluk Bölüm Testi'}
        </button>
        <button class="btn btn-secondary" id="btn-toggle-fav">
          ${isFav ? ICONS.heartFill : ICONS.heart} ${isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
        </button>
        <button class="btn btn-secondary" id="btn-dl-card">
          ${ICONS.download} Ders Kartı (PNG)
        </button>
      </section>

      <section class="card">
        <h2 class="detail-section-title">Kişisel Tefekkür Notum</h2>
        <textarea
          id="ep-note-input"
          class="note-textarea"
          placeholder="Bu bölümden kalbine dokunan bir cümleyi veya kendi Ramazan kararını not al…"
        >${escapeHtml(noteText)}</textarea>
        <div style="display:flex;justify-content:flex-end;margin-top:8px;">
          <button class="btn btn-primary btn-sm" id="btn-save-note">Notu Kaydet</button>
        </div>
      </section>

      <nav class="prev-next-bar" aria-label="Bölüm geçişi">
        ${
          prevEp
            ? `<button class="pn-btn" data-jump-day="${prevEp.day}">
                <span class="pn-dir">← Önceki (${escapeHtml(getDayLabel(prevEp.day))})</span>
                <span class="pn-name">${escapeHtml(prevEp.alim)}</span>
              </button>`
            : `<div></div>`
        }
        ${
          nextEp
            ? `<button class="pn-btn next" data-jump-day="${nextEp.day}">
                <span class="pn-dir">Sonraki (${escapeHtml(getDayLabel(nextEp.day))}) →</span>
                <span class="pn-name">${escapeHtml(nextEp.alim)}</span>
              </button>`
            : `<div></div>`
        }
      </nav>
    </div>
  `;

  container.querySelector('#btn-back-list')?.addEventListener('click', () => onNavigate('episodes'));

  container.querySelector('#btn-toggle-read')?.addEventListener('click', () => {
    const nowRead = toggleReadDay(ep.day);
    showToast(nowRead ? `${getDayLabel(ep.day)} tamamlandı olarak işaretlendi` : 'Tamamlandı işareti kaldırıldı');
    renderEpisodeDetail(container, ep.day, onNavigate);
  });

  container.querySelector('#btn-toggle-fav')?.addEventListener('click', () => {
    const nowFav = toggleFavorite(ep.day);
    showToast(nowFav ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı');
    renderEpisodeDetail(container, ep.day, onNavigate);
  });

  container.querySelector('#btn-start-ep-quiz')?.addEventListener('click', () => {
    onNavigate('quiz', { day: ep.day });
  });

  container.querySelector('#btn-dl-card')?.addEventListener('click', () => {
    downloadLessonCard(ep);
  });

  container.querySelector('#btn-save-note')?.addEventListener('click', () => {
    const val = container.querySelector('#ep-note-input')?.value || '';
    saveNote(ep.day, val);
    showToast(val.trim() ? 'Tefekkür notun kaydedildi' : 'Not temizlendi');
  });

  container.querySelectorAll('[data-jump-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onNavigate('episode', { day: Number(btn.dataset.jumpDay) });
    });
  });
}
