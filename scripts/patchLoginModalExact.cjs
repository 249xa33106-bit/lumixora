const fs = require('fs');
const path = require('path');

const modalPath = path.join(__dirname, '..', 'src', 'components', 'GprecPlacementLoginModal.jsx');
let content = fs.readFileSync(modalPath, 'utf8');

// Target snippet to remove
const targetBanner = `              {/* Dedicated TPO Link Banner */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                <div className="flex items-center gap-1.5 text-[#0B132B] font-semibold">
                  <Building2 className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Dedicated TPO & Faculty Node:</span>
                </div>
                <a
                  href="https://tpo.lumixora.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-bold text-[#0B132B] hover:text-[#9A7328] hover:underline flex items-center gap-1"
                >
                  tpo.lumixora.in
                  <ExternalLink className="w-3 h-3 text-[#C5A059]" />
                </a>
              </div>`;

// Normalize newlines for replacement
const normalize = s => s.replace(/\r\n/g, '\n');

if (normalize(content).includes(normalize(targetBanner))) {
  // Replace the banner with empty string
  const normContent = normalize(content).replace(normalize(targetBanner), '');
  // Replace placeholder
  const finalContent = normContent.replace(
    'placeholder="Enter official email (e.g. srikanth.csm@gprec.ac.in)"',
    'placeholder="Enter official email"'
  );
  fs.writeFileSync(modalPath, finalContent, 'utf8');
  console.log('Successfully patched GprecPlacementLoginModal.jsx');
} else {
  console.error('Target banner not found in GprecPlacementLoginModal.jsx');
}
