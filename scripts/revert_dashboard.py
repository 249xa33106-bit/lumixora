with open('src/pages/Dashboard.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Remove import
old_import = "import DailyBrainSpark from '../components/DailyBrainSpark';\n"
if old_import in content:
    content = content.replace(old_import, '')

# Remove component usage
old_usage = """          {/* Daily Brain Spark (Interactive Daily Logic & Engineering Riddle Challenge) */}
          <DailyBrainSpark 
            user={user} 
            onRewardClaimed={(xp) => {
              if (onUpdateUser) {
                onUpdateUser({ xp: (user?.xp || 0) + xp });
              }
            }} 
          />

"""
if old_usage in content:
    content = content.replace(old_usage, '')

with open('src/pages/Dashboard.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESSFULLY_REVERTED_DASHBOARD")
