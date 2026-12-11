const fs = require('fs');

let c = fs.readFileSync('src/pages/ProjectVerse.jsx', 'utf8');

// 1. Add gamification context import
if (!c.includes("import { useGamification }")) {
  c = c.replace(
    "import { useToast } from '../context/ToastContext';",
    "import { useToast } from '../context/ToastContext';\nimport { useGamification } from '../context/GamificationContext';"
  );
}

// 2. Consume awardXP inside ProjectVerse component
if (!c.includes("const { awardXP } = useGamification")) {
  c = c.replace(
    "const { addToast } = useToast ? useToast() : { addToast: (m) => console.log(m) };",
    "const { addToast } = useToast ? useToast() : { addToast: (m) => console.log(m) };\n  const { awardXP, unlockBadge } = useGamification ? useGamification() : { awardXP: () => {}, unlockBadge: () => {} };"
  );
}

// 3. Award XP on milestone task toggle
const oldToggleTask = `  // Toggle Task Completion in Build Studio
  const handleToggleTask = (projectId, taskTitle) => {
    setCompletedTasks(prev => {
      const projTasks = prev[projectId] || {};
      const updated = { ...projTasks, [taskTitle]: !projTasks[taskTitle] };
      return { ...prev, [projectId]: updated };
    });
  };`;

const newToggleTask = `  // Toggle Task Completion in Build Studio with Gamified XP & Badges
  const handleToggleTask = (projectId, taskTitle) => {
    setCompletedTasks(prev => {
      const projTasks = prev[projectId] || {};
      const wasDone = Boolean(projTasks[taskTitle]);
      const updated = { ...projTasks, [taskTitle]: !wasDone };

      if (!wasDone && awardXP) {
        awardXP('PROJECT_MILESTONE_BUILT', 75);
        addToast({ message: 'Milestone task completed! +75 AP Aura Resonance 🛠️', type: 'success' });
      }

      return { ...prev, [projectId]: updated };
    });
  };`;

const normC = c.replace(/\r\n/g, '\n');
const normOldToggle = oldToggleTask.replace(/\r\n/g, '\n');
const normNewToggle = newToggleTask.replace(/\r\n/g, '\n');

if (normC.includes(normOldToggle)) {
  c = normC.replace(normOldToggle, normNewToggle);
  console.log('Replaced handleToggleTask in ProjectVerse.jsx!');
} else {
  console.log('oldToggleTask not found in ProjectVerse.jsx');
}

fs.writeFileSync('src/pages/ProjectVerse.jsx', c, 'utf8');
console.log('ProjectVerse.jsx successfully wired with gamification!');
