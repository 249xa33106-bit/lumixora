import subprocess, re
from collections import Counter

# 1. Base code from before 6bc3e0e7 (1035 lines with genuine notification aggregation, test submissions, etc.)
with open('scripts/old_founderNotificationService.js', 'r', encoding='utf-8') as f:
    base = f.read()

# 2. Extract notifyFounder from git_22
git_22 = subprocess.check_output(['C:\\Users\\moham\\AppData\\Local\\GitHubDesktop\\app-3.5.5\\resources\\app\\git\\cmd\\git.exe', 'show', '228b11ef:src/services/founderNotificationService.js'], text=True, errors='ignore')

ntfy_topic_decl = '''
// Default private push channel for founder alerts (Powered by ntfy protocol)
const NTFY_TOPIC = import.meta.env.VITE_FOUNDER_ALERT_TOPIC || 'lumixora-founder-alerts-secure';
'''
start_nf = git_22.find('export async function notifyFounder(')
lines_22 = git_22[start_nf:].splitlines()
nf_lines = lines_22[0:121]
notify_func = '\n'.join(nf_lines)

# 3. requestMobileNotificationPermission
rmp_code = '''
/**
 * Request browser push notification permission on founder's mobile or laptop
 */
export async function requestMobileNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (_) {
    return false;
  }
}
'''

# 4. sendInternPasscodeEmail
e1 = subprocess.check_output(['C:\\Users\\moham\\AppData\\Local\\GitHubDesktop\\app-3.5.5\\resources\\app\\git\\cmd\\git.exe', 'show', 'e1c051ef:src/services/founderNotificationService.js'], text=True, errors='ignore')
idx_intern = e1.find('export async function sendInternPasscodeEmail')
intern_func = e1[idx_intern:].strip()

# Hook lumixora_founder_notifications_log into buildAggregatedNotifications
augmented_base = base.replace(
    '  // 2. Process Local stored live notifications (Strictly real-time events)\n  (storedNotifs || []).forEach(n => processNotificationItem(n, \'stored\'));',
    '  // 2. Process Local stored live notifications (Strictly real-time events)\n  (storedNotifs || []).forEach(n => processNotificationItem(n, \'stored\'));\n  try {\n    const rawLog = localStorage.getItem(\'lumixora_founder_notifications_log\');\n    if (rawLog) {\n      const parsedLog = JSON.parse(rawLog);\n      if (Array.isArray(parsedLog)) parsedLog.forEach(n => processNotificationItem(n, \'log\'));\n    }\n  } catch (_) {}'
)

if 'import { internshipDb }' not in augmented_base:
    augmented_base = "import { internshipDb } from './internshipDb';\n" + augmented_base

final_content = (
    augmented_base.strip() + '\n\n' +
    ntfy_topic_decl.strip() + '\n\n' +
    notify_func.strip() + '\n\n' +
    rmp_code.strip() + '\n\n' +
    intern_func.strip() + '\n'
)

matches = re.findall(r'export\s+(?:async\s+)?(?:function|const|let)\s+([a-zA-Z0-9_]+)', final_content)
counts = Counter(matches)
duplicates = [k for k, v in counts.items() if v > 1]
print('Duplicate exports count:', len(duplicates))
if duplicates:
    print('Duplicates:', duplicates)
else:
    with open('src/services/founderNotificationService.js', 'w', encoding='utf-8') as f:
        f.write(final_content)
    print('Clean file written with 0 duplicate exports! Total lines:', len(final_content.splitlines()))
