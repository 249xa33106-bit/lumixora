const fs = require('fs');

let c = fs.readFileSync('src/services/gamificationService.js', 'utf8');

// Replace getDailyAndWeeklyChallenges function with outcome-oriented missions
const oldChallengesFunction = `export function getDailyAndWeeklyChallenges(uid) {
  // Check local cache first to ensure persistent challenges for the day
  let challenges = LOCAL_DB.get(\`challenges_\${uid}\`, null);
  const todayStr = new Date().toDateString();

  if (!challenges || challenges.date !== todayStr) {
    // Generate AI-aligned randomized challenges
    challenges = {
      date: todayStr,
      daily: [
        { id: 'd1', text: 'Solve 10 practice questions', target: 10, current: 0, rewardXp: 50, rewardCoins: 10, key: 'quiz_questions', type: 'quiz' },
        { id: 'd2', text: 'Study core concept for 20 minutes', target: 20, current: 0, rewardXp: 40, rewardCoins: 8, key: 'study_minutes', type: 'study' },
        { id: 'd3', text: 'Resolve one AI-generated study task', target: 1, current: 0, rewardXp: 30, rewardCoins: 5, key: 'ai_task', type: 'ai' }
      ],
      weekly: [
        { id: 'w1', text: 'Study for 100 minutes total', target: 100, current: 0, rewardXp: 150, rewardCoins: 30, key: 'study_minutes', type: 'study' },
        { id: 'w2', text: 'Score > 90% in two quizzes', target: 2, current: 0, rewardXp: 200, rewardCoins: 50, key: 'score_90_count', type: 'quiz' },
        { id: 'w3', text: 'Upload 3 high-quality revision notes', target: 3, current: 0, rewardXp: 120, rewardCoins: 25, key: 'notes_upload_count', type: 'notes' }
      ]
    };
    LOCAL_DB.set(\`challenges_\${uid}\`, challenges);
  }

  return challenges;
}`;

const newChallengesFunction = `export function getDailyAndWeeklyChallenges(uid) {
  // Check local cache first to ensure persistent challenges for the day
  let challenges = LOCAL_DB.get(\`challenges_\${uid}\`, null);
  const todayStr = new Date().toDateString();

  if (!challenges || challenges.date !== todayStr) {
    // Structured Learning Missions: Learn -> Practice -> Build -> Prove
    challenges = {
      date: todayStr,
      daily: [
        { id: 'd1', text: 'Code Arena: Solve 1 Coding Challenge with Passing Tests', target: 1, current: 0, rewardXp: 60, rewardCoins: 15, key: 'coding_challenge', type: 'code', icon: '💻' },
        { id: 'd2', text: 'Deep Study Flow: Complete 20 active minutes in Core Tracks', target: 20, current: 0, rewardXp: 40, rewardCoins: 10, key: 'study_minutes', type: 'study', icon: '⏳' },
        { id: 'd3', text: 'Core Assessment: Complete 1 diagnostic quiz or topic test', target: 1, current: 0, rewardXp: 50, rewardCoins: 12, key: 'quiz_questions', type: 'quiz', icon: '🎯' },
        { id: 'd4', text: 'Communication Sprint: 1 SpeakVerse or AI Twin viva session', target: 1, current: 0, rewardXp: 45, rewardCoins: 10, key: 'speakverse_session', type: 'speech', icon: '🎙️' }
      ],
      weekly: [
        { id: 'w1', text: 'Mastery Discipline: 500+ Active Study Minutes across curriculum', target: 100, current: 0, rewardXp: 200, rewardCoins: 50, key: 'study_minutes', type: 'study', icon: '⚡' },
        { id: 'w2', text: 'Algorithm Sprint: Solve 5 DSA or Web Architecture challenges', target: 5, current: 0, rewardXp: 250, rewardCoins: 60, key: 'coding_challenge', type: 'code', icon: '⚔️' },
        { id: 'w3', text: 'Project Milestone: Complete 1 ProjectVerse phase or upload proof', target: 1, current: 0, rewardXp: 200, rewardCoins: 45, key: 'project_build', type: 'project', icon: '🚀' },
        { id: 'w4', text: 'Placement Interview: Clear 1 AI Mock Technical Interview with 75%+', target: 1, current: 0, rewardXp: 250, rewardCoins: 50, key: 'mock_interview', type: 'interview', icon: '👑' }
      ]
    };
    LOCAL_DB.set(\`challenges_\${uid}\`, challenges);
  }

  return challenges;
}`;

const normC = c.replace(/\r\n/g, '\n');
const normOld = oldChallengesFunction.replace(/\r\n/g, '\n');
const normNew = newChallengesFunction.replace(/\r\n/g, '\n');

if (normC.includes(normOld)) {
  const updated = normC.replace(normOld, normNew);
  fs.writeFileSync('src/services/gamificationService.js', updated, 'utf8');
  console.log('Successfully upgraded getDailyAndWeeklyChallenges in gamificationService.js!');
} else {
  console.log('oldChallengesFunction not found in gamificationService.js');
}
