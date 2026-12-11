const fs = require('fs');

let content = fs.readFileSync('src/components/CursorGlow.jsx', 'utf8');

// Replace styleMode initialization
const oldMode = `  const [styleMode, setStyleMode] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_cursor_mode');
      if (saved && CURSOR_STYLES.some(s => s.id === saved)) return saved;
      return 'tom_and_jerry';
    } catch (e) {
      return 'tom_and_jerry';
    }
  });`;

const newMode = `  const [styleMode, setStyleMode] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_cursor_mode');
      if (saved && CURSOR_STYLES.some(s => s.id === saved)) return saved;
      return saved || 'off';
    } catch (e) {
      return 'off';
    }
  });`;

// Replace enabled initialization
const oldEnabled = `  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem('lumixora_cursor_glow') !== 'false';
    } catch (e) {
      return true;
    }
  });`;

const newEnabled = `  const [enabled, setEnabled] = useState(() => {
    try {
      const savedGlow = localStorage.getItem('lumixora_cursor_glow');
      const savedMode = localStorage.getItem('lumixora_cursor_mode');
      // Off by default: only enabled if user specifically chose a companion
      return savedGlow === 'true' && savedMode && savedMode !== 'off';
    } catch (e) {
      return false;
    }
  });`;

// Normalize line breaks for matching
const norm = str => str.replace(/\r\n/g, '\n');
content = norm(content).replace(norm(oldMode), norm(newMode));
content = norm(content).replace(norm(oldEnabled), norm(newEnabled));

fs.writeFileSync('src/components/CursorGlow.jsx', content, 'utf8');
console.log('Successfully updated CursorGlow.jsx default to off!');
