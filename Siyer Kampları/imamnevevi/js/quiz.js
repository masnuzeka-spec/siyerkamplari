import { APP_CONTENT } from '../data/app-content.js';
import { APP_SETTINGS } from '../data/app-settings.js';
import { EPISODES, getAllQuestions, getEpisodeByDay, TOTAL_EPISODES, TOTAL_QUESTIONS } from '../data/episodes.js';
import { getState, recordQuizScore } from './storage.js';
import { escapeHtml, getDayLabel, ICONS, showToast, shuffleArray } from './utils.js';

let activeHubTab = 'live';
let liveLinksCache = null;
let liveLinksError = false;
let liveLoading = false;
let selectedLiveExamId = null;
let selectedLiveView = 'form';

async function loadLiveExamLinks() {
  if (liveLinksCache) return liveLinksCache;
  if (!APP_SETTINGS.googleApiUrl) return null;
  liveLoading = true;
  liveLinksError = false;
  try {
    const res = await fetch(APP_SETTINGS.googleApiUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP error');
    const data = await res.json();
    liveLinksCache = data && data.denemeler ? data.denemeler : {};
  } catch {
    liveLinksError = true;
    liveLinksCache = null;
  } finally {
    liveLoading = false;
  }
  return liveLinksCache;
}

function toEmbedUrl(url) {
  if (!url) return '';
  if (url.includes('docs.google.com/forms') && !url.includes('embedded=true')) {
    return url.includes('?') ? `${url}&embedded=true` : `${url}?embedded=true`;
  }
  return url;
}

export function startEpisodeQuiz(container, day, onNavigate) {
  const ep = getEpisodeByDay(day);
  if (!ep || !ep.questions?.length) {
    renderQuizHub(container, onNavigate);
    return;
  }

  runQuizSession(container, {
    key: String(ep.day),
    title: `${getDayLabel(ep.day)} Testi`,
    subtitle: ep.title,
    questions: ep.questions.map((q) => ({ ...q, day: ep.day, episodeTitle: ep.title })),
    onNavigate
  });
}

export function startMixedQuiz(container, onNavigate) {
  const all = shuffleArray(getAllQuestions()).slice(0, 15);
  runQuizSession(container, {
    key: 'mixed',
    title: 'Karışık İmâm Nevevî Kampı Sınavı',
    subtitle: `${TOTAL_EPISODES} bölümden rastgele seçilmiş 15 soru`,
    questions: all,
    onNavigate
  });
}

export function renderQuizHub(container, onNavigate, presetDay = null, presetTab = null) {
  if (presetDay) {
    startEpisodeQuiz(container, presetDay, onNavigate);
    return;
  }
  if (presetTab === 'live' || presetTab === 'offline') {
    activeHubTab = presetTab;
  }

  if (selectedLiveExamId && activeHubTab === 'live') {
    renderLiveExamDetail(container, selectedLiveExamId, onNavigate);
    return;
  }

  const state = getState();
  const mixedBest = state.quizScores.mixed;

  container.innerHTML = `
    <section class="section-block">
      <div class="section-head">
        <h1>Denemeler & Bölüm Testleri</h1>
        <span class="section-head-meta">10 Canlı • ${TOTAL_QUESTIONS} Çevrimdışı Soru</span>
      </div>

      <div class="segmented-tabs" role="tablist" aria-label="Sınav türü">
        <button class="seg-tab ${activeHubTab === 'live' ? 'active' : ''}" data-qtab="live">10 Canlı Deneme</button>
        <button class="seg-tab ${activeHubTab === 'offline' ? 'active' : ''}" data-qtab="offline">${TOTAL_QUESTIONS} Soruluk Testler</button>
      </div>

      ${
        activeHubTab === 'live'
          ? renderLiveExamsGridHtml()
          : renderOfflineQuizHubHtml(state, mixedBest)
      }
    </section>
  `;

  container.querySelectorAll('[data-qtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeHubTab = btn.dataset.qtab;
      selectedLiveExamId = null;
      renderQuizHub(container, onNavigate);
    });
  });

  if (activeHubTab === 'live') {
    container.querySelector('#btn-retry-live')?.addEventListener('click', async () => {
      liveLinksCache = null;
      await loadLiveExamLinks();
      renderQuizHub(container, onNavigate);
    });

    container.querySelectorAll('[data-live-exam]').forEach((card) => {
      card.addEventListener('click', () => {
        selectedLiveExamId = card.dataset.liveExam;
        selectedLiveView = 'form';
        renderLiveExamDetail(container, selectedLiveExamId, onNavigate);
      });
    });

    if (!liveLinksCache && !liveLoading && !liveLinksError) {
      loadLiveExamLinks().then(() => {
        if (activeHubTab === 'live' && !selectedLiveExamId) {
          renderQuizHub(container, onNavigate);
        }
      });
    }
  } else {
    container.querySelector('#btn-start-mixed')?.addEventListener('click', () => startMixedQuiz(container, onNavigate));
    container.querySelectorAll('[data-quiz-day]').forEach((btn) => {
      btn.addEventListener('click', () => startEpisodeQuiz(container, Number(btn.dataset.quizDay), onNavigate));
    });
  }
}

function renderLiveExamsGridHtml() {
  const exams = APP_CONTENT.liveExams || [];
  return `
    <div class="card live-info-card">
      <p style="margin:0;">
        Kamp takvimine göre açılan <strong>10 canlı değerlendirme denemesini</strong> doğrudan Google Form üzerinden çözebilir, anlık <strong>Canlı Sıralama</strong> tablosunu takip edebilirsin.
      </p>
      ${
        liveLinksError
          ? `<div style="margin-top:10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
               <span style="font-size:0.84rem;color:var(--text-muted);">Canlı bağlantılar şu an alınamadı (çevrimdışı olabilirsiniz).</span>
               <button class="btn btn-secondary btn-sm" id="btn-retry-live" type="button">Tekrar Dene</button>
             </div>`
          : ''
      }
    </div>

    <div class="quiz-day-grid">
      ${exams
        .map((ex) => {
          const remote = liveLinksCache?.[ex.id] || {};
          const hasForm = Boolean(remote.form && remote.form.trim());
          const hasRank = Boolean(remote.siralama && remote.siralama.trim());
          const statusLabel = liveLoading
            ? 'Kontrol ediliyor...'
            : hasForm || hasRank
              ? 'Aktif'
              : 'Takvimde';
          return `
          <button class="quiz-day-card ${hasForm ? 'is-live' : ''}" data-live-exam="${ex.id}" type="button">
            <div class="qdc-top">
              <span class="ep-day-badge">${escapeHtml(ex.num)}</span>
              <span class="mini-pill ${hasForm ? 'done' : ''}">${statusLabel}</span>
            </div>
            <div class="qdc-title">${escapeHtml(ex.title)}</div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">${escapeHtml(ex.date)}</div>
          </button>`;
        })
        .join('')}
    </div>
  `;
}

function renderLiveExamDetail(container, examId, onNavigate) {
  const ex = (APP_CONTENT.liveExams || []).find((x) => x.id === examId);
  if (!ex) {
    selectedLiveExamId = null;
    renderQuizHub(container, onNavigate);
    return;
  }

  const remote = liveLinksCache?.[ex.id] || {};
  const formUrl = remote.form?.trim() || '';
  const rankUrl = remote.siralama?.trim() || '';
  const activeUrl = selectedLiveView === 'rank' ? rankUrl : formUrl;

  container.innerHTML = `
    <section class="section-block">
      <div class="detail-top-bar">
        <button class="btn btn-secondary btn-sm" id="btn-back-live">${ICONS.back} 10 Canlı Deneme</button>
        ${
          activeUrl
            ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(activeUrl)}" target="_blank" rel="noopener">${ICONS.external} Yeni Sekmede Aç</a>`
            : ''
        }
      </div>

      <div class="card" style="padding:18px;margin-bottom:14px;">
        <div class="detail-meta-row">
          <span class="badge badge-primary">${escapeHtml(ex.num)}</span>
          <span class="badge badge-soft">${escapeHtml(ex.date)}</span>
        </div>
        <h2 style="margin-top:8px;">${escapeHtml(ex.title)}</h2>

        <div class="segmented-tabs" style="margin-top:14px;margin-bottom:0;">
          <button class="seg-tab ${selectedLiveView === 'form' ? 'active' : ''}" data-live-view="form">Sınav Ekranı</button>
          <button class="seg-tab ${selectedLiveView === 'rank' ? 'active' : ''}" data-live-view="rank">Canlı Sıralama</button>
        </div>
      </div>

      ${
        activeUrl
          ? `<div class="live-exam-frame-wrap card">
               <iframe class="live-exam-frame" src="${escapeHtml(toEmbedUrl(activeUrl))}" title="${escapeHtml(ex.title)}" loading="lazy"></iframe>
             </div>`
          : `<div class="card empty-state">
               <p style="margin-bottom:10px;"><strong>${escapeHtml(ex.num)}</strong> için ${selectedLiveView === 'rank' ? 'canlı sıralama tablosu' : 'sınav formu'} henüz yayınlanmadı.</p>
               <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:14px;">Yayın tarihi: ${escapeHtml(ex.date)}. Bu arada 75 soruluk çevrimdışı bölüm testleriyle hazırlık yapabilirsin.</p>
               <button class="btn btn-primary btn-sm" id="btn-go-offline-tests" type="button">75 Soruluk Testlere Geç</button>
             </div>`
      }
    </section>
  `;

  container.querySelector('#btn-back-live')?.addEventListener('click', () => {
    selectedLiveExamId = null;
    renderQuizHub(container, onNavigate);
  });

  container.querySelectorAll('[data-live-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedLiveView = btn.dataset.liveView;
      renderLiveExamDetail(container, examId, onNavigate);
    });
  });

  container.querySelector('#btn-go-offline-tests')?.addEventListener('click', () => {
    selectedLiveExamId = null;
    activeHubTab = 'offline';
    renderQuizHub(container, onNavigate);
  });
}

function renderOfflineQuizHubHtml(state, mixedBest) {
  return `
    <div class="card quiz-hero-card">
      <div>
        <h2>Karışık Genel Sınav</h2>
        <p style="margin-top:4px;">${TOTAL_EPISODES} bölümün tamamından rastgele seçilen 15 soruyla bilgini test et; 50:50 ve İpucu jokerlerini kullanabilirsin.</p>
        ${mixedBest ? `<p class="quiz-best-note">En iyi karışık skorun: <strong>${mixedBest.score} / ${mixedBest.total}</strong></p>` : ''}
      </div>
      <button class="btn btn-primary" id="btn-start-mixed">15 Soruluk Karışık Sınav</button>
    </div>

    <h2 style="margin:20px 0 12px;">Bölüm Bazlı Testler (Her Bölüm 5 Soru)</h2>
    <div class="quiz-day-grid">
      ${EPISODES.map((ep) => {
        const sc = state.quizScores[String(ep.day)];
        return `
        <button class="quiz-day-card ${sc ? 'has-score' : ''}" data-quiz-day="${ep.day}">
          <div class="qdc-top">
            <span class="ep-day-badge">${getDayLabel(ep.day)}</span>
            ${sc ? `<span class="mini-pill done">${sc.score}/${sc.total}</span>` : `<span class="mini-pill">5 Soru</span>`}
          </div>
          <div class="qdc-title">${escapeHtml(ep.title)}</div>
        </button>`;
      }).join('')}
    </div>
  `;
}

function runQuizSession(container, { key, title, subtitle, questions, onNavigate }) {
  let index = 0;
  let score = 0;
  let answered = false;
  let fiftyUsed = false;
  let hintUsed = false;
  let eliminated = new Set();
  let hintVisible = false;

  function renderQuestion() {
    const q = questions[index];
    const progressPct = Math.round(((index + 1) / questions.length) * 100);

    container.innerHTML = `
      <section class="quiz-session">
        <div class="detail-top-bar">
          <button class="btn btn-secondary btn-sm" id="btn-quiz-exit">${ICONS.back} Test Merkezine Dön</button>
          <span class="badge badge-primary">Soru ${index + 1} / ${questions.length}</span>
        </div>

        <div class="quiz-header-box">
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(subtitle)}</p>
          <div class="progress-track" style="margin-top:10px;">
            <div class="progress-fill" style="width:${progressPct}%"></div>
          </div>
        </div>

        <div class="joker-bar">
          <button class="btn btn-secondary btn-sm" id="btn-joker-50" ${fiftyUsed || answered ? 'disabled' : ''}>
            50:50 Joker ${fiftyUsed ? '(Kullanıldı)' : ''}
          </button>
          <button class="btn btn-secondary btn-sm" id="btn-joker-hint" ${hintUsed || answered ? 'disabled' : ''}>
            İpucu Al ${hintUsed ? '(Kullanıldı)' : ''}
          </button>
        </div>

        <div class="card quiz-question-card">
          ${q.episodeTitle ? `<div class="quiz-q-source">${getDayLabel(q.day)} • ${escapeHtml(q.episodeTitle)}</div>` : ''}
          <h2 class="quiz-q-text">${escapeHtml(q.q)}</h2>

          ${hintVisible ? `<div class="quiz-hint-box"><strong>İpucu:</strong> ${escapeHtml(q.explanation.slice(0, 110))}...</div>` : ''}

          <div class="quiz-options">
            ${q.options
              .map((opt, idx) => {
                const isElim = eliminated.has(idx);
                return `
                <button class="quiz-option ${isElim ? 'is-eliminated' : ''}" data-opt="${idx}" ${isElim ? 'disabled' : ''}>
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span class="opt-text">${escapeHtml(opt)}</span>
                </button>`;
              })
              .join('')}
          </div>

          <div id="quiz-feedback"></div>
        </div>
      </section>
    `;

    container.querySelector('#btn-quiz-exit')?.addEventListener('click', () => {
      activeHubTab = 'offline';
      renderQuizHub(container, onNavigate);
    });

    container.querySelector('#btn-joker-50')?.addEventListener('click', () => {
      if (fiftyUsed || answered) return;
      fiftyUsed = true;
      const wrongs = q.options.map((_, i) => i).filter((i) => i !== q.answer);
      shuffleArray(wrongs)
        .slice(0, 2)
        .forEach((i) => eliminated.add(i));
      showToast('İki yanlış seçenek elendi');
      renderQuestion();
    });

    container.querySelector('#btn-joker-hint')?.addEventListener('click', () => {
      if (hintUsed || answered) return;
      hintUsed = true;
      hintVisible = true;
      renderQuestion();
    });

    container.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const picked = Number(btn.dataset.opt);
        const isRight = picked === q.answer;
        if (isRight) score += 1;

        container.querySelectorAll('[data-opt]').forEach((b) => {
          b.disabled = true;
          const idx = Number(b.dataset.opt);
          if (idx === q.answer) b.classList.add('is-correct');
          else if (idx === picked && !isRight) b.classList.add('is-wrong');
        });

        const fb = container.querySelector('#quiz-feedback');
        if (fb) {
          fb.innerHTML = `
            <div class="quiz-explanation ${isRight ? 'ok' : 'no'}">
              <strong>${isRight ? 'Doğru cevap!' : 'Yanlış cevap.'}</strong>
              <p>${escapeHtml(q.explanation)}</p>
            </div>
            <button class="btn btn-primary" id="btn-next-q" style="width:100%;margin-top:12px;">
              ${index + 1 < questions.length ? 'Sonraki Soru →' : 'Sonucu Gör'}
            </button>
          `;
          fb.querySelector('#btn-next-q')?.addEventListener('click', () => {
            if (index + 1 < questions.length) {
              index += 1;
              answered = false;
              eliminated = new Set();
              hintVisible = false;
              renderQuestion();
            } else {
              recordQuizScore(key, score, questions.length);
              renderResult();
            }
          });
        }
      });
    });
  }

  function renderResult() {
    const pct = Math.round((score / questions.length) * 100);
    const msg =
      pct >= 80
        ? 'Harika bir performans! İmâm Nevevî’nin (rh) ilim mirasını çok iyi kavradın.'
        : pct >= 50
          ? 'Güzel ilerleme! Ders notlarına kısaca göz atarak puanını daha da yükseltebilirsin.'
          : 'Güzel bir başlangıç! İlgili dersi tekrar okuyup yeniden deneyebilirsin.';

    container.innerHTML = `
      <section class="quiz-result card">
        <span class="badge badge-gold">Test Tamamlandı</span>
        <h1>${score} / ${questions.length} Doğru (%${pct})</h1>
        <p>${escapeHtml(msg)}</p>
        <div class="quiz-result-actions">
          <button class="btn btn-primary" id="btn-retry-quiz">Tekrar Çöz</button>
          <button class="btn btn-secondary" id="btn-back-hub">Test Merkezine Dön</button>
          ${key !== 'mixed' ? `<button class="btn btn-secondary" id="btn-back-ep">Derse Dön</button>` : ''}
        </div>
      </section>
    `;

    container.querySelector('#btn-retry-quiz')?.addEventListener('click', () => {
      if (key === 'mixed') startMixedQuiz(container, onNavigate);
      else startEpisodeQuiz(container, Number(key), onNavigate);
    });
    container.querySelector('#btn-back-hub')?.addEventListener('click', () => {
      activeHubTab = 'offline';
      renderQuizHub(container, onNavigate);
    });
    container.querySelector('#btn-back-ep')?.addEventListener('click', () => onNavigate('episode', { day: Number(key) }));
  }

  renderQuestion();
}
