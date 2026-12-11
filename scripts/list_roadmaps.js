import { ROADMAPS } from '../src/data/roadmapsData.js';
console.log(`Total ROADMAPS: ${ROADMAPS.length}`);
ROADMAPS.forEach((r, idx) => {
  console.log(`${idx + 1}. [${r.id}] ${r.title}`);
});
