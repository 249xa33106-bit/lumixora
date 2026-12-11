const fs = require('fs');

let content = fs.readFileSync('src/App.jsx', 'utf8');

const oldModal = `                  if (styleId === 'off') {
                    localStorage.setItem('lumixora_cursor_glow', 'false');
                    localStorage.setItem('lumixora_cursor_mode', 'off');
                    window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: false, mode: 'off' } }));
                  } else {
                    localStorage.setItem('lumixora_cursor_glow', 'true');
                    localStorage.setItem('lumixora_cursor_mode', styleId);
                    window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: true, mode: styleId } }));
                  }`;

const newModal = `                  if (styleId === 'off') {
                    localStorage.removeItem('lumixora_companion_v2_active');
                    localStorage.setItem('lumixora_cursor_glow', 'false');
                    localStorage.setItem('lumixora_cursor_mode', 'off');
                    window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: false, mode: 'off' } }));
                  } else {
                    localStorage.setItem('lumixora_companion_v2_active', 'true');
                    localStorage.setItem('lumixora_cursor_glow', 'true');
                    localStorage.setItem('lumixora_cursor_mode', styleId);
                    window.dispatchEvent(new CustomEvent('lumixora_cursor_glow_toggle', { detail: { enabled: true, mode: styleId } }));
                  }`;

const norm = str => str.replace(/\r\n/g, '\n');
content = norm(content).replace(norm(oldModal), norm(newModal));

fs.writeFileSync('src/App.jsx', content, 'utf8');
console.log('App.jsx modal onSelect updated!');
