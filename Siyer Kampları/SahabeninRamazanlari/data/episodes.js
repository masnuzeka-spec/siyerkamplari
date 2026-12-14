import { EPISODES_PART_1 } from './episodes-part1.js';
import { EPISODES_PART_2 } from './episodes-part2.js';
import { EPISODES_PART_3 } from './episodes-part3.js';
import { EPISODE_SUMMARIES } from './episode-summaries.js';

export const EPISODES = [
  ...EPISODES_PART_1,
  ...EPISODES_PART_2,
  ...EPISODES_PART_3
].map((ep) => ({
  ...ep,
  summarySections: EPISODE_SUMMARIES[ep.day] || []
}));

export const TOTAL_EPISODES = EPISODES.length;
export const TOTAL_QUESTIONS = EPISODES.reduce(
  (sum, ep) => sum + (Array.isArray(ep.questions) ? ep.questions.length : 0),
  0
);

export function getEpisodeByDay(day) {
  return EPISODES.find((ep) => ep.day === Number(day)) || EPISODES[0];
}

export function getEpisodeById(id) {
  return EPISODES.find((ep) => ep.id === id || ep.day === Number(id)) || EPISODES[0];
}

export function getEpisodesByCategory(categoryId) {
  if (!categoryId || categoryId === 'all') return EPISODES;
  return EPISODES.filter((ep) => ep.category === categoryId);
}

export function getAllQuestions() {
  const list = [];
  for (const ep of EPISODES) {
    ep.questions.forEach((q, idx) => {
      list.push({
        ...q,
        episodeDay: ep.day,
        episodeSahabi: ep.sahabi,
        episodeTitle: ep.title,
        uid: `${ep.day}-${idx}`
      });
    });
  }
  return list;
}
