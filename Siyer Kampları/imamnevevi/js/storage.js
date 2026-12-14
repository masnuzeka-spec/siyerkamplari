import { APP_SETTINGS } from '../data/app-settings.js';

const DEFAULT_STATE = {
  version: APP_SETTINGS.storageVersion,
  theme: APP_SETTINGS.defaults.theme,
  fontScale: APP_SETTINGS.defaults.fontScale,
  homeLayout: APP_SETTINGS.defaults.homeLayout,
  introSeen: false,
  lastDay: null,
  readDays: [],
  readingDays: [],
  favorites: [],
  notes: {},
  quizScores: {},
  gameBest: 0
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(APP_SETTINGS.storageKey);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      readDays: Array.isArray(parsed.readDays) ? parsed.readDays : [],
      readingDays: Array.isArray(parsed.readingDays) ? parsed.readingDays : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      quizScores: parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {}
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(APP_SETTINGS.storageKey, JSON.stringify(state));
  } catch {
    // Depolama doluysa sessizce devam et
  }
}

export function getState() {
  return state;
}

export function applyPreferences() {
  const validThemes = APP_SETTINGS.themes.map((t) => t.id);
  const theme = validThemes.includes(state.theme) ? state.theme : APP_SETTINGS.defaults.theme;
  document.documentElement.setAttribute('data-theme', theme);
  const clamped = Math.min(
    APP_SETTINGS.fontScaleLimits.max,
    Math.max(APP_SETTINGS.fontScaleLimits.min, Number(state.fontScale) || 1)
  );
  document.documentElement.style.setProperty('--font-scale', String(clamped));
}

export function setTheme(themeId) {
  state.theme = themeId;
  saveState();
  applyPreferences();
}

export function stepFontScale(delta) {
  const { min, max } = APP_SETTINGS.fontScaleLimits;
  const next = Math.round((state.fontScale + delta) * 100) / 100;
  state.fontScale = Math.min(max, Math.max(min, next));
  saveState();
  applyPreferences();
  return state.fontScale;
}

export function setHomeLayout(layout) {
  state.homeLayout = layout === 'list' ? 'list' : 'grid';
  saveState();
}

export function markIntroSeen() {
  state.introSeen = true;
  saveState();
}

export function setLastDay(day) {
  const d = Number(day);
  if (d >= 1) {
    state.lastDay = d;
    saveState();
  }
}

export function toggleReadDay(day) {
  const d = Number(day);
  if (state.readDays.includes(d)) {
    state.readDays = state.readDays.filter((x) => x !== d);
  } else {
    state.readDays = [...state.readDays, d].sort((a, b) => a - b);
  }
  saveState();
  return state.readDays.includes(d);
}

export function toggleReadingDay(readingId) {
  const id = String(readingId);
  if (state.readingDays.includes(id)) {
    state.readingDays = state.readingDays.filter((x) => x !== id);
  } else {
    state.readingDays = [...state.readingDays, id];
  }
  saveState();
  return state.readingDays.includes(id);
}

export function toggleFavorite(day) {
  const d = Number(day);
  if (state.favorites.includes(d)) {
    state.favorites = state.favorites.filter((x) => x !== d);
  } else {
    state.favorites = [...state.favorites, d].sort((a, b) => a - b);
  }
  saveState();
  return state.favorites.includes(d);
}

export function saveNote(day, text) {
  const key = String(day);
  const trimmed = String(text ?? '').trim();
  if (!trimmed) {
    delete state.notes[key];
  } else {
    state.notes[key] = trimmed;
  }
  saveState();
}

export function recordQuizScore(dayKey, score, total) {
  const key = String(dayKey);
  const prev = state.quizScores[key];
  if (!prev || score >= prev.score) {
    state.quizScores[key] = { score, total, updatedAt: Date.now() };
    saveState();
  }
}

export function updateGameBest(score) {
  if (score > state.gameBest) {
    state.gameBest = score;
    saveState();
  }
}

export function getStatsSummary() {
  const readCount = state.readDays.length;
  const readingCount = state.readingDays.length;
  const favCount = state.favorites.length;
  const noteCount = Object.keys(state.notes).length;
  let solvedCorrect = 0;
  let completedQuizzes = 0;
  for (const [k, v] of Object.entries(state.quizScores)) {
    if (k !== 'mixed' && v && typeof v.score === 'number') {
      solvedCorrect += v.score;
      completedQuizzes += 1;
    }
  }
  return { readCount, readingCount, favCount, noteCount, solvedCorrect, completedQuizzes, gameBest: state.gameBest };
}
