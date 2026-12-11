path = 'src/pages/NotesPlatform.jsx'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Import AdvancedDocumentViewerModal
import_stmt = "import AdvancedDocumentViewerModal from '../components/AdvancedDocumentViewerModal';\n"
if "AdvancedDocumentViewerModal" not in text:
    text = import_stmt + text

# 2. Add activeNoteTitle state
state_target = "  const [previewUrl, setPreviewUrl] = useState(null);"
state_replacement = """  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewNoteTitle, setPreviewNoteTitle] = useState('Academic Note');"""

text = text.replace(state_target, state_replacement, 1)

# 3. In the places where setPreviewUrl is called, set title
# Look for where setPreviewUrl is called
text = text.replace("setPreviewUrl(embedUrl);", "setPreviewUrl(embedUrl); setPreviewNoteTitle(note?.title || 'Academic Note');")
text = text.replace("setPreviewUrl(getEmbedUrl(note.fileUrl));", "setPreviewUrl(getEmbedUrl(note.fileUrl)); setPreviewNoteTitle(note?.title || 'Academic Note');")

# 4. Replace modal JSX
modal_start = "{/* Document Preview Modal */}"
modal_end = "    </div>\n  );\n}"

s_idx = text.find(modal_start)
e_idx = text.rfind("</div>\n  );\n}")

if s_idx != -1 and e_idx != -1:
    new_modal = """{/* Advanced Academic Document Viewer Modal */}
      <AdvancedDocumentViewerModal
        isOpen={Boolean(previewUrl)}
        onClose={handleCloseModal}
        viewingUrl={previewUrl}
        viewingType="pdf"
        title={previewNoteTitle}
        subject={{ name: previewNoteTitle }}
        user={user}
      />
"""
    text = text[:s_idx] + new_modal + text[e_idx:]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print("NotesPlatform.jsx successfully updated with AdvancedDocumentViewerModal!")
else:
    print("Could not find modal region in NotesPlatform.jsx")
