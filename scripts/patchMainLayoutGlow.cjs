const fs = require('fs');

let content = fs.readFileSync('src/layouts/MainLayout.jsx', 'utf8');

const oldGlow = `  const [cursorGlowEnabled, setCursorGlowEnabled] = useState(() => {
    try {
      return localStorage.getItem('lumixora_cursor_glow') !== 'false';
    } catch (e) {
      return true;
    }
  });

  const [cursorStyle, setCursorStyle] = useState(() => {
    try {
      return localStorage.getItem('lumixora_cursor_mode') || 'tom_and_jerry';
    } catch (e) {
      return 'tom_and_jerry';
    }
  });`;

const newGlow = `  const [cursorGlowEnabled, setCursorGlowEnabled] = useState(() => {
    try {
      const savedGlow = localStorage.getItem('lumixora_cursor_glow');
      const savedMode = localStorage.getItem('lumixora_cursor_mode');
      return savedGlow === 'true' && savedMode && savedMode !== 'off';
    } catch (e) {
      return false;
    }
  });

  const [cursorStyle, setCursorStyle] = useState(() => {
    try {
      return localStorage.getItem('lumixora_cursor_mode') || 'off';
    } catch (e) {
      return 'off';
    }
  });`;

const norm = str => str.replace(/\r\n/g, '\n');
content = norm(content).replace(norm(oldGlow), norm(newGlow));

fs.writeFileSync('src/layouts/MainLayout.jsx', content, 'utf8');
console.log('Successfully updated MainLayout.jsx cursor defaults to off!');
