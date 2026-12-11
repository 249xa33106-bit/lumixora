with open('src/pages/LandingPage.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update Career Mentor AI response generation to handle conversational greetings & real intent
old_handle_send = """  const handleMentorSend = (e) => {
    e?.preventDefault();
    if (!mentorInput.trim()) return;
    const userMsg = mentorInput;
    setMentorInput('');
    setMentorHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setIsMentorTyping(true);

    setTimeout(() => {
      setIsMentorTyping(false);
      let reply = "Great initiative! To strengthen this area in your Career Twin, I recommend solving 2 Medium LeetCode-style challenges in Code Arena and connecting your GitHub repository to Build Studio for automated proof verification.";
      if (userMsg.toLowerCase().includes('interview')) {
        reply = "Let's run a rapid technical screening. Question: Can you explain the difference between optimistic and pessimistic locking in distributed systems?";
      } else if (userMsg.toLowerCase().includes('project')) {
        reply = "I see your project 'Cloud AI SaaS'. Checking off milestones in Build Studio will unlock the 'Verified Ship' badge and add +200 AP directly to your Placement Benchmark.";
      }
      setMentorHistory(prev => [...prev, { sender: 'mentor', text: reply }]);
    }, 1200);
  };"""

new_handle_send = """  const handleMentorSend = (e) => {
    e?.preventDefault();
    if (!mentorInput.trim()) return;
    const userMsg = mentorInput.trim();
    setMentorInput('');
    setMentorHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setIsMentorTyping(true);

    setTimeout(() => {
      setIsMentorTyping(false);
      const q = userMsg.toLowerCase().trim();
      let reply = "";

      const greetings = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'sup', 'yo'];
      if (greetings.some(g => q === g || q.startsWith(g + ' ') || q.startsWith(g + '!'))) {
        reply = `Hello! 👋 Great to connect with you. I am actively monitoring your Career Twin metrics (${careerPath} — 78% readiness). What would you like to work on right now? We can test your DSA algorithms in Code Arena, review your resume benchmarks, or simulate a live technical interview!`;
      } else if (q.includes('interview') || q.includes('mock') || q.includes('hr')) {
        reply = "Let's run a rapid technical screening! 🎯 Question: *Can you explain the difference between optimistic and pessimistic locking in distributed systems, and when you would choose one over the other?*";
      } else if (q.includes('project') || q.includes('build') || q.includes('github')) {
        reply = "Your engineering portfolio is key! 🚀 Checking off milestones in Build Studio and connecting your verified GitHub repositories will unlock the 'Verified Ship' badge and boost your Placement Benchmark score.";
      } else if (q.includes('code') || q.includes('dsa') || q.includes('leetcode') || q.includes('algo')) {
        reply = "Let's level up your problem solving! 💻 Head into Code Arena where you can practice story-based quests (Problem #36), track your 30-Day Java streak, or solve Top 50 placement interview algorithms with our in-browser Monaco compiler.";
      } else if (q.includes('placement') || q.includes('company') || q.includes('tcs') || q.includes('infosys') || q.includes('package')) {
        reply = "I've benchmarked your skill vector against Tier-1 & MNC hiring criteria. 📊 To unlock 100% eligibility for high-tier packages, focus on system design fundamentals and complete 3 verified projects in the Build Studio.";
      } else {
        reply = `To accelerate your progress toward ${careerPath}, I recommend completing 2 practice coding challenges in Code Arena and logging your latest project milestones for automated proof verification!`;
      }

      setMentorHistory(prev => [...prev, { sender: 'mentor', text: reply }]);
    }, 600);
  };"""

assert old_handle_send in content, "old_handle_send not found"
content = content.replace(old_handle_send, new_handle_send, 1)

# 2. Upgrade the Mentor header icon from the old img tag to Realistic3DLogo
old_mentor_icon = """                    <div className="w-10 h-10 rounded-xl bg-[#101A35] border border-cyan-500/30 p-1 flex items-center justify-center shadow-md relative group">
                      <img 
                        src="/lumixora_logo_icon.png" 
                        alt="Lumixora AI" 
                        className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]" 
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#00B987] border-2 border-[#0A0F1D] animate-pulse" />
                    </div>"""

new_mentor_icon = """                    <div className="relative">
                      <Realistic3DLogo size="sm" />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#00B987] border-2 border-[#0A0F1D] animate-pulse z-20" />
                    </div>"""

assert old_mentor_icon in content, "old_mentor_icon not found"
content = content.replace(old_mentor_icon, new_mentor_icon, 1)

# 3. Upgrade message avatar icon inside the chat bubbles
old_bubble_icon = """                      {m.sender !== 'user' && (
                        <div className="w-7 h-7 rounded-lg bg-[#0A0F1D] border border-cyan-500/20 p-0.5 shrink-0 flex items-center justify-center shadow-xs">
                          <img src="/lumixora_logo_icon.png" alt="Lumixora" className="w-full h-full object-contain" />
                        </div>
                      )}"""

new_bubble_icon = """                      {m.sender !== 'user' && (
                        <Realistic3DLogo size="xs" interactive={false} showGlow={false} />
                      )}"""

assert old_bubble_icon in content, "old_bubble_icon not found"
content = content.replace(old_bubble_icon, new_bubble_icon, 1)

with open('src/pages/LandingPage.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESSFULLY_UPDATED_CAREER_MENTOR")
