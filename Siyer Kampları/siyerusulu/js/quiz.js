// Siyer Usulü — Bölüm Testleri ve Karışık Sınav Modülü (Esnek Alan Eşleştirmeli)

import { EPISODES, getAllQuestions, getEpisodeByDay } from '../data/episodes.js';
import { getState, recordQuizScore } from './storage.js';
import { ICONS, escapeHtml, getDayLabel, shuffleArray, showToast } from './utils.js';

let activeQuiz = null;

/**
 * Bölüm nesnesinden kısa başlık/konu adını güvenli biçimde döndürür.
 */
function getEpisodeTopic(ep) {
  if (!ep) return '';
  return ep.konu || ep.topic || ep.shortTitle || ep.title || getDayLabel(ep.day);
}

/**
 * Farklı veri şemalarına sahip soru nesnelerini tek bir standart yapıya dönüştürür.
 * (q / question / soru, options / choices / secenekler, answer / correctIndex / correct)
 */
function normalizeQuestion(raw, fallbackTopic = '') {
  const text = raw?.q || raw?.question || raw?.soru || raw?.text || '';
  const options = Array.isArray(raw?.options)
    ? raw.options
    : Array.isArray(raw?.choices)
    ? raw.choices
    : Array.isArray(raw?.secenekler)
    ? raw.secenekler
    : [];

  let answer = 0;
  if (typeof raw?.answer === 'number') answer = raw.answer;
  else if (typeof raw?.correctIndex === 'number') answer = raw.correctIndex;
  else if (typeof raw?.correct === 'number') answer = raw.correct;
  else if (typeof raw?.dogru === 'number') answer = raw.dogru;
  else if (typeof raw?.answerIndex === 'number') answer = raw.answerIndex;

  const explanation =
    raw?.explanation || raw?.aciklama || raw?.feedback || raw?.note || raw?.hint || 'Bu soruya ait açıklama bölüm özetinde yer almaktadır.';

  return {
    q: text,
    options,
    answer,
    explanation,
    episodeKonu: raw?.episodeKonu || raw?.episodeTitle || fallbackTopic
  };
}

export function startEpisodeQuiz(container, day, onNavigate) {
  const ep = getEpisodeByDay(day) || EPISODES[0];
  if (!ep) {
    renderQuizHub(container, onNavigate);
    return;
  }

  const epTopic = getEpisodeTopic(ep);
  const rawQuestions = Array.isArray(ep.questions) ? ep.questions : [];
  const normalizedQuestions = rawQuestions.map((q) => normalizeQuestion(q, epTopic));

  activeQuiz = {
    mode: 'episode',
    key: String(ep.day),
    title: `${getDayLabel(ep.day)} • ${epTopic}`,
    subtitle: ep.title || epTopic,
    episodeDay: ep.day,
    questions: normalizedQuestions,
    index: 0,
    score: 0,
    answered: false,
    selected: -1,
    eliminated: [],
    joker50Left: 1,
    jokerHintLeft: 1,
    hintShown: false
  };
  renderActiveQuiz(container, onNavigate);
}

export function startMixedQuiz(container, onNavigate) {
  const allNormalized = getAllQuestions().map((q) => normalizeQuestion(q, q.episodeTitle || ''));
  const pool = shuffleArray(allNormalized).slice(0, Math.min(15, allNormalized.length));

  activeQuiz = {
    mode: 'mixed',
    key: 'mixed',
    title: 'Karışık Siyer Usulü Sınavı',
    subtitle: `${EPISODES.length} dersten rastgele seçilmiş ${pool.length} soru`,
    episodeDay: null,
    questions: pool,
    index: 0,
    score: 0,
    answered: false,
    selected: -1,
    eliminated: [],
    joker50Left: 2,
    jokerHintLeft: 2,
    hintShown: false
  };
  renderActiveQuiz(container, onNavigate);
}

export function renderQuizHub(container, onNavigate, presetDay = null) {
  if (presetDay) {
    startEpisodeQuiz(container, presetDay, onNavigate);
    return;
  }

  const state = getState();
  const mixedRec = state.quizScores.mixed;
  const totalQuestions = EPISODES.reduce(
    (sum, ep) => sum + (Array.isArray(ep.questions) ? ep.questions.length : 0),
    0
  );

  container.innerHTML = `
    <div class="fade-in" style="display:flex;flex-direction:column;gap:14px;">
      <div class="section-head">
        <h1>Bölüm Testleri</h1>
        <span class="section-head-meta">${EPISODES.length} Ders • ${totalQuestions} Soru</span>
      </div>

      <section class="quiz-hub-banner">
        <div>
          <span class="badge badge-hero">Genel Değerlendirme</span>
          <h2 style="margin-top:8px;">Karışık Kamp Sınavı (15 Soru)</h2>
          <p style="margin-top:4px;">${EPISODES.length} dersin tamamından rastgele seçilen 15 soruyla bilgini test et; 50:50 ve İpucu jokerlerini kullanabilirsin.</p>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <button class="btn btn-accent" id="btn-start-mixed">Karışık Sınava Başla</button>
          ${mixedRec ? `<span class="badge badge-hero">En İyi: ${mixedRec.score} / ${mixedRec.total}</span>` : ''}
        </div>
      </section>

      <div class="calendar-grid">
        ${EPISODES.map((ep) => {
          const rec = state.quizScores[String(ep.day)];
          const qCount = Array.isArray(ep.questions) ? ep.questions.length : 5;
          const topic = getEpisodeTopic(ep);
          return `
            <button class="episode-card ${rec && rec.score >= Math.max(1, qCount - 1) ? 'done' : ''}" data-quiz-day="${ep.day}">
              <div class="episode-card-top">
                <span class="day-pill">${escapeHtml(getDayLabel(ep.day))}</span>
                ${rec ? `<span class="badge badge-success">${rec.score} / ${rec.total || qCount}</span>` : `<span class="badge">${qCount} Soru</span>`}
              </div>
              <div class="episode-card-sahabi">${escapeHtml(topic)}</div>
              <div class="episode-card-title">${escapeHtml(ep.title || topic)}</div>
              <div class="episode-card-foot">
                <span>${rec ? 'Tekrar Çöz' : 'Testi Başlat'}</span>
                <span>→</span>
              </div>
            </button>`;
        }).join('')}
      </div>
    </div>
  `;

  container.querySelector('#btn-start-mixed')?.addEventListener('click', () => startMixedQuiz(container, onNavigate));
  container.querySelectorAll('[data-quiz-day]').forEach((btn) => {
    btn.addEventListener('click', () => startEpisodeQuiz(container, Number(btn.dataset.quizDay), onNavigate));
  });
}

function renderActiveQuiz(container, onNavigate) {
  const qState = activeQuiz;
  if (!qState || !qState.questions.length) {
    renderQuizHub(container, onNavigate);
    return;
  }

  const total = qState.questions.length;
  if (qState.index >= total) {
    recordQuizScore(qState.key, qState.score, total);
    const pct = Math.round((qState.score / total) * 100);
    container.innerHTML = `
      <div class="card fade-in" style="text-align:center;padding:28px 18px;">
        <span class="badge badge-accent">${escapeHtml(qState.title)}</span>
        <h1 style="font-size:2.1rem;margin:12px 0 6px;">${qState.score} / ${total} Doğru</h1>
        <p style="color:var(--text-secondary);margin-bottom:16px;">Başarı oranı: <strong>%${pct}</strong> — ${
          pct >= 80
            ? 'Tebrikler, bölümü çok güzel kavramışsın!'
            : pct >= 50
            ? 'Güzel bir ilerleme; bölüm özetine göz atıp tekrar deneyebilirsin.'
            : 'Bölüm videosunu ve özetini inceleyip yeniden çözebilirsin.'
        }</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;">
          <button class="btn btn-primary" id="btn-retry-quiz">Testi Tekrarla</button>
          ${
            qState.episodeDay
              ? `<button class="btn btn-secondary" id="btn-goto-ep">Bölüme Dön</button>`
              : ''
          }
          <button class="btn btn-secondary" id="btn-quiz-hub">Tüm Testler</button>
        </div>
      </div>
    `;
    container.querySelector('#btn-retry-quiz')?.addEventListener('click', () => {
      if (qState.mode === 'mixed') startMixedQuiz(container, onNavigate);
      else startEpisodeQuiz(container, qState.episodeDay, onNavigate);
    });
    container.querySelector('#btn-goto-ep')?.addEventListener('click', () => {
      onNavigate('episode', { day: qState.episodeDay });
    });
    container.querySelector('#btn-quiz-hub')?.addEventListener('click', () => {
      activeQuiz = null;
      renderQuizHub(container, onNavigate);
    });
    return;
  }

  const item = qState.questions[qState.index];
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const pct = Math.round((qState.index / total) * 100);

  container.innerHTML = `
    <div class="detail-stack fade-in">
      <div class="back-bar">
        <button class="btn btn-secondary btn-sm" id="btn-exit-quiz">${ICONS.back} Test Listesi</button>
        <span class="badge">${qState.index + 1} / ${total} • Puan: ${qState.score}</span>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="badge badge-accent">${escapeHtml(qState.title)}</span>
          ${qState.mode === 'mixed' && item.episodeKonu ? `<span style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(item.episodeKonu)}</span>` : ''}
        </div>
        <div class="progress-track" style="margin-bottom:14px;">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>

        <h2 style="font-size:1.3rem;line-height:1.35;">${escapeHtml(item.q)}</h2>

        ${
          qState.hintShown && !qState.answered
            ? `<div class="quiz-feedback" style="border-color:var(--accent-border);background:var(--accent-soft);">
                <strong>İpucu:</strong> ${escapeHtml(item.explanation.slice(0, 72))}…
              </div>`
            : ''
        }

        <div class="quiz-option-list">
          ${item.options
            .map((opt, idx) => {
              let cls = '';
              if (qState.eliminated.includes(idx)) cls = 'eliminated';
              if (qState.answered) {
                if (idx === item.answer) cls = 'correct';
                else if (idx === qState.selected) cls = 'wrong';
              }
              return `
                <button class="quiz-opt ${cls}" data-opt="${idx}" ${qState.answered ? 'disabled' : ''}>
                  <span class="opt-letter">${letters[idx] || idx + 1}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>`;
            })
            .join('')}
        </div>

        ${
          !qState.answered
            ? `<div class="joker-bar">
                <button class="btn btn-secondary btn-sm" id="btn-joker-50" ${qState.joker50Left <= 0 || qState.eliminated.length > 0 ? 'disabled' : ''}>
                  50:50 Ele (${qState.joker50Left})
                </button>
                <button class="btn btn-secondary btn-sm" id="btn-joker-hint" ${qState.jokerHintLeft <= 0 || qState.hintShown ? 'disabled' : ''}>
                  İpucu Gör (${qState.jokerHintLeft})
                </button>
              </div>`
            : `<div class="quiz-feedback">
                <strong>${qState.selected === item.answer ? 'Doğru!' : 'Açıklama:'}</strong>
                <p class="justify-text" style="margin-top:4px;">${escapeHtml(item.explanation)}</p>
              </div>
              <div style="margin-top:12px;display:flex;justify-content:flex-end;">
                <button class="btn btn-primary" id="btn-next-q">${qState.index + 1 === total ? 'Sonucu Gör' : 'Sonraki Soru →'}</button>
              </div>`
        }
      </div>
    </div>
  `;

  container.querySelector('#btn-exit-quiz')?.addEventListener('click', () => {
    activeQuiz = null;
    renderQuizHub(container, onNavigate);
  });

  container.querySelectorAll('[data-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (qState.answered) return;
      const pick = Number(btn.dataset.opt);
      qState.selected = pick;
      qState.answered = true;
      if (pick === item.answer) qState.score += 1;
      renderActiveQuiz(container, onNavigate);
    });
  });

  container.querySelector('#btn-joker-50')?.addEventListener('click', () => {
    if (qState.joker50Left <= 0 || qState.eliminated.length > 0) return;
    const wrongs = item.options.map((_, i) => i).filter((i) => i !== item.answer);
    qState.eliminated = shuffleArray(wrongs).slice(0, 2);
    qState.joker50Left -= 1;
    showToast('İki yanlış şık elendi');
    renderActiveQuiz(container, onNavigate);
  });

  container.querySelector('#btn-joker-hint')?.addEventListener('click', () => {
    if (qState.jokerHintLeft <= 0 || qState.hintShown) return;
    qState.hintShown = true;
    qState.jokerHintLeft -= 1;
    renderActiveQuiz(container, onNavigate);
  });

  container.querySelector('#btn-next-q')?.addEventListener('click', () => {
    qState.index += 1;
    qState.answered = false;
    qState.selected = -1;
    qState.eliminated = [];
    qState.hintShown = false;
    renderActiveQuiz(container, onNavigate);
  });
}
