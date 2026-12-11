with open('src/pages/LandingPage.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add callAICompletion import if needed
if 'callAICompletion' not in content:
    content = "import { callAICompletion } from '../services/aiService';\n" + content

# Replace handleMentorSend with real AI completion with instant local fallback
old_func = """  const handleMentorSend = (e) => {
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

new_func = """  const handleMentorSend = async (e) => {
    e?.preventDefault();
    if (!mentorInput.trim()) return;
    const userMsg = mentorInput.trim();
    setMentorInput('');
    setMentorHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setIsMentorTyping(true);

    const q = userMsg.toLowerCase().trim();

    // 1. Instant smart intent detector for zero latency on common prompts
    const isIdentity = q.includes('who are you') || q.includes('who r u') || q === 'who r u' || q === 'who are u' || q.includes('what are you') || q.includes('your name');
    const isGreeting = ['hi', 'hlo', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'sup', 'yo', 'namaste'].some(g => q === g || q.startsWith(g + ' ') || q.startsWith(g + '!'));

    if (isIdentity) {
      setTimeout(() => {
        setIsMentorTyping(false);
        const reply = "I am your **Lumixora AI Career Mentor** (Autonomous Career Twin Agent v2.5)! 🧠\\n\\nI continuously analyze your student skill vector, assess your job readiness for roles like **" + careerPath + "**, provide instant DSA feedback, run mock technical interviews, and guide your path toward high-tier placements.";
        setMentorHistory(prev => [...prev, { sender: 'mentor', text: reply }]);
      }, 350);
      return;
    }

    if (isGreeting) {
      setTimeout(() => {
        setIsMentorTyping(false);
        const reply = "Hello! 👋 Great to connect with you. I am actively monitoring your Career Twin metrics (" + careerPath + " — 78% readiness).\\n\\nWhat would you like to work on right now? We can test your DSA algorithms in Code Arena, review your resume benchmarks, or simulate a live technical interview!";
        setMentorHistory(prev => [...prev, { sender: 'mentor', text: reply }]);
      }, 350);
      return;
    }

    // 2. Dynamic AI LLM completion with prompt grounding
    try {
      const systemPrompt = `You are Lumixora AI Career Mentor, an intelligent career copilot for university engineering students. The user is currently training for the role of '${careerPath}' (Career Twin readiness is 78%). Answer concisely, professionally, with actionable engineering advice, code tips, or encouragement. Keep response under 3-4 sentences.`;
      const aiReply = await callAICompletion({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMsg }
        ],
        temperature: 0.6,
        maxTokens: 200
      });

      setIsMentorTyping(false);
      const finalReply = aiReply || `Great question! For ${careerPath}, prioritize mastering core Data Structures & Algorithms, building full-stack projects on GitHub, and tracking your weekly progress in Lumixora's Build Studio.`;
      setMentorHistory(prev => [...prev, { sender: 'mentor', text: finalReply }]);
    } catch (err) {
      setIsMentorTyping(false);
      let fallbackReply = `Great question! For ${careerPath}, prioritize practicing coding challenges in Code Arena and completing your milestones in the Build Studio.`;
      if (q.includes('interview')) {
        fallbackReply = "Let's run a rapid technical screening! 🎯 Question: Can you explain how database indexing works under the hood and why B-Trees are preferred over Hash Indexes for range queries?";
      } else if (q.includes('project')) {
        fallbackReply = "Your engineering portfolio is key! 🚀 Connecting your verified GitHub repositories to Build Studio unlocks the 'Verified Ship' badge and boosts your placement score.";
      }
      setMentorHistory(prev => [...prev, { sender: 'mentor', text: fallbackReply }]);
    }
  };"""

assert old_func in content, "old_func not found"
content = content.replace(old_func, new_func, 1)

with open('src/pages/LandingPage.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESSFULLY_UPDATED_LANDING_PAGE_AI")
