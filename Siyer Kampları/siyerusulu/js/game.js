// Siyer Usulü — İpucu Oyunu (Güvenli Alan Eşleştirmeli)

import { EPISODES } from '../data/episodes.js';
import { getState, updateGameBest } from './storage.js';
import { escapeHtml, getDayLabel, shuffleArray } from './utils.js';

let gameSession = null;

/**
 * Bölüm nesnesinden şıklarda gösterilecek başlığı güvenli biçimde döndürür.
 * episodes.js içinde 'konu', 'topic', 'shortTitle' veya 'title' alanlarından hangisi varsa onu kullanır.
 */
function getEpisodeLabel(ep) {
  if (!ep) return '';
  return ep.konu || ep.topic || ep.shortTitle || ep.title || getDayLabel(ep.day);
}

/**
 * Bölümün ipuçlarını güvenli bir dizi olarak döndürür.
 */
function getEpisodeClues(ep) {
  if (Array.isArray(ep?.clues) && ep.clues.length > 0) return ep.clues;
  if (Array.isArray(ep?.lessons) && ep.lessons.length > 0) return ep.lessons.slice(0, 3);
  if (ep?.summary) return [ep.summary];
  return ['Bu bölümün başlığını tahmin ediniz.'];
}

function createSession() {
  const pool = Array.isArray(EPISODES) ? EPISODES : [];
  const rounds = shuffleArray(pool).slice(0, Math.min(10, pool.length));
  return {
    rounds,
    index: 0,
    score: 0,
    clueCount: 1,
    answered: false,
    pickedDay: null,
    options: rounds.length > 0 ? buildOptions(rounds[0]) : []
  };
}

function buildOptions(targetEp) {
  const distractors = shuffleArray(EPISODES.filter((e) => e.day !== targetEp.day)).slice(0, 3);
  return shuffleArray([targetEp, ...distractors]);
}

export function renderGame(container, onNavigate) {
  if (!gameSession) gameSession = createSession();
  const s = gameSession;
  const best = getState().gameBest;

  if (!s.rounds.length) {
    container.innerHTML = `
      <div class="card fade-in" style="text-align:center;padding:28px 18px;">
        <p style="color:var(--text-secondary);">Oyun için yeterli bölüm verisi bulunamadı.</p>
        <button class="btn btn-primary" id="btn-game-home" style="margin-top:12px;">Ana Sayfa</button>
      </div>
    `;
    container.querySelector('#btn-game-home')?.addEventListener('click', () => onNavigate('home'));
    return;
  }

  if (s.index >= s.rounds.length) {
    updateGameBest(s.score);
    const updatedBest = getState().gameBest;
    container.innerHTML = `
      <div class="card fade-in" style="text-align:center;padding:28px 18px;">
        <span class="badge badge-accent">Bu Ders Hangisi? • Oyun Tamamlandı</span>
        <h1 style="font-size:2.1rem;margin:12px 0 6px;">${s.score} Puan</h1>
        <p style="color:var(--text-secondary);margin-bottom:16px;">
          ${s.rounds.length} tur tamamlandı. En yüksek skorun: <strong>${updatedBest} puan</strong>.
        </p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-game-restart">Yeni Oyun Başlat</button>
          <button class="btn btn-secondary" id="btn-game-home">Ana Sayfa</button>
        </div>
      </div>
    `;
    container.querySelector('#btn-game-restart')?.addEventListener('click', () => {
      gameSession = createSession();
      renderGame(container, onNavigate);
    });
    container.querySelector('#btn-game-home')?.addEventListener('click', () => onNavigate('home'));
    return;
  }

  const target = s.rounds[s.index];
  const clues = getEpisodeClues(target);
  const targetLabel = getEpisodeLabel(target);
  const pointsMap = { 1: 30, 2: 20, 3: 10 };
  const potentialPts = pointsMap[s.clueCount] || 10;

  container.innerHTML = `
    <div class="detail-stack fade-in">
      <div class="section-head">
        <h1>Bu Olay Hangi Bölüm?</h1>
        <span class="section-head-meta">Tur ${s.index + 1} / ${s.rounds.length} • Skor: ${s.score}</span>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="badge badge-accent">İlk ipucunda bil: +${potentialPts} puan</span>
          <span style="font-size:0.76rem;color:var(--text-muted);">En yüksek: ${best} puan</span>
        </div>

        <div class="clue-list">
          ${clues
            .slice(0, s.clueCount)
            .map(
              (clue, i) => `
            <div class="clue-card">
              <div class="clue-card-label">${i + 1}. İpucu</div>
              <p class="justify-text">${escapeHtml(clue)}</p>
            </div>`
            )
            .join('')}
        </div>

        ${
          !s.answered && s.clueCount < clues.length
            ? `<button class="btn btn-secondary btn-sm" id="btn-more-clue" style="margin-bottom:8px;">
                Bir İpucu Daha Aç (${s.clueCount}/${clues.length})
              </button>`
            : ''
        }

        <div class="quiz-option-list">
          ${s.options
            .map((opt, idx) => {
              let cls = '';
              if (s.answered) {
                if (opt.day === target.day) cls = 'correct';
                else if (opt.day === s.pickedDay) cls = 'wrong';
              }
              return `
                <button class="quiz-opt ${cls}" data-guess="${opt.day}" ${s.answered ? 'disabled' : ''}>
                  <span class="opt-letter">${idx + 1}</span>
                  <span>${escapeHtml(getEpisodeLabel(opt))}</span>
                </button>`;
            })
            .join('')}
        </div>

        ${
          s.answered
            ? `<div class="quiz-feedback">
                <strong>${s.pickedDay === target.day ? `Doğru! (+${potentialPts} puan)` : `Doğru cevap: ${escapeHtml(targetLabel)}`}</strong>
                <p style="margin-top:4px;">${escapeHtml(getDayLabel(target.day))} — ${escapeHtml(target.title || targetLabel)}</p>
              </div>
              <div style="margin-top:12px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" id="btn-open-target-ep">Bölümü İncele</button>
                <button class="btn btn-primary" id="btn-next-round">${s.index + 1 === s.rounds.length ? 'Skoru Gör' : 'Sonraki Tur →'}</button>
              </div>`
            : ''
        }
      </div>
    </div>
  `;

  container.querySelector('#btn-more-clue')?.addEventListener('click', () => {
    if (s.clueCount < clues.length) {
      s.clueCount += 1;
      renderGame(container, onNavigate);
    }
  });

  container.querySelectorAll('[data-guess]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (s.answered) return;
      s.pickedDay = Number(btn.dataset.guess);
      s.answered = true;
      if (s.pickedDay === target.day) s.score += potentialPts;
      renderGame(container, onNavigate);
    });
  });

  container.querySelector('#btn-open-target-ep')?.addEventListener('click', () => {
    onNavigate('episode', { day: target.day });
  });

  container.querySelector('#btn-next-round')?.addEventListener('click', () => {
    s.index += 1;
    s.clueCount = 1;
    s.answered = false;
    s.pickedDay = null;
    if (s.index < s.rounds.length) {
      s.options = buildOptions(s.rounds[s.index]);
    }
    renderGame(container, onNavigate);
  });
}
