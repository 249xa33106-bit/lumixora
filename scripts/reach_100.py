# scripts/reach_100.py
import json
import re

FINAL_HACKATHONS = [
  {
    "id": "hack-dartmouth",
    "title": "HackDartmouth X",
    "organizer": "Dartmouth College",
    "platform": "MLH",
    "banner": "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80",
    "mode": "Hybrid",
    "category": "Open Innovation",
    "tags": ["Dartmouth", "Ivy League", "Design & Tech", "HealthTech", "Global"],
    "deadline": "2027-02-18",
    "startDate": "2027-03-05",
    "prizePool": "$50,000+ USD",
    "firstPrize": "$10,000 + Tech Hardware",
    "teamSize": "1 - 4 Members",
    "eligibility": "All college students worldwide",
    "location": "Hanover, New Hampshire / Hybrid",
    "applyUrl": "https://hackdartmouth.org",
    "status": "Upcoming",
    "featured": False,
    "description": "Collaborate at Dartmouth's premier collegiate hackathon exploring intersectional design, sustainable computing, and medical technology."
  },
  {
    "id": "hack-brown",
    "title": "Hack@Brown 2027",
    "organizer": "Brown University",
    "platform": "MLH",
    "banner": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80",
    "mode": "Hybrid",
    "category": "Open Innovation",
    "tags": ["Brown University", "Inclusive Tech", "Design", "Interdisciplinary"],
    "deadline": "2027-01-28",
    "startDate": "2027-02-15",
    "prizePool": "$45,000+ USD",
    "firstPrize": "$8,000 + Swag & Mentorship",
    "teamSize": "1 - 4 Members",
    "eligibility": "University students globally",
    "location": "Providence, Rhode Island / Hybrid",
    "applyUrl": "https://hackatbrown.org",
    "status": "Open",
    "featured": False,
    "description": "An interdisciplinary hackathon focusing on empathy in technology, human-computer interaction, and ethical computing."
  },
  {
    "id": "hack-duke",
    "title": "HackDuke: Code for Good",
    "organizer": "Duke University",
    "platform": "MLH",
    "banner": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
    "mode": "Offline",
    "category": "Open Innovation",
    "tags": ["Duke", "Social Good", "Education", "Healthcare", "Nonprofit"],
    "deadline": "2027-02-22",
    "startDate": "2027-03-12",
    "prizePool": "$60,000+ USD",
    "firstPrize": "$12,000 + Duke Innovation Grants",
    "teamSize": "2 - 4 Members",
    "eligibility": "Undergraduate and graduate students globally",
    "location": "Durham, North Carolina",
    "applyUrl": "https://hackduke.org",
    "status": "Upcoming",
    "featured": False,
    "description": "The nation's premier tech for social good hackathon tackling inequality, energy, education, and health disparities."
  },
  {
    "id": "hack-columbia",
    "title": "DevFest Columbia University",
    "organizer": "Columbia University ADI",
    "platform": "MLH",
    "banner": "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80",
    "mode": "Hybrid",
    "category": "AI / ML",
    "tags": ["Columbia", "NYC Tech", "Ivy League", "Wall Street", "AI"],
    "deadline": "2027-01-26",
    "startDate": "2027-02-08",
    "prizePool": "$75,000+ USD",
    "firstPrize": "$15,000 + NYC Startup Fellowships",
    "teamSize": "1 - 4 Members",
    "eligibility": "Enrolled college students",
    "location": "New York City, New York / Hybrid",
    "applyUrl": "https://devfest.columbia.edu",
    "status": "Open",
    "featured": False,
    "description": "One-week long technical festival and hackathon hosted by Columbia University in the heart of Manhattan."
  },
  {
    "id": "hack-rice",
    "title": "HackRice 14",
    "organizer": "Rice University CS Club",
    "platform": "MLH",
    "banner": "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
    "mode": "Hybrid",
    "category": "Open Innovation",
    "tags": ["Rice", "Texas", "EnergyTech", "Space City", "MLH"],
    "deadline": "2027-02-16",
    "startDate": "2027-03-02",
    "prizePool": "$55,000+ USD",
    "firstPrize": "$10,000 + Rice Alliance Mentorship",
    "teamSize": "1 - 4 Members",
    "eligibility": "Students globally",
    "location": "Houston, Texas / Hybrid",
    "applyUrl": "https://hack.rice.edu",
    "status": "Upcoming",
    "featured": False,
    "description": "Houston's premier collegiate hackathon focusing on energy transition, biomedical hardware, and space exploration software."
  },
  {
    "id": "hack-gt-georgia-tech",
    "title": "HackGT 12: Catalyst",
    "organizer": "Georgia Institute of Technology",
    "platform": "MLH",
    "banner": "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    "mode": "Offline",
    "category": "AI / ML",
    "tags": ["Georgia Tech", "HackGT", "Atlanta Tech", "Hardware & AI", "MLH Flagship"],
    "deadline": "2027-02-28",
    "startDate": "2027-03-24",
    "prizePool": "$90,000+ USD",
    "firstPrize": "$20,000 + Hardware Kits & Mentorship",
    "teamSize": "2 - 4 Members",
    "eligibility": "Undergraduate and graduate students globally",
    "location": "Klaus Advanced Computing Building, Atlanta, GA",
    "applyUrl": "https://hack.gt",
    "status": "Upcoming",
    "featured": True,
    "description": "One of the largest student hackathons in the American Southeast uniting 1,500+ makers to engineer next-generation breakthroughs."
  },
  {
    "id": "tamuhack-texas",
    "title": "TAMUhack 2027",
    "organizer": "Texas A&M University",
    "platform": "MLH",
    "banner": "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=800&q=80",
    "mode": "Offline",
    "category": "Open Innovation",
    "tags": ["Texas A&M", "TAMUhack", "Aggie Tech", "MLH", "Hardware Lab"],
    "deadline": "2027-01-20",
    "startDate": "2027-02-01",
    "prizePool": "$65,000+ USD",
    "firstPrize": "$12,000 + Big Tech Sponsor Prizes",
    "teamSize": "2 - 4 Members",
    "eligibility": "University students globally",
    "location": "College Station, Texas",
    "applyUrl": "https://tamuhack.org",
    "status": "Open",
    "featured": False,
    "description": "Texas A&M's flagship 24-hour hackathon bringing together students from across the world to build, learn, and collaborate."
  },
  {
    "id": "hack-austin-ut",
    "title": "HackTX 2027 (UT Austin)",
    "organizer": "University of Texas at Austin",
    "platform": "MLH",
    "banner": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80",
    "mode": "Hybrid",
    "category": "Open Innovation",
    "tags": ["UT Austin", "HackTX", "Silicon Hills", "Austin Tech", "Startups"],
    "deadline": "2027-02-10",
    "startDate": "2027-02-24",
    "prizePool": "$70,000+ USD",
    "firstPrize": "$15,000 + Austin VC Seed Fast-Track",
    "teamSize": "2 - 4 Members",
    "eligibility": "College students globally",
    "location": "Austin, Texas / Hybrid",
    "applyUrl": "https://hacktx.com",
    "status": "Open",
    "featured": False,
    "description": "UT Austin's largest annual hackathon held in Silicon Hills, with sponsors ranging from top AI unicorns to leading semiconductor companies."
  }
]

FINAL_INTERNSHIPS = [
  {
    "id": "ycombinator-startup-fellow",
    "title": "Y Combinator Portfolio Fellowship / Software Intern",
    "company": "Y Combinator Startups",
    "logo": "🟧",
    "banner": "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80",
    "type": "Startup Fellowship",
    "domain": "Software Engineering",
    "role": "Founding Software Engineer Intern",
    "stipend": "₹1,20,000 / month + Equity Options",
    "duration": "3 - 6 Months",
    "location": "San Francisco / Bengaluru / Remote",
    "batches": ["2026 Batch", "2027 Batch"],
    "skills": ["Full Stack", "TypeScript", "Python", "Rapid Prototyping", "Next.js"],
    "deadline": "2027-01-30",
    "status": "Actively Hiring",
    "applyUrl": "https://www.workatastartup.com",
    "description": "Work directly alongside founders of top Y Combinator funded startups with high ownership, early equity grants, and steep learning curves."
  },
  {
    "id": "linear-swe-intern",
    "title": "Linear App Systems & Craft Engineering Intern",
    "company": "Linear",
    "logo": "📐",
    "banner": "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
    "type": "Summer Internship",
    "domain": "Software Engineering",
    "role": "Frontend & Sync Engine Intern",
    "stipend": "₹1,50,000 / month equivalent",
    "duration": "12 Weeks",
    "location": "Remote Globally",
    "batches": ["2026 Batch", "2027 Batch"],
    "skills": ["TypeScript", "React", "Local-First Sync", "IndexedDB", "WebSockets"],
    "deadline": "2027-01-15",
    "status": "Actively Hiring",
    "applyUrl": "https://linear.app/careers",
    "description": "Build high-speed, 60fps local-first sync engines and beautifully crafted developer issue-tracking tools admired across the globe."
  },
  {
    "id": "figma-software-intern",
    "title": "Figma Real-Time Canvas & Multiplayer Intern",
    "company": "Figma",
    "logo": "🎨",
    "banner": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80",
    "type": "Summer Internship",
    "domain": "Software Engineering",
    "role": "Software Engineer Intern (C++ / WebAssembly)",
    "stipend": "₹1,60,000 / month equivalent + Housing",
    "duration": "12 Weeks (Summer)",
    "location": "San Francisco / Remote",
    "batches": ["2026 Batch", "2027 Batch"],
    "skills": ["C++", "WebAssembly", "WebGL", "TypeScript", "CRDTs / Multiplayer"],
    "deadline": "2026-12-28",
    "status": "Actively Hiring",
    "applyUrl": "https://www.figma.com/careers/",
    "description": "Engineer the high-performance C++/WASM graphics renderer and real-time operational transformation engine that powers Figma for millions of designers."
  },
  {
    "id": "vercel-frontend-cloud-intern",
    "title": "Vercel Next.js & Edge Runtime Intern",
    "company": "Vercel",
    "logo": "▲",
    "banner": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
    "type": "Summer Internship",
    "domain": "Software Engineering",
    "role": "Cloud Platform & Framework Intern",
    "stipend": "₹1,30,000 / month equivalent",
    "duration": "12 Weeks",
    "location": "Remote Globally",
    "batches": ["2026 Batch", "2027 Batch"],
    "skills": ["Rust", "TypeScript", "Next.js", "Serverless Edge", "Turbopack"],
    "deadline": "2027-01-10",
    "status": "Actively Hiring",
    "applyUrl": "https://vercel.com/careers",
    "description": "Contribute directly to Next.js, Turbopack, and Vercel's global edge network serving billions of web requests daily."
  },
  {
    "id": "imc-trading-quant-intern",
    "title": "IMC Trading Quantitative Trader / Software Intern",
    "company": "IMC Trading",
    "logo": "📈",
    "banner": "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80",
    "type": "Summer Internship",
    "domain": "FinTech & Quant",
    "role": "Quantitative Trader / Developer Intern",
    "stipend": "₹2,60,000 / month equivalent + Full Housing",
    "duration": "10 - 12 Weeks",
    "location": "Amsterdam / Sydney / Chicago",
    "batches": ["2026 Batch", "2027 Batch"],
    "skills": ["Java", "C++", "Python", "Probability", "Statistics", "Algorithms"],
    "deadline": "2026-12-30",
    "status": "Actively Hiring",
    "applyUrl": "https://www.imc.com/careers/students/",
    "description": "Apply algorithmic strategies and statistical models to create liquidity across world equity, derivative, and bond markets."
  },
  {
    "id": "jump-trading-swe-intern",
    "title": "Jump Trading Software Engineer Intern (Core HFT)",
    "company": "Jump Trading",
    "logo": "⚡",
    "banner": "https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=800&q=80",
    "type": "Summer Internship",
    "domain": "FinTech & Quant",
    "role": "Core Software Engineer Intern",
    "stipend": "₹3,40,000 / month equivalent + Housing",
    "duration": "10 - 12 Weeks (Summer)",
    "location": "Singapore / London / Chicago",
    "batches": ["2026 Batch", "2027 Batch"],
    "skills": ["Ultra-Low Latency C++", "Linux Kernel Tuning", "Computer Architecture", "Network Sockets"],
    "deadline": "2026-12-30",
    "status": "Actively Hiring",
    "applyUrl": "https://www.jumptrading.com/careers/",
    "description": "Design mission-critical distributed systems, hardware acceleration logic, and custom networking protocols for global high-frequency trading."
  }
]

def main():
    with open("src/data/hackathonsData.js", "r", encoding="utf-8") as f:
        h_content = f.read()
    with open("src/data/internshipsData.js", "r", encoding="utf-8") as f:
        i_content = f.read()

    existing_h = set(re.findall(r"id:\s*['\"]([^'\"]+)['\"]", h_content))
    to_add_h = [h for h in FINAL_HACKATHONS if h["id"] not in existing_h]

    if to_add_h:
        h_split = re.split(r'\nexport const HACKATHON_CATEGORIES', h_content)
        last_bracket = h_split[0].rfind("];")
        h_blocks = []
        for h in to_add_h:
            tags_str = ", ".join(f"'{t}'" for t in h["tags"])
            feat = "true" if h["featured"] else "false"
            block = f"""  {{
    id: '{h["id"]}',
    title: {json.dumps(h["title"])},
    organizer: {json.dumps(h["organizer"])},
    platform: '{h["platform"]}',
    banner: '{h["banner"]}',
    mode: '{h["mode"]}',
    category: '{h["category"]}',
    tags: [{tags_str}],
    deadline: '{h["deadline"]}',
    startDate: '{h["startDate"]}',
    prizePool: {json.dumps(h["prizePool"])},
    firstPrize: {json.dumps(h["firstPrize"])},
    teamSize: '{h["teamSize"]}',
    eligibility: {json.dumps(h["eligibility"])},
    location: {json.dumps(h["location"])},
    applyUrl: '{h["applyUrl"]}',
    status: '{h["status"]}',
    featured: {feat},
    description: {json.dumps(h["description"])}
  }}"""
            h_blocks.append(block)

        new_h_body = h_split[0][:last_bracket].rstrip()
        if not new_h_body.endswith(","):
            new_h_body += ","
        new_h_body += "\n" + ",\n".join(h_blocks) + "\n];\nexport const HACKATHON_CATEGORIES" + h_split[1]
        with open("src/data/hackathonsData.js", "w", encoding="utf-8") as f:
            f.write(new_h_body)
        print(f"Added {len(to_add_h)} final hackathons!")

    existing_i = set(re.findall(r"id:\s*['\"]([^'\"]+)['\"]", i_content))
    to_add_i = [i for i in FINAL_INTERNSHIPS if i["id"] not in existing_i]

    if to_add_i:
        i_split = re.split(r'\nexport const INTERNSHIP_DOMAINS', i_content)
        last_bracket_i = i_split[0].rfind("];")
        i_blocks = []
        for i in to_add_i:
            batches_str = ", ".join(f"'{b}'" for b in i["batches"])
            skills_str = ", ".join(f"'{s}'" for s in i["skills"])
            block = f"""  {{
    id: '{i["id"]}',
    title: {json.dumps(i["title"])},
    company: {json.dumps(i["company"])},
    logo: '{i["logo"]}',
    banner: '{i["banner"]}',
    type: '{i["type"]}',
    domain: '{i["domain"]}',
    role: '{i["role"]}',
    stipend: '{i["stipend"]}',
    duration: '{i["duration"]}',
    location: '{i["location"]}',
    batches: [{batches_str}],
    skills: [{skills_str}],
    deadline: '{i["deadline"]}',
    status: '{i["status"]}',
    applyUrl: '{i["applyUrl"]}',
    description: {json.dumps(i["description"])}
  }}"""
            i_blocks.append(block)

        new_i_body = i_split[0][:last_bracket_i].rstrip()
        if not new_i_body.endswith(","):
            new_i_body += ","
        new_i_body += "\n" + ",\n".join(i_blocks) + "\n];\nexport const INTERNSHIP_DOMAINS" + i_split[1]
        with open("src/data/internshipsData.js", "w", encoding="utf-8") as f:
            f.write(new_i_body)
        print(f"Added {len(to_add_i)} final internships!")

if __name__ == "__main__":
    main()
