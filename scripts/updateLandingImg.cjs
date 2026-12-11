const fs = require('fs');
let c = fs.readFileSync('src/pages/LandingPage.jsx', 'utf8');
c = c.replace('/infographic.jpg', '/infographic.png');
fs.writeFileSync('src/pages/LandingPage.jsx', c, 'utf8');
console.log('Successfully switched LandingPage to /infographic.png');
