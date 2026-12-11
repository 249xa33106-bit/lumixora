with open('src/pages/LandingPage.jsx', 'r', encoding='utf-8') as f:
    src = f.read()

# 1. Update the chat header to use the official crisp Lumixora emblem logo and clean typography
old_header = '''                {/* Chat Header */}
                <div className="p-4 bg-[#101A35] text-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7553E8] to-[#08BFD0] flex items-center justify-center">
                      <Brain className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold">Lumixora AI Career Mentor</h4>
                      <span className="text-[10px] text-[#00B987] flex items-center gap-1 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00B987] animate-pulse" /> Online & Active
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-gray-400">Interactive Simulation</span>
                </div>'''

new_header = '''                {/* Chat Header */}
                <div className="p-4 bg-[#0A0F1D] text-white flex items-center justify-between border-b border-white/10 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#101A35] border border-cyan-500/30 p-1 flex items-center justify-center shadow-md relative group">
                      <img 
                        src="/lumixora_logo_icon.png" 
                        alt="Lumixora AI" 
                        className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]" 
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#00B987] border-2 border-[#0A0F1D] animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold tracking-normal font-sans flex items-center gap-2">
                        <span>Lumixora AI Career Mentor</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#7553E8]/20 text-[#08BFD0] font-mono font-medium border border-[#7553E8]/30">v2.5</span>
                      </h4>
                      <span className="text-[11px] text-[#00B987] flex items-center gap-1 font-medium font-sans">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00B987]" /> Autonomous Career Twin Agent
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-sans font-medium px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300">
                      Live Simulation
                    </span>
                  </div>
                </div>'''

# 2. Update chat messages formatting to enforce font-sans, normal tracking, clean word breaks
old_messages = '''                {/* Chat Log */}
                <div className="p-5 flex-1 overflow-y-auto space-y-4 bg-[#F8FAFD]">
                  {mentorHistory.map((m, idx) => (
                    <div
                      key={idx}
                      className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                          m.sender === 'user'
                            ? 'bg-[#101A35] text-white rounded-br-none shadow-sm'
                            : 'bg-white text-gray-800 border border-gray-200/80 rounded-bl-none shadow-xs'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}'''

new_messages = '''                {/* Chat Log */}
                <div className="p-5 flex-1 overflow-y-auto space-y-4 bg-[#F8FAFD] font-sans">
                  {mentorHistory.map((m, idx) => (
                    <div
                      key={idx}
                      className={`flex items-end gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {m.sender !== 'user' && (
                        <div className="w-7 h-7 rounded-lg bg-[#0A0F1D] border border-cyan-500/20 p-0.5 shrink-0 flex items-center justify-center shadow-xs">
                          <img src="/lumixora_logo_icon.png" alt="Lumixora" className="w-full h-full object-contain" />
                        </div>
                      )}
                      <div
                        className={`max-w-[85%] p-4 rounded-2xl text-[13px] sm:text-sm font-normal font-sans leading-relaxed tracking-normal break-words ${
                          m.sender === 'user'
                            ? 'bg-[#101A35] text-white rounded-br-none shadow-sm font-medium'
                            : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-xs'
                        }`}
                        style={{ letterSpacing: 'normal', fontFeatureSettings: '"kern" 1' }}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}'''

if old_header in src and old_messages in src:
    src = src.replace(old_header, new_header)
    src = src.replace(old_messages, new_messages)
    with open('src/pages/LandingPage.jsx', 'w', encoding='utf-8') as f:
        f.write(src)
    print('LandingPage.jsx successfully updated with official logo and crisp typography!')
else:
    print('Failed to find exact header or messages target')
    if old_header not in src:
        print('old_header not in src')
    if old_messages not in src:
        print('old_messages not in src')
