with open('src/pages/Dashboard.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add import
old_import = "import Realistic3DLogo"
if old_import not in content:
    content = "import DailyBrainSpark from '../components/DailyBrainSpark';\n" + content
else:
    content = "import DailyBrainSpark from '../components/DailyBrainSpark';\n" + content

target = """          {/* AI Recommended Study Plan Generator */}"""

replacement = """          {/* Daily Brain Spark (Interactive Daily Logic & Engineering Riddle Challenge) */}
          <DailyBrainSpark 
            user={user} 
            onRewardClaimed={(xp) => {
              if (onUpdateUser) {
                onUpdateUser({ xp: (user?.xp || 0) + xp });
              }
            }} 
          />

          {/* AI Recommended Study Plan Generator */}"""

if target in content:
    content = content.replace(target, replacement, 1)
    with open('src/pages/Dashboard.jsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("SUCCESSFULLY_ADDED_DAILY_BRAIN_SPARK")
else:
    print("TARGET NOT FOUND")
