import os
import re
import glob

def main():
    pages_dir = 'src/pages'
    pages = [f for f in os.listdir(pages_dir) if f.endswith('.jsx') or f.endswith('.js')]

    with open('src/App.jsx', 'r', encoding='utf-8', errors='ignore') as f:
        app_content = f.read()

    with open('src/layouts/MainLayout.jsx', 'r', encoding='utf-8', errors='ignore') as f:
        layout_content = f.read()

    with open('src/pages/AiPlacementCommander.jsx', 'r', encoding='utf-8', errors='ignore') as f:
        ai_commander_content = f.read()

    with open('src/pages/Dashboard.jsx', 'r', encoding='utf-8', errors='ignore') as f:
        dashboard_content = f.read()

    print("================================================================================")
    print("PORTAL AUDIT REPORT FOR LUMIXORA / GPREC / TPO PLATFORM")
    print("================================================================================")

    audit_results = []

    for page in pages:
        name_no_ext = os.path.splitext(page)[0]
        size_kb = round(os.path.getsize(os.path.join(pages_dir, page)) / 1024, 1)

        # Check in App.jsx
        in_app_import = bool(re.search(r'import\s+.*\b' + name_no_ext + r'\b', app_content)) or bool(re.search(r'import\(\s*[\'"].*' + name_no_ext + r'[\'"]\s*\)', app_content))
        in_app_route = bool(re.search(r'case\s+[\'"][a-zA-Z0-9_\-]+[\'"]:\s*(\n\s*case\s+[\'"][a-zA-Z0-9_\-]+[\'"]:\s*)*(\n\s*)?return\s+<' + name_no_ext, app_content))

        # Check in MainLayout navigation
        in_layout_nav = name_no_ext in layout_content

        # Check in other pages
        other_referrers = []
        for cf in glob.glob('src/**/*.jsx', recursive=True) + glob.glob('src/**/*.js', recursive=True):
            if os.path.basename(cf) == page:
                continue
            try:
                with open(cf, 'r', encoding='utf-8', errors='ignore') as f:
                    c = f.read()
                    if name_no_ext in c and not cf.endswith('audit_portals.py'):
                        other_referrers.append(os.path.basename(cf))
            except:
                pass

        status = "Active"
        verdict = "Normal"

        if not in_app_import:
            if not other_referrers:
                status = "COMPLETELY DEAD / ORPHAN"
                verdict = "UNUSEFUL (Zero imports anywhere)"
            else:
                status = "Sub-component / Indirect"
                verdict = f"Used by {', '.join(set(other_referrers))}"
        elif not in_app_route:
            status = "Imported but No Direct Route in App.jsx switch"
            verdict = "Check routing logic"

        audit_results.append({
            'page': page,
            'size_kb': size_kb,
            'in_app_import': in_app_import,
            'in_app_route': in_app_route,
            'other_referrers': list(set(other_referrers)),
            'status': status,
            'verdict': verdict
        })

    # Sort: orphans first, then by size
    audit_results.sort(key=lambda x: (0 if "DEAD" in x['status'] else 1, -x['size_kb']))

    for r in audit_results:
        print(f"File: {r['page']} ({r['size_kb']} KB)")
        print(f"  App.jsx Import: {r['in_app_import']} | App.jsx Route: {r['in_app_route']}")
        print(f"  Status: {r['status']}")
        print(f"  Verdict: {r['verdict']}")
        print(f"  Referenced in: {r['other_referrers'][:4]}")
        print("-" * 60)

if __name__ == '__main__':
    main()
