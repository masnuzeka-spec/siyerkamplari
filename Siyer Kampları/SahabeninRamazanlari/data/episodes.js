import { EPISODES_PART_1 } from './episodes-part1.js';
import { EPISODES_PART_2 } from './episodes-part2.js';
import { EPISODES_PART_3 } from './episodes-part3.js';

export const EPISODES = [
  ...EPISODES_PART_1,
  ...EPISODES_PART_2,
  ...EPISODES_PART_3
];

export function getEpisodeByDay(day) {
  return EPISODES.find((ep) => ep.day === Number(day)) || EPISODES[0];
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
