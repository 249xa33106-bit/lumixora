import re

with open('src/pages/PreviousPapersPortal.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update Imports
old_imports = """import { 
  generateFullPredictedExamPaper, 
  ML_MODEL_WEIGHTS, 
  computeMLPredictionScore 
} from '../services/mlPaperPredictorEngine';"""

new_imports = """import { 
  generateFullPredictedExamPaper, 
  generatePredictedModelSets, 
  parseSubmittedPaperText, 
  ML_MODEL_WEIGHTS, 
  computeMLPredictionScore 
} from '../services/mlPaperPredictorEngine';"""

if old_imports in content:
    content = content.replace(old_imports, new_imports)
else:
    # Try single line import
    content = re.sub(
        r"import\s*\{[^}]*generateFullPredictedExamPaper[^}]*\}\s*from\s*['\"]\.\./services/mlPaperPredictorEngine['\"];?",
        """import { 
  generateFullPredictedExamPaper, 
  generatePredictedModelSets, 
  parseSubmittedPaperText, 
  ML_MODEL_WEIGHTS, 
  computeMLPredictionScore 
} from '../services/mlPaperPredictorEngine';""",
        content
    )

# Also ensure Upload, FileUp, Trash2, CheckCircle2, Square, Eye are in lucide-react import
if 'Upload' not in content:
    content = re.sub(
        r"from 'lucide-react';",
        ", Upload, FileUp, Trash2, Square, Eye, FileSpreadsheet } from 'lucide-react';",
        content,
        count=1
    )

print("Imports updated. Length:", len(content))

with open('src/pages/PreviousPapersPortal.jsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("Saved base import updates")
