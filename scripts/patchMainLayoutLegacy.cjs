const fs = require('fs');

let content = fs.readFileSync('src/layouts/MainLayout.jsx', 'utf8');

const oldMainLayoutGlow = `  const [cursorGlowEnabled, setCursorGlowEnabled] = useState(() => {
    try {
      const savedGlow = localStorage.getItem('lumixora_cursor_glow');
      const savedMode = localStorage.getItem('lumixora_cursor_mode');
      return savedGlow === 'true' && savedMode && savedMode !== 'off';
    } catch (e) {
      return false;
    }
  });`;

const newMainLayoutGlow = `  const [cursorGlowEnabled, setCursorGlowEnabled] = useState(() => {
    try {
      const userActive = localStorage.getItem('lumixora_companion_v2_active');
      const savedGlow = localStorage.getItem('lumixora_cursor_glow');
      const savedMode = localStorage.getItem('lumixora_cursor_mode');
      return userActive === 'true' && savedGlow === 'true' && savedMode && savedMode !== 'off';
    } catch (e) {
      return false;
    }
  });`;

const oldSelect = `    } else {
      setCursorGlowEnabled(true);
      setCursorStyle(styleId);
      try {
        localStorage.setItem('lumixora_cursor_glow', 'true');
        localStorage.setItem('lumixora_cursor_mode', styleId);
      } catch(e){}
      window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: true, mode: styleId } }));`;

const newSelect = `    } else {
      setCursorGlowEnabled(true);
      setCursorStyle(styleId);
      try {
        localStorage.setItem('lumixora_companion_v2_active', 'true');
        localStorage.setItem('lumixora_cursor_glow', 'true');
        localStorage.setItem('lumixora_cursor_mode', styleId);
      } catch(e){}
      window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: true, mode: styleId } }));`;

const norm = str => str.replace(/\r\n/g, '\n');
content = norm(content).replace(norm(oldMainLayoutGlow), norm(newMainLayoutGlow));
content = norm(content).replace(norm(oldSelect), norm(newSelect));

fs.writeFileSync('src/layouts/MainLayout.jsx', content, 'utf8');
console.log('MainLayout.jsx updated with v2 flag!');
