const fs = require('fs');

let content = fs.readFileSync('src/components/CursorGlow.jsx', 'utf8');

// 1. Update initial state in CursorGlow.jsx to require explicit user activation via version flag v2
const oldEnabled = `  const [enabled, setEnabled] = useState(() => {
    try {
      const savedGlow = localStorage.getItem('lumixora_cursor_glow');
      const savedMode = localStorage.getItem('lumixora_cursor_mode');
      // Off by default: only enabled if user specifically chose a companion
      return savedGlow === 'true' && savedMode && savedMode !== 'off';
    } catch (e) {
      return false;
    }
  });`;

const newEnabled = `  const [enabled, setEnabled] = useState(() => {
    try {
      // Clear legacy default keys if present from previous builds
      if (localStorage.getItem('lumixora_cursor_mode') === 'tom_and_jerry' && !localStorage.getItem('lumixora_companion_v2_active')) {
        localStorage.removeItem('lumixora_cursor_mode');
        localStorage.removeItem('lumixora_cursor_glow');
        return false;
      }
      const savedGlow = localStorage.getItem('lumixora_cursor_glow');
      const savedMode = localStorage.getItem('lumixora_cursor_mode');
      const userActive = localStorage.getItem('lumixora_companion_v2_active');
      return userActive === 'true' && savedGlow === 'true' && savedMode && savedMode !== 'off';
    } catch (e) {
      return false;
    }
  });`;

const oldMode = `  const [styleMode, setStyleMode] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_cursor_mode');
      if (saved && CURSOR_STYLES.some(s => s.id === saved)) return saved;
      return saved || 'off';
    } catch (e) {
      return 'off';
    }
  });`;

const newMode = `  const [styleMode, setStyleMode] = useState(() => {
    try {
      if (localStorage.getItem('lumixora_cursor_mode') === 'tom_and_jerry' && !localStorage.getItem('lumixora_companion_v2_active')) {
        return 'off';
      }
      const saved = localStorage.getItem('lumixora_cursor_mode');
      if (saved && CURSOR_STYLES.some(s => s.id === saved)) return saved;
      return saved || 'off';
    } catch (e) {
      return 'off';
    }
  });`;

const norm = str => str.replace(/\r\n/g, '\n');
content = norm(content).replace(norm(oldEnabled), norm(newEnabled));
content = norm(content).replace(norm(oldMode), norm(newMode));

fs.writeFileSync('src/components/CursorGlow.jsx', content, 'utf8');
console.log('CursorGlow.jsx patched to reset legacy browser localStorage keys!');
