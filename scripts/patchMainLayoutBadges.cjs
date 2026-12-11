const fs = require('fs');

let c = fs.readFileSync('src/layouts/MainLayout.jsx', 'utf8');

// 1. Add ALL_ACHIEVEMENTS and getPlacementTier to imports from gamificationService
if (!c.includes('ALL_ACHIEVEMENTS')) {
  c = c.replace(
    "import { FRAMES } from '../services/gamificationService';",
    "import { FRAMES, ALL_ACHIEVEMENTS, getPlacementTier } from '../services/gamificationService';"
  );
}

// 2. Add badges tab button to Navigation Tabs in profile modal
const oldNavTabs = `              <button
                onClick={() => setProfileModalTab('history')}
                className={\`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer \${
                  profileModalTab === 'history'
                    ? 'bg-brand-purple text-white shadow-md font-black'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                }\`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Solved Codes & History ({myProgressStats.tasksCount + myProgressStats.testsCount})
              </button>`;

const newNavTabs = `              <button
                onClick={() => setProfileModalTab('history')}
                className={\`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer \${
                  profileModalTab === 'history'
                    ? 'bg-brand-purple text-white shadow-md font-black'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                }\`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Solved Codes & History ({myProgressStats.tasksCount + myProgressStats.testsCount})
              </button>
              <button
                onClick={() => setProfileModalTab('badges')}
                className={\`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer \${
                  profileModalTab === 'badges'
                    ? 'bg-amber-400 text-black shadow-md font-black'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                }\`}
              >
                <Award className="w-3.5 h-3.5" />
                Badges & Placement Tier
              </button>`;

// 3. Render Badges & Placement Tier tab content
const badgesTabContent = `
              {profileModalTab === 'badges' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Placement Tier Card */}
                  {(() => {
                    const tier = getPlacementTier(myProgressStats.placementScore);
                    return (
                      <div className={\`p-5 rounded-2xl border \${tier.borderColor} \${tier.bgSoft} flex flex-col sm:flex-row sm:items-center justify-between gap-4\`}>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Current Placement Rank</span>
                            <span className={\`px-2 py-0.5 rounded text-[10px] font-black tracking-wider bg-black/40 \${tier.textColor} border border-white/10\`}>
                              {tier.badge}
                            </span>
                          </div>
                          <h3 className={\`text-lg font-black bg-gradient-to-r \${tier.color} bg-clip-text text-transparent\`}>
                            {tier.tier}
                          </h3>
                          <p className="text-xs text-gray-300 leading-relaxed max-w-xl">
                            {tier.desc}
                          </p>
                        </div>
                        <div className="text-right sm:border-l sm:border-white/10 sm:pl-5 shrink-0">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Readiness Score</span>
                          <span className="text-3xl font-black text-white font-mono">{myProgressStats.placementScore}%</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Badges Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center gap-2">
                        <Award className="w-4 h-4 text-amber-400" />
                        <span>Achievement Badges & Skills Earned</span>
                      </h4>
                      <span className="text-[11px] font-bold text-brand-teal">
                        {(gamifyProfile?.badges || ['first_login']).length} / {ALL_ACHIEVEMENTS.length} Unlocked
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                      {ALL_ACHIEVEMENTS.map(badge => {
                        const userBadges = gamifyProfile?.badges || ['first_login'];
                        const isUnlocked = userBadges.includes(badge.id);
                        return (
                          <div
                            key={badge.id}
                            className={\`p-3.5 rounded-2xl border flex items-center gap-3.5 transition-all \${
                              isUnlocked
                                ? 'bg-white/[0.04] border-white/10 text-white'
                                : 'bg-white/[0.01] border-white/5 text-gray-500 opacity-60'
                            }\`}
                          >
                            <div className={\`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 border \${
                              isUnlocked
                                ? 'bg-amber-400/10 border-amber-400/30 shadow-md shadow-amber-500/10'
                                : 'bg-white/5 border-white/5 grayscale'
                            }\`}>
                              {badge.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <h5 className={\`text-xs font-bold truncate \${isUnlocked ? 'text-white' : 'text-gray-400'}\`}>
                                  {badge.name}
                                </h5>
                                <span className={\`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded \${
                                  isUnlocked ? 'bg-amber-400/20 text-amber-300' : 'bg-white/5 text-gray-500'
                                }\`}>
                                  +{badge.xpReward} AP
                                </span>
                              </div>
                              <p className="text-[10px] text-gray-400 leading-snug line-clamp-2 mt-0.5">
                                {badge.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
`;

const normC = c.replace(/\r\n/g, '\n');
const normOldNav = oldNavTabs.replace(/\r\n/g, '\n');
const normNewNav = newNavTabs.replace(/\r\n/g, '\n');

if (normC.includes(normOldNav)) {
  c = normC.replace(normOldNav, normNewNav);
  console.log('Added Badges Tab Button to MainLayout.jsx!');
} else {
  console.log('oldNavTabs not matched');
}

// Insert badgesTabContent right before settings tab check
const settingsMarker = "{profileModalTab === 'settings' && (";
if (c.includes(settingsMarker)) {
  c = c.replace(settingsMarker, badgesTabContent + '\n              ' + settingsMarker);
  console.log('Added Badges Tab Content to MainLayout.jsx!');
} else {
  console.log('settingsMarker not matched');
}

fs.writeFileSync('src/layouts/MainLayout.jsx', c, 'utf8');
console.log('MainLayout.jsx successfully patched with Badge & Placement Tier Showcase!');
