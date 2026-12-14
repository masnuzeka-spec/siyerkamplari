// Herkes İçin Siyer — Bölüm Verileri Birleştirici ve Yardımcı Fonksiyonlar

import { EPISODES_PART_1 } from './episodes-part1.js';
import { EPISODES_PART_2 } from './episodes-part2.js';
import { EPISODES_PART_3 } from './episodes-part3.js';
import { EPISODE_SUMMARIES } from './episode-summaries.js';

// Tüm bölümleri tek bir dizide birleştirir ve detaylı madde özetlerini bağlar
export const EPISODES = [
  ...EPISODES_PART_1,
  ...EPISODES_PART_2,
  ...EPISODES_PART_3
].map((ep) => ({
  ...ep,
  summarySections: EPISODE_SUMMARIES[ep.day] || []
}));

// Toplam bölüm ve soru sayıları
export const TOTAL_EPISODES = EPISODES.length;

export const TOTAL_QUESTIONS = EPISODES.reduce(
  (sum, ep) => sum + (Array.isArray(ep.questions) ? ep.questions.length : 0),
  0
);

/**
 * Gün/bölüm numarasına göre ilgili bölümü döndürür.
 * @param {number|string} day
 * @returns {object}
 */
export function getEpisodeByDay(day) {
  const num = Number(day);
  return EPISODES.find((ep) => Number(ep.day) === num) || EPISODES[0];
}

/**
 * Bölüm kimliğine (id) göre ilgili bölümü döndürür.
 * @param {string} id
 * @returns {object|null}
 */
export function getEpisodeById(id) {
  return EPISODES.find((ep) => ep.id === id) || null;
}

/**
 * Kategori kimliğine göre bölümleri filtreler.
 * @param {string} category
 * @returns {Array}
 */
export function getEpisodesByCategory(category) {
  if (!category || category === 'all') return EPISODES;
  return EPISODES.filter((ep) => ep.category === category);
}

/**
 * Tüm bölümlerdeki soruları tek bir düz liste halinde döndürür.
 * @returns {Array}
 */
export function getAllQuestions() {
  return EPISODES.flatMap((ep) =>
    (ep.questions || []).map((q, idx) => ({
      ...q,
      day: ep.day,
      episodeId: ep.id,
      episodeTitle: ep.title,
      index: idx
    }))
  );
}
