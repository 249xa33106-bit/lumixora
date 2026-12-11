with open('src/pages/LumixoraInternPortal.jsx', 'r', encoding='utf-8') as f:
    c = f.read()

target = """            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Switch</span>
          </button>"""

replacement = """            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Switch</span>
          </button>

          {onBackHome && (
            <button
              onClick={onBackHome}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Return to Lumixora Home"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}"""

if target in c:
    c = c.replace(target, replacement, 1)
    with open('src/pages/LumixoraInternPortal.jsx', 'w', encoding='utf-8') as f:
        f.write(c)
    print('Home button added to header')
else:
    print('Target not found in LumixoraInternPortal.jsx')
