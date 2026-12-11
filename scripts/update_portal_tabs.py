path = 'src/pages/CoursesPortal.jsx'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

target = """            {[
              { id: 'all', label: 'All Courses' },
              { id: 'courses', label: 'Core Engineering' },
              { id: 'languages', label: 'Programming Languages' },
              { id: 'problems', label: 'DSA & Algorithms' },
              { id: 'weekly', label: 'Arena Championships' }
            ].map((f) => ("""

replacement = """            {[
              { id: 'all', label: 'All Courses' },
              { id: 'courses', label: 'Core Full-Stack' },
              { id: 'aiml', label: 'AI & Data Science' },
              { id: 'cloud', label: 'Cloud & DevOps' },
              { id: 'security', label: 'Cybersecurity' },
              { id: 'mobile', label: 'Mobile Engineering' },
              { id: 'languages', label: 'Programming Languages' },
              { id: 'problems', label: 'DSA & Algorithms' },
              { id: 'weekly', label: 'Arena Championships' }
            ].map((f) => ("""

# Normalize line endings for replacement
text_unix = text.replace('\r\n', '\n')
target_unix = target.replace('\r\n', '\n')
replacement_unix = replacement.replace('\r\n', '\n')

if target_unix in text_unix:
    text_unix = text_unix.replace(target_unix, replacement_unix, 1)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text_unix)
    print("Successfully updated filter tabs in CoursesPortal.jsx!")
else:
    print("Could not find target block in CoursesPortal.jsx")
