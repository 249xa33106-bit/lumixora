/**
 * lessonGenerator.js
 * BoloClass 2.0 — AI Lesson Generation & Quality Validation Engine
 */
import { callAICompletion } from '../aiService';

const PYTHON_DATATYPES_LESSON = {
  id: 'python-data-types-detail',
  subject: 'Python Programming',
  category: 'programming',
  title: 'Understanding Data Types in Python',
  subtitle: 'Lecture 01 · Core Python Fundamentals',
  concepts: [
    {
      id: 'py-dt-1',
      title: '1. What are data types?',
      analogy:
        'Imagine you have a box containing your age, another containing your name, and another containing your exam marks. Python needs to know what kind of information each box stores. That is why we use data types.',
      explanation:
        'Data types define the **kind of value** a variable can store and the **operations** that can be performed on it.\n\n' +
        'In Python, you do not need to declare types manually—Python infers them automatically at runtime (**dynamic typing**).\n\n' +
        '| Variable | Value | Data Type |\n| :--- | :--- | :--- |\n' +
        '| `name` | `"Sowban"` | `str` (Text) |\n' +
        '| `age` | `20` | `int` (Whole number) |\n' +
        '| `percentage` | `89.5` | `float` (Decimal) |\n' +
        '| `is_student` | `True` | `bool` (True / False) |',
      visualType: 'python_datatypes',
      code: `name = "Sowban"\nage = 20\npercentage = 89.5\nis_student = True\n\nprint(type(name), type(age), type(percentage), type(is_student))`,
      checkpoint: {
        question: 'What is the data type of `price = 99.99` in Python?',
        options: ['int', 'float', 'str'],
        correct: 1,
        reteach:
          'Any number written with a decimal point (like `99.99`) is stored as a `float` (floating-point number), whereas whole numbers without decimals (like `99`) are `int`.',
      },
    },
    {
      id: 'py-dt-2',
      title: '2. Numeric & Text Types (int, float, str)',
      analogy:
        'Think of `int` as counting whole apples, `float` as measuring exact weight on a digital scale, and `str` as writing a label on a notebook.',
      explanation:
        '- **`int` (Integer)**: Whole numbers of unlimited precision (`-5`, `0`, `2026`). Supports `+`, `-`, `*`, `//` (integer division), `%` (modulo).\n' +
        '- **`float` (Floating-Point)**: Numbers with decimals (`3.14`, `-0.5`). Dividing two integers with `/` always produces a `float`.\n' +
        '- **`str` (String)**: Immutable sequences of characters wrapped in `\'...\'` or `"..."`. Supports indexing (`text[0]`) and concatenation.\n\n' +
        '**Common Mistake**: Writing `"20" + 5` raises a `TypeError` because Python will not implicitly mix `str` and `int`. Use `int("20") + 5` instead.',
      visualType: 'python_datatypes',
      code: `a = 10\nb = 3\nprint("Division (/):", a / b)       # 3.3333... (float)\nprint("Floor (//):", a // b)        # 3 (int)\nprint("Converted:", int("20") + 5)  # 25`,
      checkpoint: {
        question: 'What happens when you run `print("Age: " + 20)` in Python?',
        options: [
          'Prints "Age: 20"',
          'Raises a TypeError because str and int cannot be added directly',
          'Converts "Age: " into an integer',
        ],
        correct: 1,
        reteach:
          'Python is strongly typed: you cannot concatenate a string (`"Age: "`) with an integer (`20`) using `+`. You must convert the integer first with `str(20)`.',
      },
    },
    {
      id: 'py-dt-3',
      title: '3. Booleans & Collection Types (bool, list, dict)',
      analogy:
        'A `bool` is a light switch (On/Off), a `list` is an ordered shopping list, and a `dict` is a phonebook mapping names to numbers.',
      explanation:
        '- **`bool`**: Only two values—`True` or `False` (capitalized in Python). Used in `if` conditions and loops.\n' +
        '- **`list`**: Ordered, mutable collection: `scores = [88, 92, 95]`.\n' +
        '- **`tuple`**: Ordered, immutable collection: `coords = (10, 20)`.\n' +
        '- **`dict`**: Key-value pairs: `student = {"name": "Sowban", "age": 20}`.',
      visualType: 'python_datatypes',
      code: `scores = [88, 92, 95]\nstudent = {"name": "Sowban", "passed": True}\nprint(scores[0], student["name"])`,
      checkpoint: {
        question: 'Which Python collection stores data as key-value pairs?',
        options: ['list', 'tuple', 'dict'],
        correct: 2,
        reteach:
          'A `dict` (dictionary) maps unique keys to values using curly braces, like `{"name": "Sowban", "age": 20}`.',
      },
    },
  ],
};

function detectCategory(topic) {
  const t = String(topic || '').toLowerCase();
  if (/python|java|c\+\+|javascript|code|algorithm|data type|datatype|array|pointer|oop|sql/.test(t)) return 'programming';
  if (/math|calculus|derivative|integral|matrix|algebra|probability|geometry/.test(t)) return 'mathematics';
  if (/circuit|ohm|voltage|resistor|transistor|electronic|signal|thermodynamic/.test(t)) return 'engineering';
  if (/biology|physics|chemistry|cell|atom|quantum|newton|dna/.test(t)) return 'science';
  return 'theory';
}

export function validateGeneratedLesson(lesson, topic) {
  if (!lesson || !Array.isArray(lesson.concepts) || lesson.concepts.length < 2) {
    return { valid: false, reason: 'Lesson must contain at least 2 structured concepts.' };
  }
  const cleanTopic = String(topic || '').trim().toLowerCase();
  for (const c of lesson.concepts) {
    if (!c.title || !c.explanation || c.explanation.trim().length < 60) {
      return { valid: false, reason: 'Generated explanation is too brief or incomplete.' };
    }
    if (c.explanation.toLowerCase().includes(`understanding ${cleanTopic} begins with its core purpose`)) {
      return { valid: false, reason: 'Generic boilerplate detected.' };
    }
  }
  return { valid: true };
}

const CPP_DATATYPES_LESSON = {
  id: 'cpp-data-types-detail',
  subject: 'C++ Programming',
  category: 'programming',
  title: 'Understanding Data Types in C++',
  subtitle: 'Lecture 01 · Core C++ Fundamentals',
  concepts: [
    {
      id: 'cpp-dt-1',
      title: '1. Fundamental (Primitive) Data Types in C++',
      analogy:
        'C++ is like a precision workshop where you must label every storage bin with its exact size and type before placing a tool inside.',
      explanation:
        'C++ is **statically typed**—every variable must have a declared type at compile time so the compiler can allocate exact memory in bytes.\n\n' +
        '| Type | Typical Size | Range / Purpose | Example |\n| :--- | :--- | :--- | :--- |\n' +
        '| `int` | 4 Bytes | Whole numbers (`-2B` to `+2B`) | `int age = 20;` |\n' +
        '| `float` | 4 Bytes | Single-precision decimals (6–7 digits) | `float pi = 3.14f;` |\n' +
        '| `double` | 8 Bytes | Double-precision decimals (15–16 digits) | `double gpa = 9.15;` |\n' +
        '| `char` | 1 Byte | Single ASCII character | `char grade = \'A\';` |\n' +
        '| `bool` | 1 Byte | Logical `true` (1) or `false` (0) | `bool ok = true;` |',
      visualType: 'cards',
      visualCards: [
        { label: 'int (4B)', value: 'int x = 42;', caption: 'Whole numbers' },
        { label: 'double (8B)', value: 'double d = 3.1415;', caption: 'High-precision decimal' },
        { label: 'char (1B)', value: "char c = 'A';", caption: 'Single character' },
        { label: 'bool (1B)', value: 'bool flag = true;', caption: 'Boolean logic' },
      ],
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int age = 20;\n    double gpa = 9.15;\n    char grade = 'A';\n    bool passed = true;\n    cout << "Size of int: " << sizeof(age) << " bytes\\n";\n    return 0;\n}`,
      checkpoint: {
        question: 'Which C++ data type offers higher decimal precision: `float` or `double`?',
        options: ['float (4 bytes)', 'double (8 bytes)', 'Both have identical precision'],
        correct: 1,
        reteach:
          '`double` uses 8 bytes (64 bits) of IEEE 754 memory, giving 15–16 significant digits compared to `float` (4 bytes, 6–7 digits).',
      },
    },
    {
      id: 'cpp-dt-2',
      title: '2. Type Modifiers (signed, unsigned, short, long)',
      analogy:
        'Type modifiers act like adjustable dividers in a drawer—trading negative-number range for larger positive capacity, or expanding the drawer size.',
      explanation:
        'C++ lets you customize integral types with **modifiers**:\n\n' +
        '- **`unsigned int`**: Drops negative numbers to double positive range (`0` to `4,294,967,295`).\n' +
        '- **`short`**: Compact 2-byte integer (`-32,768` to `32,767`).\n' +
        '- **`long long`**: Extended 8-byte integer for competitive programming (`-9e18` to `+9e18`).\n\n' +
        '**Common Mistake**: Subtracting a larger `unsigned int` from a smaller one causes **integer underflow** (wrapping around to a huge positive number).',
      visualType: 'cards',
      visualCards: [
        { label: 'short (2B)', value: '-32,768 to 32,767', caption: 'Memory-saving integer' },
        { label: 'unsigned int (4B)', value: '0 to 4.29 × 10^9', caption: 'Non-negative only' },
        { label: 'long long (8B)', value: '±9.22 × 10^18', caption: 'Large integer math' },
      ],
      code: `unsigned int count = 100;\nlong long bigSum = 10000000000LL; // LL suffix for 64-bit`,
      checkpoint: {
        question: 'Which type should you use in C++ to safely store $10^{12}$?',
        options: ['short', 'int', 'long long'],
        correct: 2,
        reteach:
          'A standard 4-byte `int` overflows around $2.14 \\times 10^9$. Use `long long` (8 bytes) for values up to $\\approx 9 \\times 10^{18}$.',
      },
    },
    {
      id: 'cpp-dt-3',
      title: '3. Derived & User-Defined Types (string, array, struct)',
      analogy:
        'Once you have bricks (`int`, `char`), you can build walls (`arrays`, `std::string`) and entire rooms (`struct`, `class`).',
      explanation:
        '- **`std::string`**: Dynamic text sequence from `<string>`.\n' +
        '- **Arrays (`int arr[5]`)**: Contiguous fixed-size memory block of identical types.\n' +
        '- **Pointers (`int* ptr`) & References (`int& ref`)**: Store memory addresses or aliases to variables.\n' +
        '- **`struct` / `class`**: Group multiple related types into one custom type.',
      visualType: 'cards',
      visualCards: [
        { label: 'std::string', value: 'string s = "Lumixora";', caption: 'Dynamic text' },
        { label: 'Array', value: 'int a[3] = {1, 2, 3};', caption: 'Contiguous memory' },
        { label: 'Pointer', value: 'int* p = &x;', caption: 'Memory address' },
      ],
      code: `#include <string>\nstd::string name = "Sowban";\nint marks[3] = {88, 92, 95};`,
      checkpoint: {
        question: 'What does `int* p = &x;` store inside `p`?',
        options: ['A copy of x’s value', 'The memory address of x', 'The size of x in bytes'],
        correct: 1,
        reteach:
          'The `&` operator gets the memory address of `x`, and `int* p` is a pointer variable that stores that address.',
      },
    },
  ],
};

export async function generateValidatedLesson(topic, level = 'zero') {
  const cleanTopic = String(topic || '').trim();
  const lower = cleanTopic.toLowerCase();

  // Instant high-quality match for Python or C++ Data Types
  if (lower.includes('python') && (lower.includes('data type') || lower.includes('datatype'))) {
    return { ok: true, lesson: { ...PYTHON_DATATYPES_LESSON, id: `py_dt_${Date.now()}` } };
  }
  if ((lower.includes('c++') || lower.includes('cpp')) && (lower.includes('data type') || lower.includes('datatype'))) {
    return { ok: true, lesson: { ...CPP_DATATYPES_LESSON, id: `cpp_dt_${Date.now()}` } };
  }

  const category = detectCategory(cleanTopic);
  const prompt = `You are Prof. Vyomra, an expert university professor.
Create a detailed, structured 3-concept lesson on "${cleanTopic}" for a student at "${level}" knowledge level (subject category: ${category}).
Rules:
- NEVER repeat the topic title as filler.
- Each concept MUST have: a clear "title", a relatable "analogy", a rich "explanation" (Markdown with definitions, subtopics, comparison table or bullet points, and common mistakes; >= 120 chars), "visualCards" (array of 3-4 objects { "label": "...", "value": "...", "caption": "..." } illustrating the concept), "code" (concrete example), and "checkpoint" ({ "question": "...", "options": ["...", "...", "..."], "correct": 0, "reteach": "..." }).
Return ONLY valid JSON:
{
  "subject": "...",
  "title": "...",
  "subtitle": "Lecture 01 · ${level} level",
  "concepts": [ ... ]
}`;

  try {
    const response = await callAICompletion(prompt, { maxTokens: 1600 });
    const jsonMatch = String(response || '').match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { ok: false, error: 'Could not structure the lesson response. Please retry.' };
    }
    const parsed = JSON.parse(jsonMatch[0]);
    const validation = validateGeneratedLesson(parsed, cleanTopic);
    if (!validation.valid) {
      return { ok: false, error: validation.reason };
    }
    return {
      ok: true,
      lesson: {
        id: `custom_${Date.now()}`,
        subject: parsed.subject || category.toUpperCase(),
        category,
        title: parsed.title || cleanTopic,
        subtitle: parsed.subtitle || `Lecture 01 · ${level} level`,
        concepts: parsed.concepts.map((c, idx) => ({
          id: c.id || `c_${idx + 1}`,
          title: c.title,
          analogy: c.analogy || '',
          explanation: c.explanation,
          visualType: c.visualType || (category === 'programming' && lower.includes('python') ? 'python_datatypes' : 'cards'),
          visualCards: Array.isArray(c.visualCards) ? c.visualCards : [],
          code: c.code || '',
          checkpoint: c.checkpoint || null,
        })),
      },
    };
  } catch (err) {
    return { ok: false, error: 'AI lesson service is currently unavailable. Please check your connection and retry.' };
  }
}
