// Siyer Usulü — Güvenli Depolama ve Tercih Yönetimi
import { APP_SETTINGS } from '../data/app-settings.js';

// app-settings.js içindeki olası eksik alanlara karşı güvenli varsayılanlar
const SAFE_STORAGE_KEY = APP_SETTINGS?.storageKey || 'siyer_usulu_state_v1';
const SAFE_STORAGE_VERSION = APP_SETTINGS?.storageVersion || APP_SETTINGS?.version || '1.0';
const SAFE_DEFAULTS = {
  theme: APP_SETTINGS?.defaults?.theme || APP_SETTINGS?.defaultTheme || 'sepia',
  fontScale: Number(APP_SETTINGS?.defaults?.fontScale ?? APP_SETTINGS?.defaultFontScale ?? 1) || 1,
  homeLayout: APP_SETTINGS?.defaults?.homeLayout || APP_SETTINGS?.defaultHomeLayout || 'grid'
};
const SAFE_THEMES = Array.isArray(APP_SETTINGS?.themes) && APP_SETTINGS.themes.length > 0
  ? APP_SETTINGS.themes
  : [{ id: 'sepia' }, { id: 'light' }, { id: 'dark' }];
const SAFE_FONT_LIMITS = {
  min: Number(APP_SETTINGS?.fontScaleLimits?.min ?? 0.85),
  max: Number(APP_SETTINGS?.fontScaleLimits?.max ?? 1.3)
};

const DEFAULT_STATE = {
  version: SAFE_STORAGE_VERSION,
  theme: SAFE_DEFAULTS.theme,
  fontScale: SAFE_DEFAULTS.fontScale,
  homeLayout: SAFE_DEFAULTS.homeLayout,
  introSeen: false,
  readDays: [],
  favorites: [],
  notes: {},
  quizScores: {},
  gameBest: 0
};

function cloneDefaultState() {
  try {
    return structuredClone(DEFAULT_STATE);
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(SAFE_STORAGE_KEY);
    if (!raw) return cloneDefaultState();
    const parsed = JSON.parse(raw);
    return {
      ...cloneDefaultState(),
      ...parsed,
      readDays: Array.isArray(parsed.readDays) ? parsed.readDays : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      quizScores: parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {}
    };
  } catch {
    return cloneDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(SAFE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Depolama dolu veya kısıtlıysa sessizce devam et
  }
}

export function getState() {
  return state;
}

export function applyPreferences() {
  const validThemes = SAFE_THEMES.map((t) => (typeof t === 'string' ? t : t.id));
  const theme = validThemes.includes(state.theme) ? state.theme : SAFE_DEFAULTS.theme;
  document.documentElement.setAttribute('data-theme', theme);
  const clamped = Math.min(
    SAFE_FONT_LIMITS.max,
    Math.max(SAFE_FONT_LIMITS.min, Number(state.fontScale) || 1)
  );
  document.documentElement.style.setProperty('--font-scale', String(clamped));
}

export function setTheme(themeId) {
  state.theme = themeId;
  saveState();
  applyPreferences();
}

export function stepFontScale(delta) {
  const { min, max } = SAFE_FONT_LIMITS;
  const next = Math.round(((Number(state.fontScale) || 1) + delta) * 100) / 100;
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
  return { readCount, favCount, noteCount, solvedCorrect, completedQuizzes, gameBest: state.gameBest };
}
