import os
import re

def clean_founder_portal():
    path = 'src/pages/FounderPortal.jsx'
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Remove imports
    content = re.sub(r"import FounderAssignedTasks from '\.\./components/FounderAssignedTasks';\r?\n", "", content)
    content = re.sub(r"import FounderCommunityManager from '\.\./components/FounderCommunityManager';\r?\n", "", content)

    # 2. Remove buttons in nav
    content = re.sub(
        r"\s*<button\s+onClick=\{\(\) => setActiveView\('assigned_tasks'\)\}[\s\S]*?Assigned Tasks\s*</button>",
        "",
        content
    )
    content = re.sub(
        r"\s*<button\s+onClick=\{\(\) => setActiveView\('community'\)\}[\s\S]*?Class Groups\s*</button>",
        "",
        content
    )

    # 3. Remove view render branches
    content = re.sub(
        r"\s*\) : activeView === 'assigned_tasks' \? \(\s*<FounderAssignedTasks />",
        "",
        content
    )
    content = re.sub(
        r"\s*\) : activeView === 'community' \? \(\s*<FounderCommunityManager />",
        "",
        content
    )

    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Cleaned FounderPortal.jsx")

def clean_app_jsx():
    path = 'src/App.jsx'
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove JoinGroup import
    content = re.sub(r"const JoinGroup = lazy\(\(\) => import\('\./pages/JoinGroup'\)\);\r?\n", "", content)

    # Remove join-group route
    content = re.sub(
        r"\s*case 'join-group':[\s\S]*?return <JoinGroup[\s\S]*?/>;",
        "",
        content
    )

    # Remove assigned-tasks, study-with-me, community from tab array
    content = content.replace("'study-with-me', ", "")
    content = content.replace("'assigned-tasks', ", "")
    content = content.replace("'community', ", "")
    content = content.replace("'join-group', ", "")

    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Cleaned App.jsx")

def clean_omiverse():
    path = 'src/services/omiverseService.js'
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            c = f.read()
        c = c.replace("primaryTab: 'assigned-tasks',", "primaryTab: 'tasks',")
        c = c.replace("{ id: 'assigned-tasks', name: 'Assigned Tasks & Audit', icon: 'ClipboardCheck' },", "")
        c = c.replace("{ id: 'study-with-me', name: 'Study Arena Live Rooms', icon: 'Tv' },", "")
        with open(path, 'w', encoding='utf-8') as f:
            f.write(c)
        print("Cleaned omiverseService.js")

def clean_chatbot():
    path = 'src/components/PlatformNavigatorChatbot.jsx'
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            c = f.read()
        c = re.sub(r"\s*\{\s*id:\s*'study-with-me',[\s\S]*?keywords:[\s\S]*?\},", "", c)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(c)
        print("Cleaned PlatformNavigatorChatbot.jsx")

def main():
    clean_founder_portal()
    clean_app_jsx()
    clean_omiverse()
    clean_chatbot()

if __name__ == '__main__':
    main()
