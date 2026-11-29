/**
 * learningDnaService.js
 * Lumixora Learning DNA™ & Cognitive Retention Engine
 * 
 * Provides:
 * 1. Cognitive Learning DNA Profile (strengths, recurring bottlenecks, learning velocity)
 * 2. Adaptive Difficulty & Prerequisite Remediation Engine
 * 3. Spaced Repetition Engine (Ebbinghaus Forgetting Curve with active recall missions)
 * 4. Fast-Track Diagnostic Assessments for experienced students
 */

export const STORAGE_LEARNING_DNA_KEY = 'lumixora_learning_dna_profile';
export const STORAGE_SPACED_REPETITION_KEY = 'lumixora_spaced_repetition_queue';

// Standard Spaced Repetition Intervals (in days)
const REPETITION_INTERVALS = [1, 3, 7, 14, 30, 60, 120];

/**
 * Returns default Learning DNA Profile
 */
export function getDefaultLearningDna() {
  return {
    learnerType: 'visual-builder', // 'visual-builder' | 'theory-first' | 'fast-iterator'
    overallMasteryScore: 68,
    learningVelocityIndex: 1.25, // 1.0 = average, >1.0 = accelerated
    activeRecallAccuracy: 84, // percentage
    strengths: ['Algorithmic Thinking', 'Clean Syntax', 'Data Structures'],
    growthAreas: ['Dynamic Memory Pointers', 'Time Complexity Tradeoffs', 'Asynchronous State'],
    preferredFormat: 'interactive-code', // 'interactive-code' | '3d-visualization' | 'video-audio'
    consecutiveStreakDays: 7,
    totalConceptsMastered: 24,
    totalPracticeMinutes: 1420,
    examShieldActive: false, // Automatically prioritized during semester exam periods
    lastDiagnosticDate: new Date().toISOString()
  };
}

/**
 * Load or initialize student's Learning DNA
 */
export function getStoredLearningDna() {
  if (typeof window === 'undefined') return getDefaultLearningDna();
  try {
    const raw = localStorage.getItem(STORAGE_LEARNING_DNA_KEY);
    if (raw) return { ...getDefaultLearningDna(), ...JSON.parse(raw) };
  } catch (e) {}
  return getDefaultLearningDna();
}

/**
 * Persist student's Learning DNA and notify listeners
 */
export function saveLearningDna(dna) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_LEARNING_DNA_KEY, JSON.stringify(dna));
    window.dispatchEvent(new CustomEvent('lumixora_learning_dna_updated', { detail: dna }));
  } catch (e) {}
}

/**
 * Record a student learning attempt & dynamically adapt Learning DNA
 */
export function recordLearningAttempt(conceptId, isSuccess, difficulty = 'medium', details = {}) {
  const current = getStoredLearningDna();
  const updated = { ...current };

  if (isSuccess) {
    updated.overallMasteryScore = Math.min(100, updated.overallMasteryScore + 1.5);
    updated.totalConceptsMastered += 1;
    // Schedule next spaced repetition review
    scheduleNextSpacedReview(conceptId, details.conceptTitle || conceptId, true);
  } else {
    // Concept struggled: detect prerequisite and add to growth areas
    updated.overallMasteryScore = Math.max(20, updated.overallMasteryScore - 1.0);
    if (!updated.growthAreas.includes(details.conceptTitle || conceptId)) {
      updated.growthAreas = [details.conceptTitle || conceptId, ...updated.growthAreas].slice(0, 5);
    }
    // Schedule immediate recall reinforcement for next day
    scheduleNextSpacedReview(conceptId, details.conceptTitle || conceptId, false);
  }

  saveLearningDna(updated);
  return updated;
}

/**
 * Get Spaced Repetition Review Queue (Due Today)
 */
export function getDueSpacedRepetitionReviews() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_SPACED_REPETITION_KEY);
    const queue = raw ? JSON.parse(raw) : [];
    const now = Date.now();
    return queue.filter(item => item.nextReviewTimestamp <= now && !item.completedToday);
  } catch (e) {
    return [];
  }
}

/**
 * Schedule next Spaced Repetition Review for a concept
 */
export function scheduleNextSpacedReview(conceptId, conceptTitle, wasSuccessful) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_SPACED_REPETITION_KEY);
    const queue = raw ? JSON.parse(raw) : [];
    const existingIndex = queue.findIndex(item => item.conceptId === conceptId);

    const now = Date.now();
    let repetitionStage = 0;

    if (existingIndex >= 0) {
      const existing = queue[existingIndex];
      repetitionStage = wasSuccessful ? Math.min(REPETITION_INTERVALS.length - 1, existing.repetitionStage + 1) : 0;
    }

    const intervalDays = REPETITION_INTERVALS[repetitionStage];
    const nextTimestamp = now + intervalDays * 24 * 60 * 60 * 1000;

    const reviewItem = {
      conceptId,
      conceptTitle,
      repetitionStage,
      intervalDays,
      lastReviewedTimestamp: now,
      nextReviewTimestamp: nextTimestamp,
      completedToday: false,
      retentionStrength: Math.min(100, 50 + repetitionStage * 8)
    };

    if (existingIndex >= 0) {
      queue[existingIndex] = reviewItem;
    } else {
      queue.push(reviewItem);
    }

    localStorage.setItem(STORAGE_SPACED_REPETITION_KEY, JSON.stringify(queue));
    window.dispatchEvent(new CustomEvent('lumixora_spaced_repetition_updated', { detail: queue }));
  } catch (e) {}
}

/**
 * Mark a Spaced Repetition review completed today
 */
export function completeSpacedReview(conceptId, recallAccuracyScore = 100) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_SPACED_REPETITION_KEY);
    let queue = raw ? JSON.parse(raw) : [];
    const item = queue.find(q => q.conceptId === conceptId);
    if (item) {
      item.completedToday = true;
      scheduleNextSpacedReview(conceptId, item.conceptTitle, recallAccuracyScore >= 70);
    }
  } catch (e) {}
}

/**
 * Get Prerequisite Remediation Path for a student struggling with a concept
 */
export const CONCEPT_REMEDIATION_MAP = {
  'pointers_c': {
    missingPrerequisite: 'Memory Addresses & RAM Stack Frames',
    remedyExplanation: 'A pointer is simply an integer holding a house address in your computer RAM. Before dereferencing (*p), visualize RAM as a series of numbered postal boxes.',
    recommendedVisualizer: '3d-ram-box',
    practiceActionUrl: '#foundationverse?lang=c&topic=pointers_memory',
    portalTarget: 'foundationverse'
  },
  'recursion_dsa': {
    missingPrerequisite: 'Call Stack Frames & LIFO Execution',
    remedyExplanation: 'Every function call places a stack plate in memory. The base condition is simply the command that tells the program when to start taking plates off the stack.',
    recommendedVisualizer: 'stack-call-animator',
    practiceActionUrl: '#coding-practice?topic=recursion',
    portalTarget: 'coding-practice'
  },
  'async_await_js': {
    missingPrerequisite: 'JavaScript Event Loop & Microtask Queue',
    remedyExplanation: 'JavaScript is single-threaded. When you await a Promise, the engine delegates the network task to browser Web APIs and handles other clicks before returning your result.',
    recommendedVisualizer: 'event-loop-visualizer',
    practiceActionUrl: '#foundationverse?lang=javascript&topic=async_promises',
    portalTarget: 'foundationverse'
  },
  'binary_search': {
    missingPrerequisite: 'Monotonic Order & Divide-and-Conquer Midpoint Calculation',
    remedyExplanation: 'Think of guessing a dictionary word. You open the exact middle page: if the target is after, eliminate the entire left half with one comparison.',
    recommendedVisualizer: 'binary-search-array',
    practiceActionUrl: '#coding-practice?topic=binary_search',
    portalTarget: 'coding-practice'
  }
};

/**
 * Get diagnostic fast-track test for testing out of fundamentals
 */
export function getDiagnosticAssessment(topicId = 'programming_fundamentals') {
  return {
    id: topicId,
    title: 'Diagnostic Test: Programming Fundamentals & DSA Readiness',
    timeLimitSeconds: 300,
    passingThresholdPercent: 80,
    questions: [
      {
        id: 'q1',
        prompt: 'What will be stored in variable `b` after: `int a = 10; int *p = &a; int b = *p + 5;`?',
        options: ['10', '15', 'Memory address of a', 'Syntax Error'],
        correctIndex: 1,
        explanation: '`*p` dereferences the pointer, fetching the value of `a` (10), so `10 + 5 = 15`.'
      },
      {
        id: 'q2',
        prompt: 'Which data structure allows O(1) average lookup and insertion time complexity?',
        options: ['Array', 'Linked List', 'Hash Map (Hash Table)', 'Binary Search Tree'],
        correctIndex: 2,
        explanation: 'Hash Maps calculate bucket indexes via a hash function, achieving O(1) amortized lookup.'
      },
      {
        id: 'q3',
        prompt: 'What is the space complexity of standard recursive Depth First Search on a tree of height H?',
        options: ['O(1)', 'O(H) due to call stack', 'O(N^2)', 'O(log H)'],
        correctIndex: 1,
        explanation: 'Each level of the tree adds one activation record to the program call stack, requiring O(H) auxiliary memory.'
      }
    ]
  };
}
