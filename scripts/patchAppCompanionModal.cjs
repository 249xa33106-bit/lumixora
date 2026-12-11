const fs = require('fs');

let content = fs.readFileSync('src/App.jsx', 'utf8');

// 1. Add import for CursorCompanionModal
const importTarget = "import StudentOnboardingModal from './components/StudentOnboardingModal';";
const importRepl = `import StudentOnboardingModal from './components/StudentOnboardingModal';
import CursorCompanionModal from './components/CursorCompanionModal';`;

// 2. Add state showCompanionModal in App component
const stateTarget = "  const [showTomAndJerryIntro, setShowTomAndJerryIntro] = useState(false);";
const stateRepl = `  const [showTomAndJerryIntro, setShowTomAndJerryIntro] = useState(false);
  const [showCompanionModal, setShowCompanionModal] = useState(false);`;

// 3. In handleLogin, trigger modal if user hasn't selected their companion preference yet
const loginTarget = "    setActiveTab('dashboard');";
const loginRepl = `    // Ask user for their companion/style preference if not decided yet
    try {
      const companionPref = localStorage.getItem('lumixora_companion_decided');
      if (!companionPref) {
        setShowCompanionModal(true);
      }
    } catch (e) {}

    setActiveTab('dashboard');`;

// 4. In render, include CursorCompanionModal
const modalMountTarget = "            {showTomAndJerryIntro && (";
const modalMountRepl = `            <CursorCompanionModal
              isOpen={showCompanionModal}
              onClose={() => setShowCompanionModal(false)}
              onSelect={(styleId) => {
                try {
                  localStorage.setItem('lumixora_companion_decided', 'true');
                  if (styleId === 'off') {
                    localStorage.setItem('lumixora_cursor_glow', 'false');
                    localStorage.setItem('lumixora_cursor_mode', 'off');
                    window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: false, mode: 'off' } }));
                  } else {
                    localStorage.setItem('lumixora_cursor_glow', 'true');
                    localStorage.setItem('lumixora_cursor_mode', styleId);
                    window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: true, mode: styleId } }));
                  }
                } catch (e) {}
              }}
            />
            {showTomAndJerryIntro && (`;

const norm = str => str.replace(/\r\n/g, '\n');
content = norm(content).replace(norm(importTarget), norm(importRepl));
content = norm(content).replace(norm(stateTarget), norm(stateRepl));
content = norm(content).replace(norm(loginTarget), norm(loginRepl));
content = norm(content).replace(norm(modalMountTarget), norm(modalMountRepl));

fs.writeFileSync('src/App.jsx', content, 'utf8');
console.log('App.jsx successfully patched with CursorCompanionModal!');
