# Helper script to update PlatformNavigatorChatbot.jsx cleanly with UTF-8
with open('src/components/PlatformNavigatorChatbot.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

target = """  // Smart local intent solver with instant zero-millisecond responses
  const generateInstantReply = (query, matched) => {
    const q = query.toLowerCase();
    const primary = matched[0];

    if (q.includes('note') || q.includes('material') || q.includes('book') || q.includes('pdf') || q.includes('ppt') || q.includes('syllabus')) {
      return `I found your study material! 📚 Head directly over to **${primary?.name || 'Learning & Video Hub'}** where all semester notes, verified unit question banks, and lecture PPTs are organized for your branch.`;
    }
    if (q.includes('code') || q.includes('dsa') || q.includes('java') || q.includes('python') || q.includes('practice') || q.includes('arena') || q.includes('problem 36') || q.includes('story')) {
      return `Time to build your coding muscle! 💻 Jump straight into **${primary?.name || 'Code Arena'}** for story-based programming quests, Monaco in-browser compiler, and 30-Day Java/Python tracks.`;
    }
    if (q.includes('placement') || q.includes('job') || q.includes('company') || q.includes('tcs') || q.includes('infosys') || q.includes('amazon') || q.includes('hiring')) {
      return `Let's accelerate your placement prep! 🎯 Check out **${primary?.name || 'AI Placement Commander™'}** to track target company readiness, syllabus rounds, and technical hiring trends.`;
    }
    if (q.includes('interview') || q.includes('mock') || q.includes('voice') || q.includes('hr') || q.includes('speech')) {
      return `Practice speaking with confidence! 🎤 Enter the **AI Mock Interview Room** for interactive two-way voice simulations with instant AI feedback on technical and behavioral answers.`;
    }
    if (q.includes('mark') || q.includes('sgpa') || q.includes('cgpa') || q.includes('grade') || q.includes('semester')) {
      return `Track your academic excellence! 📊 Open **My Academics** to calculate your SGPA, cumulative CGPA, and review credit breakdown.`;
    }
    if (q.includes('resume') || q.includes('cv') || q.includes('pdf')) {
      return `Build a job-winning resume! 📄 Use the **AI Resume Builder** to generate an ATS-friendly, single-click downloadable PDF.`;
    }
    if (q.includes('doubt') || q.includes('help') || q.includes('question') || q.includes('solve')) {
      return `Stuck on a concept or equation? 💡 The **AI Doubt Solver** is online 24/7 with LaTeX step-by-step mathematical explanations.`;
    }
    if (q.includes('attendance') || q.includes('bunk') || q.includes('class')) {
      return `Stay above the safety line! 🎓 Use the **Attendance Tracker** to calculate your 75% threshold and bunkable class allowance.`;
    }
    if (q.includes('hackathon') || q.includes('project') || q.includes('internship') || q.includes('bounty')) {
      return `Ready to compete and earn? 🏆 Browse national hackathons and verified paid student internships in **Hackathons & Internships**.`;
    }

    if (primary) {
      return `Here is the best portal for your request: **${primary.name}** — ${primary.description}`;
    }

    return `Here are the top portals to help you explore Lumixora:`;
  };

  const handleSend = async (textToSend) => {
    const userQuery = (textToSend || input).trim();
    if (!userQuery) return;

    const userMsg = { id: Date.now(), sender: 'user', text: userQuery };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // 1. Match high-relevance portals locally
    const matched = matchPortals(userQuery);
    const resolvedPortals = matched.length > 0 ? matched : [
      PORTAL_CATALOG.find(p => p.id === 'learning-hub') || PORTAL_CATALOG[0],
      PORTAL_CATALOG.find(p => p.id === 'coding-practice') || PORTAL_CATALOG[1]
    ];

    // 2. Generate INSTANT response immediately (Zero Lag - 0ms)
    const instantReply = generateInstantReply(userQuery, resolvedPortals);"""

replacement = """  // Smart local intent solver with instant zero-millisecond responses
  const generateInstantReply = (query, matched) => {
    const q = query.toLowerCase().trim();
    const primary = matched[0];

    // Check for conversational greetings / pleasantries
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'sup', 'yo', 'greetings', 'namaste'];
    if (greetings.some(g => q === g || q.startsWith(g + ' ') || q.startsWith(g + '!') || q.startsWith(g + '.'))) {
      return `Hello there! 👋 How can I help you navigate Lumixora today? You can ask me things like:\\n\\n• *"Where can I find notes for Unit 2?"*\\n• *"Take me to coding practice"* \\n• *"Help me prepare for TCS / Infosys placements"*\\n• *"How do I track my attendance?"*`;
    }

    if (q === 'thanks' || q === 'thank you' || q === 'ty' || q.includes('thank you') || q.includes('thanks')) {
      return `You're very welcome! 😊 Always here to help you get where you need on Lumixora. Let me know what you'd like to do next!`;
    }

    if (q.includes('who are you') || q.includes('what are you') || q.includes('what can you do')) {
      return `I am your **Lumixora Platform Navigator**! 🧭 I can instantly guide you to any portal across Lumixora: Learning Hub, Code Arena, AI Placement Commander, Mock Interviews, SGPA Calculators, and more. What are you looking for?`;
    }

    if (q.includes('note') || q.includes('material') || q.includes('book') || q.includes('pdf') || q.includes('ppt') || q.includes('syllabus')) {
      return `I found your study material! 📚 Head directly over to **${primary?.name || 'Learning & Video Hub'}** where all semester notes, verified unit question banks, and lecture PPTs are organized for your branch.`;
    }
    if (q.includes('code') || q.includes('dsa') || q.includes('java') || q.includes('python') || q.includes('practice') || q.includes('arena') || q.includes('problem 36') || q.includes('story')) {
      return `Time to build your coding muscle! 💻 Jump straight into **${primary?.name || 'Code Arena'}** for story-based programming quests, Monaco in-browser compiler, and 30-Day Java/Python tracks.`;
    }
    if (q.includes('placement') || q.includes('job') || q.includes('company') || q.includes('tcs') || q.includes('infosys') || q.includes('amazon') || q.includes('hiring')) {
      return `Let's accelerate your placement prep! 🎯 Check out **${primary?.name || 'AI Placement Commander™'}** to track target company readiness, syllabus rounds, and technical hiring trends.`;
    }
    if (q.includes('interview') || q.includes('mock') || q.includes('voice') || q.includes('hr') || q.includes('speech')) {
      return `Practice speaking with confidence! 🎤 Enter the **AI Mock Interview Room** for interactive two-way voice simulations with instant AI feedback on technical and behavioral answers.`;
    }
    if (q.includes('mark') || q.includes('sgpa') || q.includes('cgpa') || q.includes('grade') || q.includes('semester')) {
      return `Track your academic excellence! 📊 Open **My Academics** to calculate your SGPA, cumulative CGPA, and review credit breakdown.`;
    }
    if (q.includes('resume') || q.includes('cv') || q.includes('pdf')) {
      return `Build a job-winning resume! 📄 Use the **AI Resume Builder** to generate an ATS-friendly, single-click downloadable PDF.`;
    }
    if (q.includes('doubt') || q.includes('question') || q.includes('solve')) {
      return `Stuck on a concept or equation? 💡 The **AI Doubt Solver** is online 24/7 with LaTeX step-by-step mathematical explanations.`;
    }
    if (q.includes('attendance') || q.includes('bunk') || q.includes('class')) {
      return `Stay above the safety line! 🎓 Use the **Attendance Tracker** to calculate your 75% threshold and bunkable class allowance.`;
    }
    if (q.includes('hackathon') || q.includes('project') || q.includes('internship') || q.includes('bounty')) {
      return `Ready to compete and earn? 🏆 Browse national hackathons and verified paid student internships in **Hackathons & Internships**.`;
    }

    if (matched.length > 0 && primary) {
      return `Here is the best portal for your request: **${primary.name}** — ${primary.description}`;
    }

    return `I couldn't find a direct portal match for "${query}". Try asking about notes, coding practice, mock interview, placement commander, or attendance!`;
  };

  const handleSend = async (textToSend) => {
    const userQuery = (textToSend || input).trim();
    if (!userQuery) return;

    const userMsg = { id: Date.now(), sender: 'user', text: userQuery };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Check if greeting or casual query
    const qLower = userQuery.toLowerCase().trim();
    const isGreeting = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'sup', 'yo', 'thanks', 'thank you'].some(g => qLower === g || qLower.startsWith(g + ' ') || qLower.startsWith(g + '!'));

    // 1. Match high-relevance portals locally
    const matched = isGreeting ? [] : matchPortals(userQuery);
    const resolvedPortals = matched.length > 0 ? matched : [];

    // 2. Generate INSTANT response immediately (Zero Lag - 0ms)
    const instantReply = generateInstantReply(userQuery, matched);"""

if target in content:
    content = content.replace(target, replacement)
    with open('src/components/PlatformNavigatorChatbot.jsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("SUCCESS")
else:
    print("TARGET NOT FOUND")
