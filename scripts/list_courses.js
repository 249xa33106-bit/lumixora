import { ALL_COURSES } from '../src/data/coursesData.js';
console.log(`Total courses in ALL_COURSES: ${ALL_COURSES.length}`);
ALL_COURSES.forEach((c, idx) => {
  console.log(`${idx + 1}. [${c.id}] ${c.title} (${c.modules?.length || 0} modules)`);
});
