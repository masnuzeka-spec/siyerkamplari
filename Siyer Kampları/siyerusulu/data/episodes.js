import { EPISODES_PART1 } from './episodes-part1.js';
import { EPISODES_PART2 } from './episodes-part2.js';
import { EPISODES_PART3 } from './episodes-part3.js';
import { EPISODE_SUMMARIES } from './episode-summaries.js';

export const EPISODES = [
  ...EPISODES_PART1,
  ...EPISODES_PART2,
  ...EPISODES_PART3
].map((ep) => ({
  ...ep,
  konu: ep.konu || ep.title,
  videoId: ep.videoId || ep.youtubeId,
  summarySections: EPISODE_SUMMARIES[ep.day] || []
}));

export const TOTAL_EPISODES = EPISODES.length;

export const TOTAL_QUESTIONS = EPISODES.reduce(
  (sum, ep) => sum + (Array.isArray(ep.questions) ? ep.questions.length : 0),
  0
);

export function getEpisodeByDay(day) {
  const numericDay = Number(day);
  return EPISODES.find((ep) => ep.day === numericDay) || null;
}

export function getEpisodeById(id) {
  return EPISODES.find((ep) => ep.id === id || ep.day === Number(id)) || null;
}

export function getEpisodesByCategory(categoryId) {
  if (!categoryId || categoryId === 'all') return EPISODES;
  return EPISODES.filter((ep) => ep.category === categoryId);
}

export function getAllQuestions() {
  const all = [];
  EPISODES.forEach((ep) => {
    (ep.questions || []).forEach((q, idx) => {
      all.push({
        ...q,
        day: ep.day,
        episodeId: ep.id,
        episodeTitle: ep.title,
        questionIndex: idx
      });
    });
  });
  return all;
}
