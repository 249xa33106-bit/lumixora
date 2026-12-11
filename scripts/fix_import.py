path = 'src/data/coursesData.js'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace("from './additionalCoursesData';", "from './additionalCoursesData.js';")
with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

print("Updated import to include .js extension")
