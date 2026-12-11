const fs = require('fs');

let c = fs.readFileSync('src/pages/ProjectVerse.jsx', 'utf8');

const oldEvidence = `  // Handle Evidence Form Update
  const handleEvidenceChange = (field, value) => {
    setEvidenceData(prev => ({
      ...prev,
      [selectedProjectId]: {
        ...(prev[selectedProjectId] || {}),
        [field]: value
      }
    }));
  };`;

const newEvidence = `  // Handle Evidence Form Update with Proof Verification XP
  const handleEvidenceChange = (field, value) => {
    setEvidenceData(prev => {
      const projEvidence = {
        ...(prev[selectedProjectId] || {}),
        [field]: value
      };

      // Check if both GitHub & Demo were just provided
      if (projEvidence.githubUrl && projEvidence.liveDemoUrl && (!prev[selectedProjectId]?.githubUrl || !prev[selectedProjectId]?.liveDemoUrl)) {
        if (awardXP) {
          awardXP('PROJECT_VERIFIED_PROOF', 200);
          addToast({ message: 'Production Proof-of-Work verified! +200 AP Aura Resonance 🚀', type: 'success' });
        }
        if (unlockBadge) {
          unlockBadge('verified_ship');
        }
      }

      return {
        ...prev,
        [selectedProjectId]: projEvidence
      };
    });
  };`;

const normC = c.replace(/\r\n/g, '\n');
const normOld = oldEvidence.replace(/\r\n/g, '\n');
const normNew = newEvidence.replace(/\r\n/g, '\n');

if (normC.includes(normOld)) {
  const updated = normC.replace(normOld, normNew);
  fs.writeFileSync('src/pages/ProjectVerse.jsx', updated, 'utf8');
  console.log('Successfully upgraded handleEvidenceChange in ProjectVerse.jsx!');
} else {
  console.log('oldEvidence not found in ProjectVerse.jsx');
}
