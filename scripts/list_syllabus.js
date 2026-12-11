import { INITIAL_SYLLABUS_VIDEOS } from '../src/data/syllabusVideosData.js';
console.log(`Total subjects in INITIAL_SYLLABUS_VIDEOS: ${INITIAL_SYLLABUS_VIDEOS.length}`);
const subjectCodes = INITIAL_SYLLABUS_VIDEOS.map(s => `${s.subjectCode}: ${s.subjectName}`);
console.log(subjectCodes.slice(0, 15));
