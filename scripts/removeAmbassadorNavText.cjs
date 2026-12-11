const fs = require('fs');

let src = fs.readFileSync('src/pages/LandingPage.jsx', 'utf8');

const target = `<a href="#campus-ambassador" className="hover:text-amber-600 transition-colors">Ambassador</a>`;

if (src.includes(target)) {
  src = src.replace(target, '');
  fs.writeFileSync('src/pages/LandingPage.jsx', src, 'utf8');
  console.log('Successfully removed plain Ambassador link from navbar!');
} else {
  console.log('Target not found in LandingPage.jsx');
}
