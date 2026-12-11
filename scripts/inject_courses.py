# Script to inject ADDITIONAL_COURSES into coursesData.js
path = 'src/data/coursesData.js'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Add import at the top
import_stmt = "import { ADDITIONAL_COURSES } from './additionalCoursesData';\n"
if "ADDITIONAL_COURSES" not in text:
    text = import_stmt + text

# Append to ALL_COURSES array
# The file ends with:
#   }
# ];
pattern = "];"
idx = text.rfind(pattern)
if idx != -1:
    # Inject ...ADDITIONAL_COURSES before ];
    injection = ",\n  ...ADDITIONAL_COURSES\n"
    new_text = text[:idx].rstrip() + injection + text[idx:]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(new_text)
    print("Successfully updated coursesData.js with ADDITIONAL_COURSES!")
else:
    print("Could not find closing bracket in coursesData.js")
