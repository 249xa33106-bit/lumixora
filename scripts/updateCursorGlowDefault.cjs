const fs = require('fs');
let code = fs.readFileSync('src/components/CursorGlow.jsx', 'utf8');

const target1 = `  const [styleMode, setStyleMode] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_cursor_mode');
      if (saved && CURSOR_STYLES.some(s => s.id === saved)) return saved;
      return 'tom_and_jerry';
    } catch (e) {
      return 'tom_and_jerry';
    }
  });`;

const repl1 = `  const [styleMode, setStyleMode] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_cursor_mode');
      if (saved && CURSOR_STYLES.some(s => s.id === saved)) return saved;
      return saved || 'off';
    } catch (e) {
      return 'off';
    }
  });`;

const target2 = `  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem('lumixora_cursor_glow') !== 'false';
    } catch (e) {
      return true;
    }
  });`;

const repl2 = `  const [enabled, setEnabled] = useState(() => {
    try {
      const savedGlow = localStorage.getItem('lumixora_cursor_glow');
      const savedMode = localStorage.getItem('lumixora_cursor_mode');
      if (savedGlow === 'true' && savedMode && savedMode !== 'off') return true;
      return false;
    } catch (e) {
      return false;
    }
  });`;

code = code.replace(target1.replace(/\r\n/g, '\n'), repl1);
code = code.replace(target2.replace(/\r\n/g, '\n'), repl2);

fs.writeFileSync('src/components/CursorGlow.jsx', code, 'utf8');
console.log('CursorGlow.jsx updated!');
