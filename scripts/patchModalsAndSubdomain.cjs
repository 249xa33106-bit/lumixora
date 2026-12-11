const fs = require('fs');
const path = require('path');

// 1. Patch src/components/GprecPlacementLoginModal.jsx
const modalPath = path.join(__dirname, '..', 'src', 'components', 'GprecPlacementLoginModal.jsx');
let modalContent = fs.readFileSync(modalPath, 'utf8');

// Remove Dedicated TPO Link Banner in GprecPlacementLoginModal
modalContent = modalContent.replace(
  /\{\/\* Dedicated TPO Link Banner \*\/\}[\s\S]*?<\/div>\s*<\/div>/,
  ''
);

// Replace placeholder
modalContent = modalContent.replace(
  'placeholder="Enter official email (e.g. srikanth.csm@gprec.ac.in)"',
  'placeholder="Enter official email"'
);

fs.writeFileSync(modalPath, modalContent, 'utf8');
console.log('Patched GprecPlacementLoginModal.jsx');

// 2. Patch src/components/GprecPlacementLanding.jsx
const landingPath = path.join(__dirname, '..', 'src', 'components', 'GprecPlacementLanding.jsx');
let landingContent = fs.readFileSync(landingPath, 'utf8');

// Remove TPO & Faculty Portal button from landing header
landingContent = landingContent.replace(
  /<a\s+href="https:\/\/tpo\.lumixora\.in"[\s\S]*?<\/a>/,
  ''
);

// Remove TPO Suite link from landing footer
landingContent = landingContent.replace(
  / • TPO Suite: <a href="https:\/\/tpo\.lumixora\.in" className="font-mono text-\[#9A7328\] hover:underline font-semibold">tpo\.lumixora\.in<\/a>/,
  ''
);

fs.writeFileSync(landingPath, landingContent, 'utf8');
console.log('Patched GprecPlacementLanding.jsx');

// 3. Patch src/pages/TpoPortalLanding.jsx
const tpoLandingPath = path.join(__dirname, '..', 'src', 'pages', 'TpoPortalLanding.jsx');
let tpoContent = fs.readFileSync(tpoLandingPath, 'utf8');

// Remove Dedicated Institutional Gateway pill
tpoContent = tpoContent.replace(
  /\{\/\* Domain & Accreditation Tag \*\/\}[\s\S]*?<\/div>/,
  ''
);

// Clean up header text
tpoContent = tpoContent.replace(
  /\(<span className="font-mono font-semibold text-\[#0B132B\]">tpo\.lumixora\.in<\/span>\)/,
  ''
);

fs.writeFileSync(tpoLandingPath, tpoContent, 'utf8');
console.log('Patched TpoPortalLanding.jsx');
