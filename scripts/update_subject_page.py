path = 'src/pages/SubjectPage.jsx'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Add import of AdvancedDocumentViewerModal
old_import = "import AINotesGeneratorModal from '../components/AINotesGeneratorModal';"
new_import = """import AINotesGeneratorModal from '../components/AINotesGeneratorModal';
import AdvancedDocumentViewerModal from '../components/AdvancedDocumentViewerModal';"""

text = text.replace(old_import, new_import, 1)

# 2. Add viewingTitle state
state_target = "  const [viewingType, setViewingType] = useState('pdf'); // 'pdf' or 'image'"
state_replacement = """  const [viewingType, setViewingType] = useState('pdf'); // 'pdf' or 'image'
  const [viewingTitle, setViewingTitle] = useState('Academic Document');"""

text = text.replace(state_target, state_replacement, 1)

# 3. In handleClick for resources, set viewingTitle
click_target = """                  if (isImage) {
                    setViewingUrl(embedUrl);
                    setViewingType('image');
                    setViewerOpen(true);
                  } else if (isEmbeddable) {
                    setViewingUrl(embedUrl);
                    setViewingType('pdf');
                    setViewerOpen(true);
                  }"""

click_replacement = """                  setViewingTitle(res.label || subject?.name || 'Academic Document');
                  if (isImage) {
                    setViewingUrl(embedUrl);
                    setViewingType('image');
                    setViewerOpen(true);
                  } else if (isEmbeddable) {
                    setViewingUrl(embedUrl);
                    setViewingType('pdf');
                    setViewerOpen(true);
                  }"""

text = text.replace(click_target, click_replacement, 1)

# 4. Replace modal render with AdvancedDocumentViewerModal
# Find start of secure PDF viewer modal
modal_start = "{/* Secure PDF Viewer Modal */}"
modal_end = "{/* AI Notes Generator Modal */}"

s_idx = text.find(modal_start)
e_idx = text.find(modal_end)

if s_idx != -1 and e_idx != -1:
    new_modal_code = """{/* Advanced Academic Document Viewer Modal */}
      <AdvancedDocumentViewerModal
        isOpen={viewerOpen}
        onClose={() => {
          setViewerOpen(false);
          setViewingUrl('');
        }}
        viewingUrl={viewingUrl}
        viewingType={viewingType}
        title={viewingTitle}
        subject={subject}
        user={user}
      />

      """
    text = text[:s_idx] + new_modal_code + text[e_idx:]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print("SubjectPage.jsx successfully updated with AdvancedDocumentViewerModal!")
else:
    print("Could not find modal region in SubjectPage.jsx")
