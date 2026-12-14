import { CATEGORIES, getCategoryLabel } from '../data/categories.js';
import { EPISODES, getEpisodeByDay, TOTAL_EPISODES } from '../data/episodes.js';
import { EPISODE_SUMMARIES } from '../data/episode-summaries.js';
import { APP_SETTINGS } from '../data/app-settings.js';
import { getState, saveNote, setLastDay, toggleFavorite, toggleReadDay } from './storage.js';
import { downloadLessonCard } from './sharing.js';
import { escapeHtml, getDayLabel, ICONS, normalizeTr, showToast } from './utils.js';

let activeCategory = 'all';
let searchTerm = '';

/**
 * Bölüm nesnesindeki altın notlar / kazanımlar dizisini güvenli biçimde döndürür.
 */
function getEpisodeLessons(ep) {
  if (!ep) return [];
  const raw = ep.keyLessons || ep.lessons || ep.goldenNotes || ep.highlights || ep.takeaways;
  return Array.isArray(raw) ? raw : [];
}

function openLessonPrintView(ep, detailedSections) {
  const sectionsHtml =
    Array.isArray(detailedSections) && detailedSections.length
      ? detailedSections
          .map(
            (sec) => `
          <div class="sec">
            <h3>${escapeHtml(sec.title || '')}</h3>
            <ul>
              ${(Array.isArray(sec.bullets) ? sec.bullets : [])
                .map((b) => `<li><strong>${escapeHtml(b.lead || '')}</strong> ${escapeHtml(b.text || '')}</li>`)
                .join('')}
            </ul>
          </div>`
          )
          .join('')
      : `<p>${escapeHtml(ep.summary || '')}</p>`;

  const lessonsHtml = getEpisodeLessons(ep)
    .map((l) => `<li>${escapeHtml(l)}</li>`)
    .join('');

  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(getDayLabel(ep.day))} — ${escapeHtml(ep.title)} | ${escapeHtml(APP_SETTINGS.appName)}</title>
  <style>
    @page { size: A4; margin: 18mm; }
    body { font-family: Georgia, "Times New Roman", serif; color: #1b2421; line-height: 1.6; max-width: 760px; margin: 0 auto; padding: 12px; }
    .hdr { border-bottom: 2px solid #0F4C3A; padding-bottom: 10px; margin-bottom: 18px; }
    .meta { font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #0F4C3A; font-weight: 700; }
    h1 { font-size: 24px; margin: 6px 0 4px; color: #102a22; }
    .sub { color: #56635e; font-size: 14px; margin: 0; }
    .lead { background: #f6f1e6; border-left: 4px solid #C89B3C; padding: 12px 14px; margin: 16px 0; font-size: 14px; }
    .sec { margin: 16px 0; page-break-inside: avoid; }
    .sec h3 { font-size: 16px; color: #0F4C3A; margin: 0 0 8px; }
    ul { margin: 0 0 10px 20px; padding: 0; }
    li { margin-bottom: 6px; font-size: 13.5px; }
    .box { border: 1px solid #d9d1c2; border-radius: 8px; padding: 12px 14px; margin-top: 16px; page-break-inside: avoid; }
    .box h4 { margin: 0 0 8px; font-size: 14px; color: #0F4C3A; }
    .quote { font-style: italic; text-align: center; margin: 18px 0; color: #36443f; }
    .ftr { margin-top: 24px; padding-top: 10px; border-top: 1px solid #d9d1c2; font-family: Arial, sans-serif; font-size: 11px; color: #6b7672; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="hdr">
    <div class="meta">${escapeHtml(APP_SETTINGS.appName)} • ${escapeHtml(getDayLabel(ep.day))} • ${escapeHtml(getCategoryLabel(ep.category))}</div>
    <h1>${escapeHtml(ep.title)}</h1>
    ${ep.subtitle ? `<p class="sub">${escapeHtml(ep.subtitle)}</p>` : ''}
  </div>
  ${ep.summary ? `<div class="lead">${escapeHtml(ep.summary)}</div>` : ''}
  ${sectionsHtml}
  ${lessonsHtml ? `<div class="box"><h4>Bu Bölümden Altın Notlar</h4><ul>${lessonsHtml}</ul></div>` : ''}
  ${ep.dailyAction ? `<div class="box"><h4>Günün Ameli</h4><p style="margin:0;font-size:13.5px;">${escapeHtml(ep.dailyAction)}</p></div>` : ''}
  ${ep.quote ? `<p class="quote">“${escapeHtml(ep.quote)}”</p>` : ''}
  <div class="ftr">
    <span>${escapeHtml(APP_SETTINGS.appName)}</span>
    <span>siyerkamplari.com.tr</span>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=860,height=920');
  if (!w) {
    showToast('Yazdırma penceresi tarayıcı tarafından engellendi.');
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}

export function renderEpisodesList(container, onNavigate) {
  const state = getState();
  const normalizedQuery = normalizeTr(searchTerm.trim());

  const filtered = EPISODES.filter((ep) => {
    if (activeCategory !== 'all' && ep.category !== activeCategory) return false;
    if (!normalizedQuery) return true;
    const hay = normalizeTr(
      `${ep.day} ${ep.title || ''} ${ep.subtitle || ''} ${ep.summary || ''} ${getEpisodeLessons(ep).join(' ')}`
    );
    return hay.includes(normalizedQuery);
  });

  container.innerHTML = `
    <section class="section-block">
      <div class="section-head">
        <h1>15 Bölümlük Ders Notları</h1>
        <span class="section-head-meta">${state.readDays.length} / ${TOTAL_EPISODES} tamamlandı</span>
      </div>

      <div class="search-box">
        ${ICONS.search}
        <input
          type="search"
          id="episodes-search"
          placeholder="Ders, eser, kavram veya başlık ara..."
          value="${escapeHtml(searchTerm)}"
          autocomplete="off"
        />
      </div>

      <div class="chip-row" role="tablist" aria-label="Kamp dönemleri">
        ${CATEGORIES.map(
          (cat) => `
          <button class="chip ${activeCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
            ${escapeHtml(cat.label)}
          </button>`
        ).join('')}
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state">Aramanla eşleşen bir ders bulunamadı.</div>`
          : `
        <div class="episodes-grid">
          ${filtered
            .map((ep) => {
              const isRead = state.readDays.includes(ep.day);
              const isFav = state.favorites.includes(ep.day);
              return `
              <article class="episode-card ${isRead ? 'is-read' : ''}" data-open-day="${ep.day}" role="button" tabindex="0">
                <div class="ep-card-top">
                  <span class="ep-day-badge">${getDayLabel(ep.day)}</span>
                  <div class="ep-badges">
                    ${isRead ? `<span class="mini-pill done">Okundu</span>` : ''}
                    ${isFav ? `<span class="mini-pill fav">♥</span>` : ''}
                  </div>
                </div>
                <h3 class="ep-card-title">${escapeHtml(ep.title || '')}</h3>
                <p class="ep-card-sub">${escapeHtml(ep.subtitle || '')}</p>
                <div class="ep-card-foot">
                  <span class="ep-cat-tag">${escapeHtml(getCategoryLabel(ep.category))}</span>
                  <span class="ep-read-cta">Dersi Oku →</span>
                </div>
              </article>`;
            })
            .join('')}
        </div>`
      }
    </section>
  `;

  const searchInput = container.querySelector('#episodes-search');
  searchInput?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderEpisodesList(container, onNavigate);
    const nextInput = container.querySelector('#episodes-search');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(searchTerm.length, searchTerm.length);
    }
  });

  container.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderEpisodesList(container, onNavigate);
    });
  });

  container.querySelectorAll('[data-open-day]').forEach((card) => {
    const open = () => onNavigate('episode', { day: Number(card.dataset.openDay) });
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

export function renderEpisodeDetail(container, day, onNavigate) {
  const ep = getEpisodeByDay(day);
  if (!ep) {
    renderEpisodesList(container, onNavigate);
    return;
  }

  setLastDay(ep.day);

  const state = getState();
  const isRead = state.readDays.includes(ep.day);
  const isFav = state.favorites.includes(ep.day);
  const savedNote = state.notes[String(ep.day)] || '';
  const quizScore = state.quizScores[String(ep.day)];
  const detailedSections = EPISODE_SUMMARIES[ep.day] || ep.summarySections || null;
  const lessons = getEpisodeLessons(ep);

  const summaryHtml =
    Array.isArray(detailedSections) && detailedSections.length
      ? `
        ${ep.summary ? `<p class="detail-summary-lead">${escapeHtml(ep.summary)}</p>` : ''}
        <div class="summary-sections">
          ${detailedSections
            .map(
              (sec, idx) => `
            <div class="summary-section">
              <h3 class="summary-section-title">
                <span class="summary-section-num">${idx + 1}</span>
                <span>${escapeHtml(sec.title || '')}</span>
              </h3>
              <ul class="summary-bullet-list">
                ${(Array.isArray(sec.bullets) ? sec.bullets : [])
                  .map(
                    (b) => `
                  <li>
                    <strong class="summary-bullet-lead">${escapeHtml(b.lead || '')}</strong>
                    <span>${escapeHtml(b.text || '')}</span>
                  </li>`
                  )
                  .join('')}
              </ul>
            </div>`
            )
            .join('')}
        </div>
      `
      : `<p class="detail-summary">${escapeHtml(ep.summary || '')}</p>`;

  container.innerHTML = `
    <article class="episode-detail">
      <div class="detail-top-bar">
        <button class="btn btn-secondary btn-sm" id="btn-back-list">${ICONS.back} 15 Bölümlük Dersler</button>
        <div class="detail-top-actions">
          <button class="btn btn-sm ${isFav ? 'btn-gold' : 'btn-secondary'}" id="btn-toggle-fav" aria-label="Favorilere ekle">
            ${isFav ? ICONS.heartFill : ICONS.heart}
            <span>${isFav ? 'Favoride' : 'Favori'}</span>
          </button>
          <button class="btn btn-sm ${isRead ? 'btn-primary' : 'btn-secondary'}" id="btn-toggle-read">
            ${ICONS.check}
            <span>${isRead ? 'Okundu' : 'Okundu İşaretle'}</span>
          </button>
        </div>
      </div>

      <header class="detail-header card">
        <div class="detail-meta-row">
          <span class="badge badge-primary">${getDayLabel(ep.day)}</span>
          <span class="badge badge-soft">${escapeHtml(getCategoryLabel(ep.category))}</span>
        </div>
        <h1>${escapeHtml(ep.title || '')}</h1>
        ${ep.subtitle ? `<p class="detail-sub">${escapeHtml(ep.subtitle)}</p>` : ''}

        <div class="detail-quick-tools">
          <button class="btn btn-secondary btn-sm" id="btn-print-pdf" type="button">
            ${ICONS.download} A4 PDF Kaydet / Yazdır
          </button>
          <button class="btn btn-secondary btn-sm" id="btn-copy-summary" type="button">
            Özeti Kopyala
          </button>
        </div>
      </header>

      <section class="detail-section card">
        <h2 class="detail-section-title">Bölüm Özeti ve Detaylı Ders Notları</h2>
        ${summaryHtml}
        ${ep.quote ? `<blockquote class="detail-quote">“${escapeHtml(ep.quote)}”</blockquote>` : ''}
      </section>

      ${
        lessons.length > 0
          ? `<section class="detail-section card">
              <h2 class="detail-section-title">Bu Bölümden Altın Notlar</h2>
              <ul class="lesson-list">
                ${lessons.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
              </ul>
            </section>`
          : ''
      }

      ${
        ep.dailyAction
          ? `<section class="detail-section card action-box">
              <div class="action-box-label">Günün Ameli</div>
              <p>${escapeHtml(ep.dailyAction)}</p>
            </section>`
          : ''
      }

      <section class="detail-section card">
        <div class="detail-tools-grid">
          <button class="btn btn-primary" id="btn-start-ep-quiz">
            ${ICONS.quiz}
            <span>5 Soruluk Bölüm Testini Çöz${quizScore ? ` (En İyi: ${quizScore.score}/${quizScore.total})` : ''}</span>
          </button>
          <button class="btn btn-secondary" id="btn-download-card">
            ${ICONS.download}
            <span>Ders Kartını İndir (PNG)</span>
          </button>
        </div>
      </section>

      <section class="detail-section card">
        <h2 class="detail-section-title">Kişisel Tefekkür Notum</h2>
        <textarea
          id="episode-note-input"
          class="note-textarea"
          rows="4"
          placeholder="Bu dersten kalbine düşen bir notu veya uygulamayı buraya yazabilirsin..."
        >${escapeHtml(savedNote)}</textarea>
        <div class="note-actions">
          <span class="note-hint">Notların yalnızca bu cihazda saklanır.</span>
          <button class="btn btn-primary btn-sm" id="btn-save-note">Notu Kaydet</button>
        </div>
      </section>

      <nav class="detail-pager" aria-label="Dersler arası geçiş">
        ${
          ep.day > 1
            ? `<button class="btn btn-secondary" id="btn-prev-ep">← ${ep.day - 1}. Ders</button>`
            : `<span></span>`
        }
        ${
          ep.day < TOTAL_EPISODES
            ? `<button class="btn btn-primary" id="btn-next-ep">${ep.day + 1}. Ders →</button>`
            : `<button class="btn btn-gold" id="btn-finish-quiz">Genel Testlere Geç →</button>`
        }
      </nav>
    </article>
  `;

  container.querySelector('#btn-back-list')?.addEventListener('click', () => onNavigate('episodes'));

  container.querySelector('#btn-toggle-fav')?.addEventListener('click', () => {
    const added = toggleFavorite(ep.day);
    showToast(added ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı');
    renderEpisodeDetail(container, ep.day, onNavigate);
  });

  container.querySelector('#btn-toggle-read')?.addEventListener('click', () => {
    const read = toggleReadDay(ep.day);
    showToast(read ? `${ep.day}. ders tamamlandı olarak işaretlendi` : 'Okundu işareti kaldırıldı');
    renderEpisodeDetail(container, ep.day, onNavigate);
  });

  container.querySelector('#btn-print-pdf')?.addEventListener('click', () => {
    openLessonPrintView(ep, detailedSections);
  });

  container.querySelector('#btn-copy-summary')?.addEventListener('click', async () => {
    const lines = [
      `${getDayLabel(ep.day)} — ${ep.title || ''}`,
      ep.subtitle || '',
      '',
      ep.summary || ''
    ];
    if (Array.isArray(detailedSections)) {
      for (const sec of detailedSections) {
        lines.push('', sec.title || '');
        for (const b of Array.isArray(sec.bullets) ? sec.bullets : []) {
          lines.push(`• ${b.lead || ''} ${b.text || ''}`);
        }
      }
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Ders özeti panoya kopyalandı');
    } catch {
      showToast('Kopyalama desteklenmedi');
    }
  });

  container.querySelector('#btn-start-ep-quiz')?.addEventListener('click', () => {
    onNavigate('quiz', { day: ep.day, tab: 'offline' });
  });

  container.querySelector('#btn-download-card')?.addEventListener('click', async () => {
    showToast('Ders kartı hazırlanıyor...');
    await downloadLessonCard(ep);
    showToast('Ders kartı indirildi');
  });

  container.querySelector('#btn-save-note')?.addEventListener('click', () => {
    const val = container.querySelector('#episode-note-input')?.value || '';
    saveNote(ep.day, val);
    showToast(val.trim() ? 'Tefekkür notun kaydedildi' : 'Not temizlendi');
  });

  container.querySelector('#btn-prev-ep')?.addEventListener('click', () => onNavigate('episode', { day: ep.day - 1 }));
  container.querySelector('#btn-next-ep')?.addEventListener('click', () => onNavigate('episode', { day: ep.day + 1 }));
  container.querySelector('#btn-finish-quiz')?.addEventListener('click', () => onNavigate('quiz'));
}
