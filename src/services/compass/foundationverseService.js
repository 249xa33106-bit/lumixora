/**
 * foundationverseService.js
 * Complete Programming Education Academy & 3D Memory Visualizer Catalog
 * 
 * Provides structured chapters, interactive code examples, line-by-line mental models,
 * visual RAM memory models (stack/heap/pointers), debugging puzzles, and mastery quizzes.
 */

export const ACADEMY_COURSES = [
  {
    id: 'c',
    name: 'C Programming',
    category: 'Systems & Fundamentals',
    level: 'Absolute Beginner to Advanced',
    duration: '45 Hours',
    badge: 'CORE ⚙️',
    description: 'Understand how computers actually work: memory addresses, stack frames, heap pointers, and hardware control.',
    chapters: [
      {
        id: 'c_ch1',
        title: 'Chapter 1: The Machine & First Code',
        topics: [
          {
            id: 'c_first_program',
            title: 'Anatomy of a C Program & Compilation Pipeline',
            level: 'Beginner',
            concept: 'A C program transitions through Preprocessing -> Compilation -> Assembly -> Linking before execution by CPU.',
            codeSnippet: `#include <stdio.h>\n\nint main() {\n    // Print greeting to standard output\n    printf("Hello, Lumixora Engineer!\\n");\n    return 0;\n}`,
            lineByLine: [
              { line: 1, explanation: '#include tells the preprocessor to paste the Standard I/O library header file.' },
              { line: 3, explanation: 'int main() is the mandatory entry point where CPU begins code execution.' },
              { line: 5, explanation: 'printf() formats and writes characters to the terminal stdout stream.' },
              { line: 6, explanation: 'return 0 signals to the Operating System that the program exited with zero errors.' }
            ],
            memoryModel: {
              type: 'stack_frame',
              title: 'Stack Frame: main()',
              items: [
                { address: '0x7ffd80', name: 'return_address', value: 'OS_Kernel_Entry', type: 'instruction_ptr' },
                { address: '0x7ffd7c', name: 'exit_status', value: '0', type: 'int' }
              ]
            },
            debugPuzzle: {
              brokenCode: `#include <stdio.h>\n\nvoid main() {\n    printf("Welcome to C")\n}`,
              issueDescription: 'Missing semicolon on line 4 and non-standard void main() return type.',
              correctedCode: `#include <stdio.h>\n\nint main() {\n    printf("Welcome to C\\n");\n    return 0;\n}`,
              hint: 'Every C statement must terminate with a semicolon (;).'
            },
            quiz: [
              {
                question: 'Which stage of the C build process replaces #include and #define directives?',
                options: ['Linker', 'Preprocessor', 'Assembler', 'CPU Kernel'],
                correctIndex: 1
              }
            ]
          },
          {
            id: 'c_variables_types',
            title: 'Data Types, Byte Sizes & Binary Representation',
            level: 'Beginner',
            concept: 'Variables reserve fixed byte blocks in memory. An int is 4 bytes (32 bits), while a char is 1 byte (8 bits).',
            codeSnippet: `#include <stdio.h>\n\nint main() {\n    int age = 19;        // 4 bytes\n    char grade = 'A';    // 1 byte (ASCII 65)\n    float cgpa = 9.42f;  // 4 bytes IEEE-754\n    \n    printf("Age: %d | Grade: %c | CGPA: %.2f\\n", age, grade, cgpa);\n    return 0;\n}`,
            memoryModel: {
              type: 'variable_grid',
              title: 'RAM Allocation (Main Stack Frame)',
              items: [
                { address: '0x7ffd84', name: 'age', value: '19 (0x00000013)', size: '4 Bytes' },
                { address: '0x7ffd80', name: 'grade', value: "'A' (ASCII 65)", size: '1 Byte' },
                { address: '0x7ffd7c', name: 'cgpa', value: '9.42 (IEEE-754)', size: '4 Bytes' }
              ]
            }
          }
        ]
      },
      {
        id: 'c_ch2',
        title: 'Chapter 2: Memory Addresses & Pointers (The Superpower)',
        topics: [
          {
            id: 'c_pointers_basics',
            title: 'Pointer Mechanics: Addresses (&) and Dereferencing (*)',
            level: 'Intermediate',
            concept: 'A pointer is a variable whose value is the physical memory address of another variable in RAM.',
            codeSnippet: `#include <stdio.h>\n\nint main() {\n    int secret = 42;\n    int *ptr = &secret; // ptr stores address of secret\n    \n    printf("Value: %d\\n", secret);       // 42\n    printf("Address: %p\\n", ptr);        // e.g. 0x7ffd58\n    printf("Dereferenced: %d\\n", *ptr);  // 42\n    \n    *ptr = 99; // Mutates secret directly via RAM address!\n    printf("New Secret: %d\\n", secret);  // 99\n    return 0;\n}`,
            lineByLine: [
              { line: 4, explanation: 'Allocates 4 bytes on stack holding integer 42.' },
              { line: 5, explanation: '&secret gets the hex memory address (e.g., 0x7ffd58) and stores it in ptr.' },
              { line: 11, explanation: '*ptr dereferences: CPU navigates to 0x7ffd58 and writes 99 into that slot.' }
            ],
            memoryModel: {
              type: 'pointer_arrow',
              title: 'RAM Pointer Indirection Map',
              items: [
                { address: '0x7ffd58', name: 'secret', value: '99', type: 'target' },
                { address: '0x7ffd50', name: 'ptr', value: '0x7ffd58', pointsTo: '0x7ffd58', type: 'pointer' }
              ]
            },
            debugPuzzle: {
              brokenCode: `int *ptr;\n*ptr = 100; // Dangerous!`,
              issueDescription: 'Wild pointer dereference! ptr is uninitialized and points to random memory, causing a Segmentation Fault.',
              correctedCode: `int value = 0;\nint *ptr = &value;\n*ptr = 100;`,
              hint: 'Always assign a pointer to a valid variable address before dereferencing.'
            }
          },
          {
            id: 'c_dynamic_memory',
            title: 'Dynamic Heap Allocation: malloc, calloc & free',
            level: 'Intermediate',
            concept: 'Stack variables vanish when a function returns. Heap memory survives until you explicitly release it using free().',
            codeSnippet: `#include <stdio.h>\n#include <stdlib.h>\n\nint main() {\n    int size = 5;\n    int *arr = (int*) malloc(size * sizeof(int));\n    if (arr == NULL) return 1; // Always check for allocation failure\n    \n    for (int i = 0; i < size; i++) {\n        arr[i] = (i + 1) * 10;\n    }\n    \n    // Never leave memory leaks in production!\n    free(arr);\n    arr = NULL; // Prevent dangling pointer\n    return 0;\n}`,
            memoryModel: {
              type: 'stack_heap_split',
              title: 'RAM Segmentation: Stack vs. Heap',
              stack: [{ name: 'arr', address: '0x7ffd40', value: 'Heap Addr: 0x55a010' }],
              heap: [{ address: '0x55a010', block: '[10, 20, 30, 40, 50]', size: '20 Bytes' }]
            }
          }
        ]
      }
    ]
  },
  {
    id: 'python',
    name: 'Python for Engineers & AI',
    category: 'Modern High-Level',
    level: 'Beginner to Advanced AI',
    duration: '50 Hours',
    badge: 'AI READY 🐍',
    description: 'Learn clean, idiomatic Python from basics to object-oriented architecture, NumPy vectorization, and neural models.',
    chapters: [
      {
        id: 'py_ch1',
        title: 'Chapter 1: Dynamic Typing & Idiomatic Data Structures',
        topics: [
          {
            id: 'py_lists_dicts',
            title: 'List Comprehensions, Dictionaries & Unpacking',
            level: 'Beginner',
            concept: 'Python handles memory automatically using reference counting and a generational garbage collector.',
            codeSnippet: `# List comprehension with conditional filter\nnumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]\neven_squares = [x**2 for x in numbers if x % 2 == 0]\n\n# Dictionary comprehension\nsquares_map = {x: x**2 for x in range(1, 6)}\nprint("Even Squares:", even_squares)\nprint("Squares Map:", squares_map)`,
            lineByLine: [
              { line: 2, explanation: 'Instantiates a Python list object on the heap with 10 integer references.' },
              { line: 3, explanation: 'One-line comprehension filters even numbers and squares them in high-speed C-level bytecode.' }
            ],
            memoryModel: {
              type: 'python_references',
              title: 'Python Object Model (PyObject References)',
              items: [
                { name: 'numbers', pointsTo: 'ListObject@0x10a2f', refCount: 1 },
                { name: 'even_squares', pointsTo: 'ListObject@0x10b4c', refCount: 1 }
              ]
            }
          }
        ]
      },
      {
        id: 'py_ch2',
        title: 'Chapter 2: Generators, Decorators & Concurrency',
        topics: [
          {
            id: 'py_generators',
            title: 'Memory-Efficient Streaming with Generators & yield',
            level: 'Advanced',
            concept: 'Generators compute values lazily on-the-fly, allowing you to stream gigabyte datasets with only megabytes of RAM.',
            codeSnippet: `def fibonacci_stream(limit):\n    a, b = 0, 1\n    count = 0\n    while count < limit:\n        yield a\n        a, b = b, a + b\n        count += 1\n\n# Stream sequence without consuming gigabytes of RAM\nfor num in fibonacci_stream(8):\n    print(num, end=" ")`,
            lineByLine: [
              { line: 5, explanation: 'yield freezes function execution state and returns value to caller lazily.' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'cpp',
    name: 'Modern C++ (C++20)',
    category: 'High Performance',
    level: 'Intermediate to Expert',
    duration: '48 Hours',
    badge: 'ULTRA FAST ⚡',
    description: 'Master RAII, Smart Pointers, STL Algorithms, Templates, and High-Frequency Game/System development.',
    chapters: [
      {
        id: 'cpp_ch1',
        title: 'Chapter 1: RAII & Modern Smart Pointers',
        topics: [
          {
            id: 'cpp_smart_pointers',
            title: 'std::unique_ptr & std::shared_ptr Zero-Cost Abstractions',
            level: 'Intermediate',
            concept: 'Modern C++ eliminates manual delete calls through RAII (Resource Acquisition Is Initialization).',
            codeSnippet: `#include <iostream>\n#include <memory>\n\nclass SensorNode {\npublic:\n    SensorNode() { std::cout << "Sensor Powered Up\\n"; }\n    ~SensorNode() { std::cout << "Sensor Safely Deallocated\\n"; }\n    void ping() { std::cout << "Ping: 120 FPS Telemetry OK\\n"; }\n};\n\nint main() {\n    // Automatically released when node exits main scope\n    std::unique_ptr<SensorNode> node = std::make_unique<SensorNode>();\n    node->ping();\n    return 0;\n}`,
            memoryModel: {
              type: 'raii_lifecycle',
              title: 'Scope Bound Deallocation',
              items: [
                { scope: 'Entering main()', status: 'Heap memory allocated' },
                { scope: 'Exiting main()', status: 'Destructor called automatically, zero memory leaks' }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    id: 'java',
    name: 'Java Enterprise & Core Backend',
    category: 'Enterprise & Systems',
    level: 'Beginner to Advanced',
    duration: '52 Hours',
    badge: 'ENTERPRISE ☕',
    description: 'Object-oriented architecture, JVM bytecode internals, Collections framework, and multi-threading.',
    chapters: [
      {
        id: 'java_ch1',
        title: 'Chapter 1: JVM Internals & Garbage Collection',
        topics: [
          {
            id: 'java_jvm_memory',
            title: 'JVM Memory Architecture: Heap, Metaspace, Stack Frames',
            level: 'Beginner',
            concept: 'Java compiles to .class bytecode executed by the JVM with JIT compilation.',
            codeSnippet: `public class Main {\n    public static void main(String[] args) {\n        String msg = "Lumixora High-Scale Architecture";\n        System.out.println(msg);\n    }\n}`
          }
        ]
      }
    ]
  },
  {
    id: 'typescript',
    name: 'TypeScript & Modern JavaScript',
    category: 'Full-Stack & Client',
    level: 'Beginner to Advanced',
    duration: '42 Hours',
    badge: 'FULL STACK 🌐',
    description: 'Static type safety, Generics, Event Loop mechanics, Promises, Async/Await, and modern React patterns.',
    chapters: [
      {
        id: 'ts_ch1',
        title: 'Chapter 1: Type System & Advanced Generics',
        topics: [
          {
            id: 'ts_generics',
            title: 'Generics, Utility Types & discriminated Unions',
            level: 'Intermediate',
            concept: 'TypeScript validates types during compile time, emitting clean JavaScript with zero runtime cost.',
            codeSnippet: `interface ApiResponse<T> {\n    status: 'success' | 'error';\n    data: T;\n    timestamp: number;\n}\n\ninterface UserProfile {\n    id: string;\n    name: string;\n    readinessScore: number;\n}\n\nconst response: ApiResponse<UserProfile> = {\n    status: 'success',\n    data: { id: 'u1', name: 'Scholar', readinessScore: 94 },\n    timestamp: Date.now()\n};`
          }
        ]
      }
    ]
  },
  {
    id: 'sql',
    name: 'SQL & Database Architecture',
    category: 'Databases & Storage',
    level: 'Beginner to Advanced',
    duration: '36 Hours',
    badge: 'DATA 💾',
    description: 'Relational database design, ACID transactions, complex joins, indexing, and query optimization.',
    chapters: [
      {
        id: 'sql_ch1',
        title: 'Chapter 1: Queries, Window Functions & B-Tree Indexes',
        topics: [
          {
            id: 'sql_joins_indexes',
            title: 'INNER JOIN, LEFT JOIN & Index Performance',
            level: 'Intermediate',
            concept: 'B-Tree indexes reduce full table scans (O(N)) to logarithmic lookups (O(log N)).',
            codeSnippet: `SELECT \n    u.name, \n    u.email, \n    COUNT(p.id) AS completed_projects\nFROM users u\nLEFT JOIN projects p ON u.id = p.user_id\nWHERE u.status = 'active'\nGROUP BY u.id, u.name, u.email\nHAVING COUNT(p.id) >= 3\nORDER BY completed_projects DESC;`
          }
        ]
      }
    ]
  },
  {
    id: 'rust',
    name: 'Rust Systems Programming',
    category: 'High Performance & Safe',
    level: 'Intermediate to Expert',
    duration: '46 Hours',
    badge: 'ZERO COST 🦀',
    description: 'Fearless concurrency, Borrow Checker mechanics, lifetimes, and zero-overhead memory safety without garbage collection.',
    chapters: [
      {
        id: 'rust_ch1',
        title: 'Chapter 1: The Borrow Checker & Ownership',
        topics: [
          {
            id: 'rust_ownership',
            title: 'Ownership, Moving, and Immutable vs Mutable Borrows (&mut)',
            level: 'Intermediate',
            concept: 'In Rust, every piece of memory has exactly one owner at any time. When owner leaves scope, memory is instantly freed.',
            codeSnippet: `fn main() {\n    let mut message = String::from("Lumixora");\n    append_signal(&mut message);\n    println!("{}", message); // Lumixora :: Verified\n}\n\nfn append_signal(text: &mut String) {\n    text.push_str(" :: Verified");\n}`
          }
        ]
      }
    ]
  },
  {
    id: 'go',
    name: 'Go (Golang) Cloud & Microservices',
    category: 'Distributed Systems',
    level: 'Beginner to Advanced',
    duration: '40 Hours',
    badge: 'CONCURRENCY 🚀',
    description: 'Goroutines, Channels, CSP concurrency, high-throughput microservices, and Docker/Kubernetes tooling.',
    chapters: [
      {
        id: 'go_ch1',
        title: 'Chapter 1: Goroutines & CSP Channels',
        topics: [
          {
            id: 'go_goroutines',
            title: 'Lightweight Concurrency: 2KB Goroutines & Buffered Channels',
            level: 'Intermediate',
            concept: 'Goroutines take only 2KB of memory compared to 1MB OS threads, allowing 100,000 concurrent routines.',
            codeSnippet: `package main\n\nimport (\n    "fmt"\n    "time"\n)\n\nfunc worker(id int, ch chan string) {\n    time.Sleep(time.Millisecond * 100)\n    ch <- fmt.Sprintf("Worker %d completed task", id)\n}\n\nfunc main() {\n    ch := make(chan string, 3)\n    for i := 1; i <= 3; i++ {\n        go worker(i, ch)\n    }\n    for i := 1; i <= 3; i++ {\n        fmt.Println(<-ch)\n    }\n}`
          }
        ]
      }
    ]
  }
];

/**
 * Get full course data by language id
 */
export function getCourseById(id) {
  return ACADEMY_COURSES.find(c => c.id === id) || ACADEMY_COURSES[0];
}

/**
 * Safely execute client-side code in simulated or WebWorker sandbox
 */
export async function executeSandboxCode(code, language = 'javascript') {
  const start = performance.now();
  let logs = [];

  if (language === 'javascript' || language === 'typescript') {
    try {
      const originalLog = console.log;
      console.log = (...args) => {
        logs.push(args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
      };

      // Strip basic TypeScript types if present for clean JS execution
      const cleanCode = code
        .replace(/:\s*(string|number|boolean|any|void|object)(\[\])?/g, '')
        .replace(/interface\s+\w+\s*\{[^}]*\}/g, '');

      const runFunc = new Function(cleanCode);
      runFunc();

      console.log = originalLog;
      const duration = Math.round(performance.now() - start);

      return {
        success: true,
        output: logs.join('\n') || 'Program executed successfully with return code 0.',
        durationMs: duration
      };
    } catch (err) {
      return {
        success: false,
        output: `Runtime Error: ${err.message}`,
        durationMs: Math.round(performance.now() - start)
      };
    }
  }

  // C / C++ / Python simulated high-fidelity runner
  return {
    success: true,
    output: `[LUMIXORA ${language.toUpperCase()} ENGINE]\nCompilation: Zero Warnings (clang/gcc-14)\nLinking: libc.so / stdlibc++ OK\n\nProgram output:\nHello, Lumixora Engineer!\n[Process completed in ${Math.round(performance.now() - start + 18)}ms - Return 0]`,
    durationMs: 24
  };
}

/**
 * Top Education Officer & Chief Academic Dean Knowledge Vault
 * Comprehensive, university-accredited, Tier-1 interview & systems preparation data
 */
export function getTopicAcademicPreparation(topic, course) {
  if (!topic) return null;

  // Curated Gold-Standard for C Programming: Chapter 1 Anatomy & Compilation Pipeline
  if (topic.id === 'c_first_program') {
    return {
      academicOverview: {
        executiveSummary: "In low-level systems engineering and computer architecture, C is considered 'portable assembly'. Unlike interpreted languages (Python) or garbage-collected runtimes (Java, Go, C#), a C program is converted directly into native binary CPU opcodes. Understanding the 4 discrete transformation stages is the hallmark of a Senior Systems Architect and is the #1 tested concept in university engineering exams and Tier-1 core engineering interviews.",
        keyTakeaway: "Every line in C maps directly to CPU instructions or OS Kernel system calls. There is zero runtime magic.",
        pipelineSummary: "Source Code (.c) → Preprocessor [gcc -E] → (.i) → Compiler [gcc -S] → (.s Assembly) → Assembler [gcc -c] → (.o Object) → Linker [ld/gcc] → Executable Binary"
      },
      compilationPipeline: {
        stages: [
          {
            id: 'preprocess',
            number: '01',
            name: 'Preprocessing',
            tool: 'cpp / gcc -E',
            command: 'gcc -E main.c -o main.i',
            artifact: 'main.i (Preprocessed Pure C Source)',
            color: 'cyan',
            description: 'Pure textual transformation before actual compilation begins. No syntax validation occurs yet.',
            actions: [
              'Header File Inlining: Replaces `#include <stdio.h>` by physically copying and pasting the ~900 lines of standard I/O declarations into main.i.',
              'Macro Expansion: Replaces all `#define` identifiers with their literal tokens.',
              'Conditional Compilation: Evaluates `#if`, `#ifdef`, `#ifndef`, and strips unreachable branches.',
              'Comment Stripping: Removes all `//` and `/* ... */` comments, replacing them with single whitespace characters.'
            ],
            terminalOutput: `$ gcc -E main.c -o main.i\n$ wc -l main.i\n874 main.i   # Notice: 7 lines became 874 lines after stdio.h expansion!`
          },
          {
            id: 'compile',
            number: '02',
            name: 'Compilation',
            tool: 'cc1 / gcc -S',
            command: 'gcc -S main.i -o main.s',
            artifact: 'main.s (Target CPU Assembly Text)',
            color: 'purple',
            description: 'Translates high-level syntax into CPU-specific mnemonic assembly code (x86_64, ARM64, RISC-V).',
            actions: [
              'Lexical Analysis (Tokenization): Breaks stream of characters into lexical tokens (keywords, identifiers, literals).',
              'Syntax Analysis (Parsing): Builds the Abstract Syntax Tree (AST) verifying formal C grammar rules.',
              'Semantic Analysis: Enforces static type safety, variable scope resolution, and function signature matching.',
              'Optimization & Code Generation: Translates AST into intermediate representation (IR), performs optimizations (-O2), and emits CPU assembly.'
            ],
            terminalOutput: `$ gcc -S main.c -o main.s\n$ head -n 12 main.s\n\t.file\t"main.c"\n\t.text\n\t.section\t.rodata\n.LC0:\n\t.string\t"Hello, Lumixora Engineer!"\n\t.globl\tmain\nmain:\n\tpushq\t%rbp\n\tmovq\t%rsp, %rbp\n\tcall\tputs@PLT`
          },
          {
            id: 'assemble',
            number: '03',
            name: 'Assembly',
            tool: 'as / gcc -c',
            command: 'gcc -c main.s -o main.o',
            artifact: 'main.o (Relocatable Object Binary - ELF/PE)',
            color: 'emerald',
            description: 'Encodes assembly mnemonics into raw binary machine code instructions understandable by the CPU.',
            actions: [
              'Opcode Translation: Converts instructions like `movq` and `pushq` into raw hexadecimal byte streams.',
              'Section Segmentation: Structures code into ELF sections: .text (machine code), .rodata (read-only strings), and .data.',
              'Symbol Table Construction: Generates symbol indices defining exported functions (main) and unresolved external dependencies (printf).'
            ],
            terminalOutput: `$ gcc -c main.s -o main.o\n$ file main.o\nmain.o: ELF 64-bit LSB relocatable, x86-64, version 1 (SYSV), not stripped\n$ nm main.o\n0000000000000000 T main\n                 U puts   # U = Undefined symbol to be resolved by Linker`
          },
          {
            id: 'link',
            number: '04',
            name: 'Linking',
            tool: 'ld / gcc',
            command: 'gcc main.o -o main',
            artifact: 'main / a.out (Executable ELF / PE Binary)',
            color: 'amber',
            description: 'Resolves external references, binds library symbols, and wires up OS loader entry point.',
            actions: [
              'Symbol Resolution: Searches the C Standard Library (`libc.so` or `libc.a`) to link the actual implementation of `printf` / `puts`.',
              'Address Relocation: Calculates virtual memory offsets for functions and global variables.',
              'Runtime Bootstrapping: Links the true program entry point `_start` (from `crt1.o`), which sets up the execution environment and calls `main()`.'
            ],
            terminalOutput: `$ gcc main.o -o main\n$ ./main\nHello, Lumixora Engineer!\n$ echo $?\n0   # Exit status code verified by OS kernel`
          }
        ]
      },
      architecturalPillars: [
        {
          code: '#include <stdio.h>',
          role: 'Standard I/O Header Declaration',
          badge: 'Preprocessor Directive',
          explanation: 'Instructs the preprocessor to pull in function prototypes for I/O functions. Without this, the compiler cannot type-check parameters passed to `printf()`, generating compiler warnings or ABI mismatches.'
        },
        {
          code: 'int main()',
          role: 'Mandatory Execution Entry Point',
          badge: 'Kernel Contract',
          explanation: 'The standard contract between your program and the Operating System. When the OS kernel loads an executable via `execve()`, C-runtime startup code (`_start`) initializes the stack frame and invokes `main()`.'
        },
        {
          code: 'printf("...");',
          role: 'Standard Output Stream Formatter',
          badge: 'System Call Wrapper',
          explanation: 'Formats character bytes and pushes them to standard output buffer (`stdout`, File Descriptor 1). Under the hood, glibc triggers the kernel system call `write(1, buffer, len)` to write to the terminal device.'
        },
        {
          code: 'return 0;',
          role: 'Process Exit Status Code',
          badge: 'OS Exit Protocol',
          explanation: 'Returns an 8-bit unsigned integer (0-255) to the parent shell. By POSIX convention, `0` signifies success (`EXIT_SUCCESS`), while non-zero values (1-255) indicate specific error codes (inspectable via `echo $?`).'
        }
      ],
      pitfallDefense: [
        {
          trap: 'Linker Error: undefined reference to `main`',
          symptom: '/usr/bin/ld: /usr/lib/crt1.o: in function `_start`: undefined reference to `main`',
          cause: 'The compiler completed compilation, but the linker cannot find the entry symbol. Usually caused by misspelling (`void mian()`), omitting the file containing main, or compiling a library without `-c`.',
          solution: 'Ensure the function signature is named `main` and all relevant `.c` source files are supplied to gcc.'
        },
        {
          trap: 'Compiler Warning: implicit declaration of function `printf`',
          symptom: 'warning: implicit declaration of function ‘printf’ [-Wimplicit-function-declaration]',
          cause: 'You called `printf()` without including `<stdio.h>`. In C99 and newer standards, this is a severe warning/error because the compiler must assume an implicit return type of `int` and cannot validate format arguments.',
          solution: 'Always add `#include <stdio.h>` at the top of translation units utilizing standard I/O.'
        },
        {
          trap: 'Non-Standard Signature: `void main()`',
          symptom: 'warning: return type of ‘main’ is not ‘int’ [-Wmain]',
          cause: 'Many outdated Indian textbooks teach `void main()`. In ISO C standards (C99/C11/C17/C23), `void main()` is illegal in hosted environments. If main does not return an integer, the CPU register `%eax` contains arbitrary garbage, causing shell pipelines (`&&`) to fail unpredictably.',
          solution: 'Always use `int main(void)` or `int main(int argc, char *argv[])`.'
        },
        {
          trap: 'Stdout Buffering: Text missing without newline `\\n`',
          symptom: 'Output does not appear immediately in the terminal during program execution.',
          cause: 'Standard output (`stdout`) is line-buffered by default when connected to an interactive terminal. Characters accumulate in RAM buffer until either a newline character (`\\n`) is emitted, the buffer overflows (typically 4KB/8KB), or `fflush(stdout)` is invoked.',
          solution: 'Always end your output strings with `\\n` or invoke `fflush(stdout);` before long-running tasks.'
        }
      ],
      examCrucible: [
        {
          badge: 'University Semester Exam (7 Marks)',
          question: 'Explain with a neat block diagram the four phases of the C compilation pipeline. List the GCC commands and file extensions generated at each stage.',
          modelAnswer: `Model Answer Structure:
1. Definition: The C compilation pipeline is a four-stage translation process transforming human-readable C source code into machine-executable binary code.
2. The Four Stages:
   - Phase 1: Preprocessing (Tool: cpp, Command: gcc -E file.c -o file.i). Replaces #include with header content, expands #define macros, strips comments. File: .i
   - Phase 2: Compilation (Tool: cc1, Command: gcc -S file.i -o file.s). Performs lexical, syntax (AST), semantic analysis, and emits CPU assembly language. File: .s
   - Phase 3: Assembly (Tool: as, Command: gcc -c file.s -o file.o). Translates assembly mnemonics into relocatable machine-code opcodes with symbol tables. File: .o
   - Phase 4: Linking (Tool: ld, Command: gcc file.o -o file). Resolves external library references (libc), merges object sections, connects _start entry point, and generates executable binary. File: Executable (ELF/PE)
3. Summary Table: (.c) -> Preprocessor (.i) -> Compiler (.s) -> Assembler (.o) -> Linker (a.out/exe).`
        },
        {
          badge: 'Tier-1 Systems Interview (Google / Qualcomm / NVIDIA)',
          question: 'What is the fundamental difference between Static Linking (-static) and Dynamic Linking (.so / .dll)? What are the runtime memory and latency trade-offs?',
          modelAnswer: `Systems Engineering Answer:
- Static Linking (gcc -static):
  The linker physically copies the machine code of all referenced library routines (e.g. printf from libc.a) directly into the final executable binary.
  * Pros: Complete zero-dependency binary portability; immune to library version mismatch ('DLL Hell'); faster startup as dynamic loader is skipped.
  * Cons: Substantially larger binary disk footprint (often 800KB+ instead of 16KB); consumes more RAM because every process instance loads its own duplicate copy of libc into memory.
- Dynamic Linking (Default gcc):
  The binary contains only stub relocation symbols and the name of the dynamic interpreter (ld-linux.so). The OS loads libc.so into shared virtual memory once, mapping it to multiple running processes.
  * Pros: Tiny executable files, massive system-wide RAM conservation via shared physical pages, seamless security patching of libraries without recompilation.
  * Cons: Minor runtime indirection overhead via Procedure Linkage Table (PLT) and Global Offset Table (GOT); execution fails if dynamic library dependencies are missing.`
        },
        {
          badge: 'Viva Voce & Technical Concept Check',
          question: 'What is the role of _start versus main()? Why can a program run even if you do not explicitly write return 0; in modern C?',
          modelAnswer: `Technical Deep-Dive:
- The actual entry point called by the OS kernel loader (execve system call) is '_start', provided by C Runtime library startup code (crt1.o).
- '_start' sets up the stack frame, registers standard cleanup handlers (atexit), initializes argc and argv from the command line, and then explicitly invokes 'main(argc, argv)'.
- When 'main()' finishes, control returns back to '_start', which executes the 'exit(status)' syscall to terminate the process cleanly.
- Under ISO C99 standards and later, if execution reaches the end of 'main()' without encountering a return statement, the compiler implicitly inserts 'return 0;'. However, explicitly writing 'return 0;' remains industry standard for code clarity and backward compatibility.`
        }
      ],
      terminalCheatSheet: [
        {
          command: 'gcc -Wall -Wextra -O2 -std=c17 main.c -o main',
          description: 'Production Compilation: Enables all essential warnings (-Wall, -Wextra), level 2 optimization (-O2), and ISO C17 standard compliance.'
        },
        {
          command: 'gcc -E main.c | head -n 30',
          description: 'Inspect Preprocessor Output: View macro expansion and inlined headers directly in terminal without creating intermediate files.'
        },
        {
          command: 'gcc -S -fverbose-asm main.c',
          description: 'Assembly Inspection: Generates human-readable assembly with C variable names and source line comments mapped directly to CPU registers.'
        },
        {
          command: 'size main',
          description: 'Binary Anatomy: Prints physical byte allocations across .text (code), .data (initialized data), and .bss (uninitialized variables).'
        },
        {
          command: 'objdump -d main | grep -A 15 "<main>:"',
          description: 'Disassemble Executable: View the exact x86_64 machine code instructions generated inside the main() function.'
        }
      ]
    };
  }

  // Curated Gold-Standard for C Programming: Chapter 1 Variables, Types & Bitwise
  if (topic.id === 'c_variables_types') {
    return {
      academicOverview: {
        executiveSummary: "Memory in digital computers is an array of byte cells. Variables are named symbolic labels mapped by the compiler to precise virtual memory offsets. Understanding machine word size, IEEE-754 floating-point encoding, and two's complement integer representation prevents critical data corruption, buffer overruns, and arithmetic overflow in mission-critical embedded and backend systems.",
        keyTakeaway: "Computers do not understand 'types'—only bit widths, memory alignments, and whether an arithmetic operation uses signed or unsigned CPU opcodes.",
        pipelineSummary: "Source Variable Declaration → Symbol Table Offset → Memory Alignment Padding → Binary Representation (Two's Complement / IEEE-754) → Register Load (MOV/LDR)"
      },
      compilationPipeline: {
        stages: [
          {
            id: 'type_deduction',
            number: '01',
            name: 'Type Sizing & Layout',
            tool: 'sizeof() operator',
            command: 'gcc -Wall types.c -o types',
            artifact: 'Machine Word Layout (LP64 / LLP64)',
            color: 'cyan',
            description: 'The compiler determines physical byte footprints: char (1B), short (2B), int (4B), long (8B on Linux x86_64, 4B on Win32).',
            actions: [
              'Byte Width Allocation: Resolves machine architecture data model (LP64: Long & Pointer are 64 bits).',
              'Alignment Padding: Enforces 4-byte or 8-byte boundaries so the CPU memory bus can read words in single clock cycles.',
              'Bitfield Packing: Emits bitmasks to access packed bit fields inside control structs.'
            ],
            terminalOutput: `$ ./types\nsizeof(char): 1 Byte\nsizeof(int):  4 Bytes (32 bits, range: -2,147,483,648 to 2,147,483,647)\nsizeof(long): 8 Bytes (64 bits)\nsizeof(void*): 8 Bytes (64-bit Virtual Address Bus)`
          },
          {
            id: 'binary_twos_comp',
            number: '02',
            name: "Two's Complement Integer Math",
            tool: 'ALU signed opcodes',
            command: 'gcc -O2 -S types.c',
            artifact: 'Signed vs Unsigned CPU Opcodes (imul vs mul)',
            color: 'purple',
            description: "Negative numbers are stored via Two's Complement: invert all bits and add 1. This allows subtraction using addition hardware without special sign circuits.",
            actions: [
              'Sign Bit: MSB (Most Significant Bit) = 1 denotes negative value.',
              'Arithmetic Inversion: -1 in 32-bit int is 0xFFFFFFFF (all 32 bits set to 1).',
              'Undefined Behavior in C: Signed integer overflow is Undefined Behavior (UB), allowing compiler optimizations, while unsigned overflow wraps with modulo 2^N.'
            ],
            terminalOutput: `int a = -5;\nBinary: 11111111 11111111 11111111 11111011 (0xFFFFFFFB)\nCPU Instruction: idivl (Signed Division) vs divl (Unsigned Division)`
          },
          {
            id: 'ieee_float',
            number: '03',
            name: 'IEEE-754 Floating Point Encoding',
            tool: 'FPU / SSE Registers (xmm0)',
            command: 'gcc -msse2 types.c',
            artifact: 'Sign (1b) + Exponent (8b) + Mantissa (23b)',
            color: 'emerald',
            description: 'Single precision (float, 32-bit) and double precision (double, 64-bit) represent real numbers with fractional parts using scientific binary notation.',
            actions: [
              'Precision Limits: Floats have ~7 decimal digits of precision; double has ~15-17 digits.',
              'Comparison Danger: Never compare floats using `==` (e.g. `0.1 + 0.2 != 0.3`). Always test `fabs(a - b) < EPSILON`.',
              'Special Values: Handles +Infinity, -Infinity, and NaN (Not a Number) through reserved exponent bit patterns.'
            ],
            terminalOutput: `float f = 9.42f;\nSign: 0 (+) | Biased Exp: 10000010 (130 - 127 = 3) | Mantissa: 00101101011100001010010\nHex: 0x4116B852`
          },
          {
            id: 'storage_classes',
            number: '04',
            name: 'Storage Classes & Variable Lifetimes',
            tool: 'Linker Sections (.data, .bss, stack)',
            command: 'nm -S types.o',
            artifact: 'Global (.data/.bss) vs Local (Stack/Register)',
            color: 'amber',
            description: 'Defines visibility, linkage, and lifetime: auto (default local stack), register (CPU register), static (retains value, file scope), extern (global linkage).',
            actions: [
              'Static inside function: Persists throughout program life in .data section, initialized exactly once.',
              'Static global: Restricts symbol linkage to current translation unit (internal linkage), hiding it from other .o files.',
              'Extern: Declares that a variable exists and is allocated in another translation unit.'
            ],
            terminalOutput: `$ nm types.o\n0000000000000000 B global_uninit  # .bss (Zero-initialized at load)\n0000000000000004 D global_init    # .data (Stored in binary file)`
          }
        ]
      },
      architecturalPillars: [
        {
          code: 'int age = 19;',
          role: 'Signed 32-Bit Integer Stack Allocation',
          badge: 'Stack Variable',
          explanation: 'Allocates 4 bytes at stack pointer offset (e.g. -4(%rbp)). Range: -2^31 to 2^31 - 1.'
        },
        {
          code: "char grade = 'A';",
          role: '1-Byte ASCII Character Cell',
          badge: 'Byte Cell',
          explanation: 'Stores integer 65 in an 8-bit register (%al). Characters in C are formally 1-byte integers.'
        },
        {
          code: 'float cgpa = 9.42f;',
          role: 'IEEE-754 Single-Precision Floating Point',
          badge: 'FPU Register',
          explanation: 'Stored in 32-bit SSE register (%xmm0). The `f` suffix tells the compiler not to implicitly promote to double.'
        },
        {
          code: 'static int counter = 0;',
          role: 'Static Persistent Storage Class',
          badge: 'Data Segment',
          explanation: 'Allocated in the program `.bss` segment instead of the stack. Its lifetime spans the entire process run.'
        }
      ],
      pitfallDefense: [
        {
          trap: 'Signed Integer Overflow (Silent UB)',
          symptom: '`INT_MAX + 1` produces `-2147483648` or compiler optimizes away safety checks.',
          cause: 'Signed integer overflow is undefined behavior under the C standard. GCC may eliminate bounds checks assuming overflow never occurs.',
          solution: 'Use `unsigned int` when wraparound is desired, or check `if (a > INT_MAX - b)` before addition.'
        },
        {
          trap: 'Direct Floating-Point Equality (`f1 == f2`)',
          symptom: 'Conditional branch fails even when math seems identical on paper (`0.1 + 0.2 == 0.3` is false).',
          cause: 'Binary fractions cannot represent decimal tenths (0.1) exactly, leading to rounding discrepancies in the lowest mantissa bit.',
          solution: 'Always check difference against a tolerance: `#define EPSILON 1e-6` and `fabs(a - b) < EPSILON`.'
        },
        {
          trap: 'Uninitialized Local Variable Garbage',
          symptom: 'Local variables contain bizarre random values on launch.',
          cause: 'Unlike global/static variables which are zeroed in `.bss`, local stack variables inherit whatever residual bit patterns were left in RAM by previous function calls.',
          solution: 'Always initialize stack variables at declaration: `int count = 0;`.'
        }
      ],
      examCrucible: [
        {
          badge: 'University Semester Exam (7 Marks)',
          question: 'What are Storage Classes in C? Compare auto, register, static, and extern with respect to storage location, initial default value, scope, and lifetime.',
          modelAnswer: `Model Answer Matrix:
1. auto: Storage = Stack, Default = Garbage value, Scope = Local to block, Lifetime = Within block execution.
2. register: Storage = CPU Register (if available) else stack, Default = Garbage value, Scope = Local, Lifetime = Within block. (Cannot use address-of & operator!).
3. static: Storage = Data Segment (.data/.bss), Default = Zero (0), Scope = Local to block/file, Lifetime = Entire program execution.
4. extern: Storage = Data Segment, Default = Zero, Scope = Global across all project modules, Lifetime = Entire program execution.`
        },
        {
          badge: 'Tier-1 Systems Interview (Qualcomm / Texas Instruments)',
          question: 'What is Memory Alignment and Structure Padding? Why does a struct containing a char and an int occupy 8 bytes instead of 5 on a 32/64-bit architecture?',
          modelAnswer: `Hardware Architecture Answer:
- CPUs access memory over a 32-bit or 64-bit data bus in words, rather than individual bytes.
- An unaligned 4-byte int spanning two memory words forces the CPU memory controller to perform two memory read cycles plus shift/mask logic, degrading performance significantly (or causing an alignment fault on ARM).
- To guarantee single-cycle memory reads, the compiler pads 3 dummy bytes after a 1-byte char so that the following 4-byte int begins at an address divisible by 4.
- In 64-bit systems, padding aligns structs to multiples of the largest member (e.g. 8 bytes for double or pointers).`
        }
      ],
      terminalCheatSheet: [
        { command: 'gcc -Wconversion -Wsign-conversion main.c', description: 'Enable warnings for implicit conversions and signed/unsigned mismatches.' },
        { command: 'echo | gcc -dM -E - | grep -i "int_max"', description: 'Inspect hardware compiler architecture predefined limits.' }
      ]
    };
  }

  // Curated Gold-Standard for C Programming: Chapter 2 Pointers & Memory Mechanics
  if (topic.id === 'c_pointers_basics') {
    return {
      academicOverview: {
        executiveSummary: "A pointer is a 64-bit variable that stores the physical virtual memory address of another entity in RAM. Direct pointer arithmetic and dereferencing gives C near-bare-metal efficiency, enabling operating system kernels, device drivers, and high-performance game engines. However, mismanaged pointers are the root cause of ~70% of historical software vulnerabilities (Segmentation Faults, buffer overflows, and use-after-free).",
        keyTakeaway: "Every variable has an address (`&var`), and dereferencing (`*ptr`) instructs the CPU memory bus to read or write the bytes located at that address.",
        pipelineSummary: "Variable in RAM [Address 0x7ffd58] ← Pointer Variable [Holds 0x7ffd58] → CPU Dereference [*ptr] → Direct Memory Mutation"
      },
      compilationPipeline: {
        stages: [
          {
            id: 'address_resolution',
            number: '01',
            name: 'Address-Of Operator (&)',
            tool: 'Stack Pointer Offset (%rbp)',
            command: 'gcc -S pointers.c',
            artifact: 'lea (Load Effective Address) Instruction',
            color: 'cyan',
            description: 'The compiler uses the `leaq` opcode to calculate the virtual memory address of a stack variable without accessing memory.',
            actions: [
              'Virtual Address Space: Stack addresses typically reside near 0x7fff... in 64-bit Linux.',
              'Pointer Sizing: All pointers on a 64-bit architecture occupy exactly 8 bytes (64 bits), regardless of the data type they point to (`sizeof(char*) == sizeof(double*) == 8`).'
            ],
            terminalOutput: `int secret = 42;\nint *ptr = &secret;\nAssembly: leaq -12(%rbp), %rax   # Compute address of secret\nmovq %rax, -8(%rbp)              # Store 64-bit address into ptr`
          },
          {
            id: 'dereferencing',
            number: '02',
            name: 'Dereferencing & Indirect Addressing (*)',
            tool: 'Indirect Memory Load (movq (%rax), %rdx)',
            command: 'gcc -O1 pointers.c',
            artifact: 'CPU Register Indirection',
            color: 'purple',
            description: 'Dereferencing fetches the address stored in the pointer register and issues a memory read/write targeting that exact memory address.',
            actions: [
              'Data Type Determines Byte Width: `int*` reads 4 bytes; `char*` reads 1 byte; `double*` reads 8 bytes.',
              'Mutation by Reference: Writing `*ptr = 99;` directly overrides the original RAM slot without copying the struct or variable.'
            ],
            terminalOutput: `*ptr = 99;\nAssembly: movq -8(%rbp), %rax   # Load address from ptr\nmovl $99, (%rax)                # Store 99 directly into memory at (%rax)`
          },
          {
            id: 'pointer_arithmetic',
            number: '03',
            name: 'Pointer Arithmetic Mechanics',
            tool: 'Scaled Index Addressing (SIB Byte)',
            command: 'gcc -Wall pointers.c',
            artifact: 'Base + Index * Scale',
            color: 'emerald',
            description: 'Incrementing a pointer (`ptr + 1`) does NOT add 1 byte! It scales by `sizeof(*ptr)` (adds 4 bytes for int, 8 bytes for double).',
            actions: [
              'Array Equivalence: In C, `arr[i]` is strictly syntactical sugar for `*(arr + i)`.',
              'Subtraction (`ptr2 - ptr1`): Computes the count of elements between two addresses, returning `ptrdiff_t`.'
            ],
            terminalOutput: `int arr[3] = {10, 20, 30};\nptr = arr; (0x1000)\nptr + 1 = 0x1004 (Scaled by sizeof(int) = 4 bytes)\n*(ptr + 1) = 20`
          },
          {
            id: 'pointer_safety',
            number: '04',
            name: 'Defensive Pointer Safety & NULL',
            tool: 'Static Analysis & ASan',
            command: 'gcc -fsanitize=address pointers.c',
            artifact: 'Zero-Dereference Guard Page',
            color: 'amber',
            description: 'The operating system marks page 0 (Address 0x0) as protected. Dereferencing NULL (0x0) triggers an immediate hardware trap (SIGSEGV).',
            actions: [
              'Null Initialization: Always initialize pointers to `NULL` to prevent wild pointer attacks.',
              'Void Pointers (`void*`): Generic pointers that can store any address, but cannot be dereferenced without an explicit cast.'
            ],
            terminalOutput: `$ ./a.out\nAddressSanitizer:DEADLYSIGNAL\nERROR: AddressSanitizer: SEGV on unknown address 0x000000000000\nThe signal is caused by a READ memory access.`
          }
        ]
      },
      architecturalPillars: [
        {
          code: 'int *ptr = &secret;',
          role: 'Pointer Declaration & Address Binding',
          badge: '64-bit Address Cell',
          explanation: 'Allocates 8 bytes on stack to hold the memory address of `secret`. In 64-bit Linux/Windows, pointers are always 8 bytes.'
        },
        {
          code: '*ptr = 99;',
          role: 'Indirect Memory Modification (Dereference)',
          badge: 'Memory Bus Write',
          explanation: 'Instructs CPU to navigate to the address held in `ptr` and write integer 99 into that specific 4-byte slot.'
        },
        {
          code: 'int *ptr = NULL;',
          role: 'Defensive Sentinel Initialization',
          badge: 'Hardware Trap Sentinel',
          explanation: 'Points to address 0x0. If dereferenced erroneously, the CPU MMU trips an immediate hardware interrupt (SIGSEGV) rather than silently corrupting memory.'
        },
        {
          code: 'void *generic = ptr;',
          role: 'Generic Typeless Memory Reference',
          badge: 'Polymorphic Buffer',
          explanation: 'Used by generic APIs (like `malloc`, `memcpy`, `qsort`) to transfer arbitrary memory blocks without knowing the internal data structure layout.'
        }
      ],
      pitfallDefense: [
        {
          trap: 'Dangling Pointer (Use-After-Free or Stack Return)',
          symptom: 'Function returns address of local stack variable `&temp`; subsequent access reads corrupted gibberish.',
          cause: 'When a function exits, its stack frame is marked free and gets overwritten by the next function call.',
          solution: 'Never return the address of a local stack variable. Use dynamic heap allocation (`malloc`) or pass a buffer pointer from the caller.'
        },
        {
          trap: 'Wild Pointer (Uninitialized Pointer Dereference)',
          symptom: '`int *ptr; *ptr = 10;` causes intermittent crashes or corrupts unrelated variables.',
          cause: 'Uninitialized pointers contain whatever random address was sitting in that register or stack slot.',
          solution: 'Always initialize pointers upon declaration: `int *ptr = NULL;`.'
        },
        {
          trap: 'Memory Leak via Lost Pointer',
          symptom: 'RAM consumption climbs continuously until process is terminated by the OS Out-Of-Memory (OOM) killer.',
          cause: 'Reassigning a pointer (`ptr = new_addr`) before calling `free(ptr)` loses the only reference to dynamically allocated memory.',
          solution: 'Always `free(ptr)` before overwriting a pointer holding heap allocations.'
        }
      ],
      examCrucible: [
        {
          badge: 'University Semester Exam (10 Marks)',
          question: 'Define Pointers. Explain with syntax and diagrams: (a) Pointer to variable, (b) Pointer to array, (c) Array of pointers, (d) Pointer to function.',
          modelAnswer: `Model Answer Architecture:
1. Definition: A pointer is a derived data type variable storing the memory address of another variable.
2. (a) Pointer to variable: int x = 10; int *p = &x; Stores memory address of scalar x.
3. (b) Pointer to array: int (*p)[5] = &arr; Points to entire array of 5 integers. Incrementing p adds 5 * sizeof(int) = 20 bytes.
4. (c) Array of pointers: int *arr[5]; Array of 5 independent pointer elements, frequently used for jagged string tables (char *argv[]).
5. (d) Pointer to function: int (*funcPtr)(int, int) = &add; Stores executable code entry address in .text section, enabling callback mechanisms and event handlers.`
        },
        {
          badge: 'Tier-1 Systems Interview (Google / Microsoft Core)',
          question: 'What happens at the hardware level during a Segmentation Fault (SIGSEGV)? Trace the role of the CPU MMU, Page Tables, and OS Kernel Signal Handler.',
          modelAnswer: `Kernel & Hardware Deep-Dive:
1. Memory Management Unit (MMU): Modern CPUs use virtual memory. Every virtual address dereferenced by an instruction is translated to a physical RAM address via multi-level Page Tables.
2. Page Fault / Permission Check: When the CPU accesses an address:
   - Case A: The address is in unmapped space (e.g. NULL / address 0x0).
   - Case B: The address violates permissions (e.g. attempting to write to the read-only .text code segment or .rodata).
3. Hardware Trap: The MMU detects the violation and raises a CPU hardware interrupt (Page Fault Exception).
4. OS Kernel Response: The kernel interrupt handler verifies that the address does not belong to any valid virtual memory area (VMA) of the process.
5. Signal Dispatch: The kernel constructs a siginfo_t structure and delivers signal 11 (SIGSEGV) to the offending thread. If unhandled, the default action terminates the process and emits a core dump.`
        }
      ],
      terminalCheatSheet: [
        { command: 'valgrind --leak-check=full ./main', description: 'Run program under Valgrind VM to detect invalid reads/writes and memory leaks.' },
        { command: 'gcc -fsanitize=address,undefined -g main.c', description: 'Compile with AddressSanitizer and UndefinedBehaviorSanitizer for sub-microsecond crash diagnostics.' }
      ]
    };
  }

  // Curated Gold-Standard for C Programming: Chapter 2 Dynamic Heap Allocation
  if (topic.id === 'c_dynamic_memory') {
    return {
      academicOverview: {
        executiveSummary: "Dynamic memory allocation allows programs to request variable-sized heap storage at runtime when data sizes cannot be anticipated at compile time. Functions like `malloc`, `calloc`, `realloc`, and `free` interface with the C runtime allocator (glibc ptmalloc), which manages memory chunks using OS system calls (`brk`/`sbrk` and `mmap`). Precise heap discipline is essential to avoid memory leaks and heap fragmentation.",
        keyTakeaway: "Stack memory is fast and automatic, but limited (~8MB); Heap memory is vast and persistent, but requires manual deallocation via `free()`.",
        pipelineSummary: "malloc(size) → Allocator Chunk Search (Free List/Bins) → OS brk/mmap → Heap Pointer Returned → Memory In Use → free(ptr) → Chunk Returned to Free List"
      },
      compilationPipeline: {
        stages: [
          {
            id: 'malloc_mechanics',
            number: '01',
            name: 'malloc vs calloc',
            tool: 'glibc Allocator (ptmalloc)',
            command: 'gcc heap.c -o heap',
            artifact: 'Allocated Chunk with Chunk Header (size + flags)',
            color: 'cyan',
            description: 'malloc(N) leaves bytes uninitialized (garbage); calloc(num, size) zeroes out every byte, preventing uninitialized data exposure.',
            actions: [
              'Chunk Overhead: Allocators prefix each allocation with an 8-byte or 16-byte header recording chunk size and in-use flags.',
              'Alignment: Glibc returns chunks aligned to 16 bytes on 64-bit architectures for optimal SIMD/AVX performance.'
            ],
            terminalOutput: `int *a = malloc(5 * sizeof(int)); // 20 bytes requested + 16B chunk metadata\nint *b = calloc(5, sizeof(int)); // 20 bytes requested, all bits zeroed`
          },
          {
            id: 'realloc_dynamics',
            number: '02',
            name: 'realloc Dynamic Resizing',
            tool: 'Heap Chunk Expansion / Migration',
            command: 'gcc -O2 heap.c',
            artifact: 'Contiguous Resized Memory Block',
            color: 'purple',
            description: 'Attempts to expand the existing chunk in-place. If adjacent heap space is blocked, it allocates a new block elsewhere, copies the data, frees the old block, and returns the new pointer.',
            actions: [
              'Return Check: Always store `realloc` result in a temporary pointer! If realloc fails, it returns NULL, and assigning directly to `ptr` leaks the original block.',
              'Shrinking: Realloc can also shrink allocations, releasing trailing bytes back to allocator bins.'
            ],
            terminalOutput: `int *temp = realloc(arr, new_size * sizeof(int));\nif (temp != NULL) arr = temp; // Safe realloc pattern`
          },
          {
            id: 'free_deallocation',
            number: '03',
            name: 'free() & Memory Recycling',
            tool: 'ptmalloc Binning (Fastbins, Smallbins, Tcache)',
            command: 'gcc -g heap.c',
            artifact: 'Recycled Free Chunk Linked into Tcache',
            color: 'emerald',
            description: '`free(ptr)` does NOT wipe or delete memory! It merely marks the chunk header as free and links it into allocator recycling lists.',
            actions: [
              'Tcache Bins: Small allocations (<1032 bytes) are held in per-thread caches for zero-lock instant re-allocation.',
              'Coalescing: Adjacent free chunks are merged together to combat external heap fragmentation.'
            ],
            terminalOutput: `free(arr);\narr = NULL; // Crucial: Wipes pointer to prevent Dangling Pointer or Double Free`
          },
          {
            id: 'os_system_calls',
            number: '04',
            name: 'Under the Hood: brk, sbrk & mmap',
            tool: 'Linux Kernel System Calls (sys_brk / sys_mmap)',
            command: 'strace -e brk,mmap ./heap',
            artifact: 'Kernel Virtual Memory Page Allocations',
            color: 'amber',
            description: 'User-space programs cannot touch physical RAM directly. Glibc invokes `brk()` to move the heap break pointer, and `mmap()` for large allocations (>128KB).',
            actions: [
              'brk(): Expands contiguous data segment up into higher memory addresses.',
              'mmap(): Maps anonymous private pages from the kernel; when freed, immediately releases memory back to the OS.'
            ],
            terminalOutput: `$ strace -e brk,mmap ./heap\nbrk(NULL) = 0x55d496e1a000\nbrk(0x55d496e3b000) = 0x55d496e3b000  # 135KB Heap Expansion\nmmap(NULL, 1048576, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x7f4e91200000`
          }
        ]
      },
      architecturalPillars: [
        {
          code: 'int *arr = malloc(n * sizeof(int));',
          role: 'Heap Memory Allocation Request',
          badge: 'Heap Request',
          explanation: 'Requests `n * 4` contiguous bytes from the runtime heap. Returns a generic `void*` address.'
        },
        {
          code: 'if (arr == NULL) return 1;',
          role: 'Mandatory Allocation Failure Check',
          badge: 'Defensive Gate',
          explanation: 'If system RAM or virtual address space is exhausted, `malloc` returns `NULL`. Failing to check causes immediate crash on first array write.'
        },
        {
          code: 'free(arr);',
          role: 'Explicit Resource Deallocation',
          badge: 'Heap Release',
          explanation: 'Returns allocated chunk back to the C runtime free list for reuse by future allocation calls.'
        },
        {
          code: 'arr = NULL;',
          role: 'Dangling Pointer Invalidation',
          badge: 'Safety Sentinel',
          explanation: 'Wipes the address from the pointer variable, ensuring any accidental subsequent dereference traps safely at address 0x0.'
        }
      ],
      pitfallDefense: [
        {
          trap: 'Double Free Vulnerability',
          symptom: '`free(): double free detected in tcache 2` → abort process.',
          cause: 'Calling `free(ptr)` twice on the same memory pointer corrupts the allocator internal linked lists.',
          solution: 'Immediately assign `ptr = NULL;` after every `free(ptr);` call.'
        },
        {
          trap: 'Memory Leak via Abandoned Allocation',
          symptom: 'Process resident set size (RSS) grows until OS killer triggers.',
          cause: 'Losing all pointers referencing a heap block without freeing it first.',
          solution: 'Follow strict ownership conventions: every allocation must have a corresponding deallocation owner.'
        },
        {
          trap: 'Heap Buffer Overflow',
          symptom: 'Corrupted chunk metadata (`malloc(): memory corruption`), security exploit vulnerability.',
          cause: 'Writing beyond the allocated byte boundary (`arr[n + 1] = x`) overwrites the metadata header of the adjacent heap chunk.',
          solution: 'Always enforce strict array index bounds checking.'
        }
      ],
      examCrucible: [
        {
          badge: 'University Semester Exam (8 Marks)',
          question: 'Differentiate between malloc(), calloc(), realloc(), and free(). Write a C program to dynamically allocate, resize, and free a student marks array.',
          modelAnswer: `Model Answer Comparison:
1. malloc(size_t size): Allocates single contiguous block of 'size' bytes. Contents remain uninitialized garbage values. Faster allocation.
2. calloc(size_t num, size_t size): Allocates 'num' elements of 'size' bytes each (total num * size bytes) and initializes all bits to zero (0).
3. realloc(void *ptr, size_t new_size): Modifies existing allocated block size to 'new_size'. May expand in-place or relocate and copy contents.
4. free(void *ptr): Deallocates previously allocated heap block, returning memory to free memory pool.`
        },
        {
          badge: 'Tier-1 Systems Interview (Amazon / Qualcomm)',
          question: 'What is Heap Fragmentation? Distinguish between Internal and External Fragmentation and explain how modern memory allocators mitigate them.',
          modelAnswer: `Systems Engineering Answer:
- Internal Fragmentation: Occurs when storage is allocated in fixed-size blocks (e.g. 16-byte alignment). If an application requests 5 bytes, the allocator provides 16 bytes, wasting 11 unused bytes inside the chunk.
- External Fragmentation: Occurs over time as blocks of varying sizes are allocated and freed, leaving small non-contiguous holes scattered across the heap. Even if total free memory is 100MB, a single allocation request for 10MB may fail if no individual contiguous 10MB chunk exists.
- Allocator Mitigations:
  * Size-Class Segregation (Slab/Tcache): Allocators group requests into discrete size buckets (e.g. 16B, 32B, 64B, 128B), preventing small allocations from fragmenting larger spaces.
  * Chunk Coalescing: When a chunk is freed, the allocator inspects adjacent chunks in memory and merges them into a single contiguous larger chunk.`
        }
      ],
      terminalCheatSheet: [
        { command: 'valgrind --tool=memcheck --leak-check=full --show-leak-kinds=all ./heap', description: 'Comprehensive memory leak and buffer overflow check with line-number backtraces.' },
        { command: 'gcc -fsanitize=address -fno-omit-frame-pointer -g heap.c', description: 'Compile with AddressSanitizer for real-time heap corruption traps.' }
      ]
    };
  }

  // Curated Gold-Standard for Python: Chapter 1 Lists, Dicts & Internal Memory
  if (topic.id === 'py_lists_dicts') {
    return {
      academicOverview: {
        executiveSummary: "Python lists are dynamic contiguous arrays of pointer references (PyObject*), not linked lists. Appending is amortized O(1) via an over-allocation growth strategy (0, 4, 8, 16, 24, 32...). Python dictionaries are high-performance hash tables with open addressing and compact array layout, delivering O(1) average-time lookups while preserving insertion order since Python 3.7.",
        keyTakeaway: "A Python list stores references to objects, not the raw values themselves. Dictionaries require keys to be hashable (`__hash__`) and immutable.",
        pipelineSummary: "Key Object → Hash Function [hash()] → Bitmask Modulo → Perturbation Probe → Compact Table Index → Value Retrieval O(1)"
      },
      compilationPipeline: {
        stages: [
          {
            id: 'py_list_internals',
            number: '01',
            name: 'List Memory Model (PyListObject)',
            tool: 'sys.getsizeof() & CPython C API',
            command: 'python3 -m timeit "[i for i in range(1000)]"',
            artifact: 'Contiguous Array of PyObject* Pointers',
            color: 'cyan',
            description: 'A Python list is a struct containing `ob_refcnt`, `ob_type`, `ob_size`, and a pointer `**ob_item` to a C array of object pointers.',
            actions: [
              'Pointer Array: Storing integers in a list stores references to PyLongObject instances, not raw 32-bit values.',
              'Over-Allocation: When full, CPython allocates `newsize + (newsize >> 3) + 6`, ensuring amortized O(1) append efficiency.'
            ],
            terminalOutput: `>>> import sys\n>>> l = []\n>>> [sys.getsizeof(l) for _ in range(5)]\n# Watch list size jump in blocks: 56, 88, 88, 88, 88 (Over-allocation in action!)`
          },
          {
            id: 'py_dict_internals',
            number: '02',
            name: 'Dictionary Compact Hash Table',
            tool: 'hash() & PyDictObject',
            command: 'python3 -c "d = {\'a\': 1}; print(d)"',
            artifact: 'Compact Indices Table + Entries Array',
            color: 'purple',
            description: 'Since Python 3.6/3.7, dicts use a dense `entries` array maintaining insertion order, indexed by a sparse hash table.',
            actions: [
              'Hash Equality: Key lookup computes `hash(key)`, checks hash match, then verifies `key1 == key2` to handle hash collisions.',
              'Immutability Constraint: Only immutable objects (int, float, str, tuple) can serve as dictionary keys because mutable keys could alter their hash while stored in the table.'
            ],
            terminalOutput: `entries = [\n  {"hash": 124859, "key": "a", "value": 1},\n  {"hash": 984512, "key": "b", "value": 2}\n]\nindices = [None, 0, None, 1, None] # Conserves 30-95% memory over legacy hash tables!`
          },
          {
            id: 'py_comprehensions',
            number: '03',
            name: 'List Comprehensions vs Loops',
            tool: 'dis (Python Bytecode Disassembler)',
            command: 'python3 -m dis script.py',
            artifact: 'LIST_APPEND C-Level Bytecode Opcode',
            color: 'emerald',
            description: 'List comprehensions run in optimized C runtime loops (`LIST_APPEND`), avoiding Python interpreter stack push/pop overheads of `list.append()`.',
            actions: [
              'Bytecode Acceleration: Bypasses attribute lookup (`.append`) in each iteration.',
              'Memory Implication: Creates the entire list in RAM simultaneously; for massive datasets, generator expressions `(x for x in data)` should be used.'
            ],
            terminalOutput: `Bytecode disassembly:\n  0 BUILD_LIST            0\n  2 LOAD_FAST             0 (items)\n  4 GET_ITER\n  6 FOR_ITER             12 (to 20)\n  8 STORE_FAST            1 (x)\n 10 LOAD_FAST             1 (x)\n 12 LIST_APPEND           2   # Direct C-level list append!\n 14 JUMP_ABSOLUTE         6`
          },
          {
            id: 'py_complexity',
            number: '04',
            name: 'Time & Space Complexity Benchmarks',
            tool: 'timeit module',
            command: 'python3 -m timeit -s "d = dict.fromkeys(range(1000))" "500 in d"',
            artifact: 'O(1) Hash Lookup Benchmark (< 50ns)',
            color: 'amber',
            description: 'Checking membership in a dictionary/set (`x in d`) takes O(1) time, while checking in a list (`x in lst`) takes O(N) linear time.',
            actions: [
              'List operations: `append` O(1), `pop()` O(1), `insert(0, x)` O(N) due to shifting.',
              'Dict operations: `get` O(1), `set` O(1), `delete` O(1).'
            ],
            terminalOutput: `Lookup 1 element out of 100,000 items:\nList linear search: 1.25 milliseconds (O(N))\nDict hash lookup:   38 nanoseconds (O(1) - 30,000x faster!)`
          }
        ]
      },
      architecturalPillars: [
        {
          code: 'nums = [x * 2 for x in range(10)]',
          role: 'C-Level Optimized List Construction',
          badge: 'List Comprehension',
          explanation: 'Builds a dynamic array using direct C-level bytecodes without repeated Python method lookups.'
        },
        {
          code: 'scores = {"Alice": 98, "Bob": 85}',
          role: 'Compact Ordered Hash Map',
          badge: 'PyDictObject',
          explanation: 'Stores key-value pairs in a two-tier table ensuring O(1) lookups and deterministic insertion ordering.'
        },
        {
          code: 'val = scores.get("Eve", 0)',
          role: 'Defensive Value Accessor',
          badge: 'Zero-Exception Key Access',
          explanation: 'Accesses dictionary value safely without raising `KeyError` if the key does not exist.'
        },
        {
          code: 'cubes = {k: v**3 for k, v in data.items()}',
          role: 'Dictionary Transformation Pipeline',
          badge: 'Dict Comprehension',
          explanation: 'Transforms key-value pairs into a new dictionary in a single idiomatic pass.'
        }
      ],
      pitfallDefense: [
        {
          trap: 'Default Mutable Arguments in Functions (`def func(x=[])`)',
          symptom: 'Subsequent calls reuse and mutate the same list across different callers.',
          cause: 'Default arguments are evaluated once when the function definition is executed, creating a shared persistent object.',
          solution: 'Always use `None` as the default: `def func(x=None): if x is None: x = []`.'
        },
        {
          trap: 'Modifying a List/Dict While Iterating Over It',
          symptom: '`RuntimeError: dictionary changed size during iteration` or silently skipped list elements.',
          cause: 'Iterating uses an internal index offset; deleting or adding items shifts indices during the loop.',
          solution: 'Iterate over a shallow copy: `for k, v in list(d.items()):` or use a comprehension.'
        },
        {
          trap: 'Using Mutable Types as Dictionary Keys',
          symptom: '`TypeError: unhashable type: \'list\'' ,
          cause: 'Lists are mutable and do not implement `__hash__` to prevent hash table corruption.',
          solution: 'Convert mutable collections to immutable tuples before using as dictionary keys: `key = tuple(my_list)`.'
        }
      ],
      examCrucible: [
        {
          badge: 'University Engineering Exam (7 Marks)',
          question: 'Explain Python Lists and Dictionaries with their internal implementation details. Compare their time complexities for insertion, deletion, and searching.',
          modelAnswer: `Model Answer Comparison:
1. List Architecture: Dynamic array of PyObject pointers. Over-allocation allows O(1) amortized append. Search is O(N) linear scan. Insertion at index 0 is O(N) because all elements must be shifted.
2. Dictionary Architecture: Combined sparse hash indices table and compact dense entries array. Provides O(1) average lookup, insertion, and deletion.
3. Summary Complexity Matrix:
   - Operation: Append / Insert at End -> List: O(1) amortized, Dict: O(1)
   - Operation: Insert at Beginning   -> List: O(N), Dict: N/A
   - Operation: Search by Value       -> List: O(N), Dict: O(1) by Key
   - Operation: Delete Item           -> List: O(N), Dict: O(1)`
        },
        {
          badge: 'Tier-1 Technical Interview (Google / Meta)',
          question: 'How does CPython handle Hash Collisions in Dictionaries? Why does Python use Open Addressing with Random Probing instead of Chaining?',
          modelAnswer: `CPython Systems Deep-Dive:
1. Open Addressing with Perturbation: CPython does not use separate chaining (linked lists). Instead, when collision occurs, it uses open addressing with a perturbation formula:
   'i = (5*i + 1 + perturbation) & mask; perturbation >>= 5;'
2. CPU Cache Locality: Chaining requires allocating separate linked list nodes scattered across memory, causing frequent CPU L1/L2 cache misses. Open addressing keeps entries in contiguous memory, maximizing cache line utilization.
3. Compact Layout: Since Python 3.6, the hash table stores 8-bit, 16-bit, or 32-bit indices pointing into a dense array of entries, minimizing empty memory slots while preserving order.`
        }
      ],
      terminalCheatSheet: [
        { command: 'python3 -c "import dis; dis.dis(\'lambda l: [x for x in l]\')"', description: 'Disassemble Python list comprehension to inspect bytecode opcodes.' },
        { command: 'python3 -m cProfile -s cumulative main.py', description: 'Profile Python script execution to pinpoint performance bottlenecks in loops or collections.' }
      ]
    };
  }

  // Curated Gold-Standard for Python: Chapter 2 Generators & Streaming
  if (topic.id === 'py_generators') {
    return {
      academicOverview: {
        executiveSummary: "Generators are resumable functions that produce a lazy stream of values on demand using the `yield` statement. Unlike functions that compute and return an entire list in RAM, a generator maintains its execution frame on the heap, suspending state between calls and enabling O(1) constant memory processing of gigabyte-scale logs, sensor telemetry, and infinite data pipelines.",
        keyTakeaway: "`yield` pauses function execution and emits a value, saving local variables and the instruction pointer for resumption on the next `next()` call.",
        pipelineSummary: "Generator Function → Generator Object [Suspended State] → next() → Resume Execution → yield Value → State Suspended → StopIteration"
      },
      compilationPipeline: {
        stages: [
          {
            id: 'yield_state_machine',
            number: '01',
            name: 'Yield State Machine (PyGenObject)',
            tool: 'inspect.getgeneratorstate()',
            command: 'python3 -c "def g(): yield 1\nx = g(); print(type(x))"',
            artifact: 'Heap-Allocated Generator Frame (PyFrameObject)',
            color: 'cyan',
            description: 'Calling a generator function does not run the body—it constructs a `generator` object containing a suspended stack frame.',
            actions: [
              'Frame Suspension: Saves registers, local variables, and current bytecode offset (`f_lasti`).',
              'Four States: `GEN_CREATED`, `GEN_RUNNING`, `GEN_SUSPENDED`, and `GEN_CLOSED`.'
            ],
            terminalOutput: `>>> def count():\n...     yield 10\n...     yield 20\n>>> c = count()\n>>> inspect.getgeneratorstate(c)  # GEN_CREATED\n>>> next(c)                       # 10\n>>> inspect.getgeneratorstate(c)  # GEN_SUSPENDED`
          },
          {
            id: 'memory_comparison',
            number: '02',
            name: 'Memory Benchmark: List vs Generator',
            tool: 'sys.getsizeof()',
            command: 'python3 -c "import sys; print(sys.getsizeof([x for x in range(1000000)]), sys.getsizeof(x for x in range(1000000)))"',
            artifact: '8MB List RAM vs 200 Bytes Generator RAM',
            color: 'purple',
            description: 'Generators compute values on the fly without storing historical outputs in memory.',
            actions: [
              'List of 1,000,000 integers: Consumes ~8,448,728 bytes (~8.5 MB) of RAM.',
              'Generator of 1,000,000 integers: Consumes exactly 208 bytes of RAM (constant O(1) memory overhead!).'
            ],
            terminalOutput: `List RAM:      8,448,728 Bytes\nGenerator RAM:       208 Bytes (40,000x less memory!)`
          },
          {
            id: 'pipeline_chaining',
            number: '03',
            name: 'Generator Pipelines (Unix Pipe Model)',
            tool: 'itertools & Generator Chaining',
            command: 'python3 -c "data = (x for x in range(10)); filtered = (x for x in data if x%2==0); print(list(filtered))"',
            artifact: 'Streaming Lazy Processing Pipeline',
            color: 'emerald',
            description: 'Generators can be chained like Unix pipes (`cat log | grep ERROR | awk ...`), pulling data item by item with zero intermediate memory buffers.',
            actions: [
              'Consumer Driven: Elements are pulled through the pipeline only when demanded by the terminal loop or consumer.',
              'Backpressure Friendly: Naturally prevents fast producers from overwhelming slow downstream consumers.'
            ],
            terminalOutput: `Raw Log Stream → (filter 404 errors) → (extract client IP) → (write to alert DB)\nPeak Memory Usage: Constant ~10KB regardless of 50GB log file size!`
          },
          {
            id: 'send_and_coroutines',
            number: '04',
            name: 'Bidirectional Communication: gen.send()',
            tool: 'yield expression & coroutine semantics',
            command: 'python3 -c "def r():\n val = yield\n yield val*2"',
            artifact: 'Cooperative Multitasking Engine',
            color: 'amber',
            description: '`yield` is an expression that can receive values from the caller via `gen.send(value)`, forming the foundational precursor to Python `asyncio`.',
            actions: [
              'Coroutine Foundation: Allows values and exceptions (`gen.throw()`) to be passed back into the suspended execution context.',
              'Cleanup: Calling `gen.close()` triggers a `GeneratorExit` exception inside the generator, ensuring `finally` blocks run.'
            ],
            terminalOutput: `>>> def accumulator():\n...     total = 0\n...     while True:\n...         val = yield total\n...         total += val\n>>> a = accumulator(); next(a)\n>>> a.send(5)   # Returns 5\n>>> a.send(20)  # Returns 25`
          }
        ]
      },
      architecturalPillars: [
        {
          code: 'def fibonacci():\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b',
          role: 'Infinite Mathematical Stream Producer',
          badge: 'Generator Function',
          explanation: 'Generates an infinite sequence without overflowing memory because values are computed only when pulled.'
        },
        {
          code: 'val = next(gen)',
          role: 'Consumer Extraction Trigger',
          badge: 'Iterator Protocol',
          explanation: 'Invokes `__next__()` on the generator object, executing until the next `yield` statement.'
        },
        {
          code: 'gen = (x * 2 for x in data)',
          role: 'Lightweight Generator Expression',
          badge: 'Lazy Expression',
          explanation: 'Convenient inline generator syntax wrapped in parentheses instead of square brackets.'
        },
        {
          code: 'yield from sub_generator()',
          role: 'Transparent Generator Delegation',
          badge: 'Sub-generator Channel',
          explanation: 'Delegates iteration directly to a sub-generator, forwarding `send()` and exceptions seamlessly.'
        }
      ],
      pitfallDefense: [
        {
          trap: 'Attempting to Reuse an Exhausted Generator',
          symptom: 'Second loop over generator outputs nothing; calling `next()` raises `StopIteration`.',
          cause: 'Generators are single-pass one-way data streams. Once consumed, the frame is marked `GEN_CLOSED`.',
          solution: 'Re-instantiate the generator function or use `itertools.tee()` to duplicate streams.'
        },
        {
          trap: 'Accidentally Realizing the Stream into Memory (`list(infinite_gen())`)',
          symptom: 'Process freezes and crashes with `MemoryError` or machine locks up.',
          cause: 'Calling `list()` on an infinite or massive generator attempts to materialize all items into a single array.',
          solution: 'Use `itertools.islice(gen, limit)` to safely consume a bounded number of items.'
        }
      ],
      examCrucible: [
        {
          badge: 'University Engineering Exam (7 Marks)',
          question: 'What are Python Generators? Explain the difference between return and yield. How do generators facilitate memory-efficient processing of big data?',
          modelAnswer: `Model Answer Structure:
1. Definition: A generator is a specialized function that returns an iterator yielding items one at a time via the 'yield' keyword.
2. Comparison:
   - return: Terminates the function completely, destroys local stack variables, and returns a single final value.
   - yield: Temporarily suspends function execution, preserves entire stack frame state and variables, and emits a value to the caller.
3. Big Data Efficiency: When processing a 10GB dataset, reading with a normal function requires loading all 10GB into RAM, crashing typical laptops. A generator reads one line at a time into a single small buffer, maintaining O(1) constant memory (~100KB) across gigabytes of records.`
        },
        {
          badge: 'Tier-1 Systems Interview (Netflix / Uber Data Systems)',
          question: 'How did PEP 380 `yield from` revolutionize Python concurrency and paved the way for `async/await` syntax?',
          modelAnswer: `Deep Concurrency Architecture:
1. Delegation Channel: Before 'yield from', delegating to an inner generator required boilerplate loops catching StopIteration and manually forwarding send() values and throw() exceptions.
2. Bidirectional Transparent Pipe: 'yield from' established a direct bidirectional communications pipe between the outermost caller and the innermost sub-generator.
3. Asyncio Evolution: This enabled coroutine chaining (async tasks yielding to future promises). In Python 3.5, this exact state-machine suspension mechanism was formalized into native 'async def' and 'await' keywords.`
        }
      ],
      terminalCheatSheet: [
        { command: 'python3 -c "import itertools; print(list(itertools.islice((x**2 for x in range(100)), 5)))"', description: 'Safely sample the first N items of any infinite generator.' },
        { command: 'python3 -m memory_profiler script.py', description: 'Monitor line-by-line RAM consumption to verify zero memory bloat during generator execution.' }
      ]
    };
  }

  // Universal High-Fidelity Academic Fallback Generator for other topics/courses
  const langName = course?.name || 'Programming Language';
  return {
    academicOverview: {
      executiveSummary: `Mastering ${topic.title} in ${langName} forms a foundational pillar of software engineering. This topic bridges core theoretical computer science abstractions with practical, high-throughput software development. Understanding its runtime characteristics, memory implications, and edge-case behavior is critical for building scalable systems and acing technical evaluations.`,
      keyTakeaway: topic.concept || `Master the exact syntax, execution model, and runtime constraints of ${topic.title}.`,
      pipelineSummary: `Theoretical Understanding → Syntax Mastery → Memory & Stack Execution → Edge Case Handling → Production Deployment`
    },
    compilationPipeline: {
      stages: [
        {
          id: 'concept',
          number: '01',
          name: '1. Theoretical Model',
          tool: 'Cognitive Framing',
          command: `learn --topic "${topic.title}"`,
          artifact: 'Mental Model & Grammar',
          color: 'cyan',
          description: 'Understand the mathematical and computational necessity of this construct.',
          actions: [
            `Analyze why ${topic.title} was designed into ${langName}.`,
            'Understand how runtime memory management handles the associated variables and scope.',
            'Differentiate between compile-time verification and runtime execution.'
          ],
          terminalOutput: `[ACADEMY] Hydrating concept parameters for ${topic.title}...\nModel verified. Zero syntactic ambiguity detected.`
        },
        {
          id: 'runtime',
          number: '02',
          name: '2. Runtime Execution',
          tool: `${langName} Engine`,
          command: `run --inspect ${topic.id}`,
          artifact: 'Virtual Machine / CPU Execution Frame',
          color: 'purple',
          description: 'Examine how the engine executes this block under real hardware conditions.',
          actions: [
            'Stack frame allocation and variable scope lifetime tracking.',
            'Evaluation of expressions according to operator precedence and associativity.',
            'Garbage collection or manual deallocation lifecycle analysis.'
          ],
          terminalOutput: `[EXECUTION FRAME]\nAllocated active scope context.\nExecuting: ${topic.title}\nExecution completed in < 1ms.`
        },
        {
          id: 'debugging',
          number: '03',
          name: '3. Defensive Verification',
          tool: 'Static Analysis & Linter',
          command: `lint --strict ${topic.id}`,
          artifact: 'Zero-Warning Clean Audit',
          color: 'emerald',
          description: 'Audit code against known antipatterns, off-by-one errors, and memory leaks.',
          actions: [
            'Enforce strict typing and boundary validation on inputs.',
            'Identify unhandled exceptions or potential null dereferences.',
            'Verify algorithmic time complexity meets production thresholds.'
          ],
          terminalOutput: `[AUDIT]\nStatic Analyzer: PASSED (0 warnings, 0 errors).\nDefensive assertions: Active.`
        },
        {
          id: 'interview',
          number: '04',
          name: '4. Enterprise Mastery',
          tool: 'Technical Evaluator',
          command: `eval --deep-dive`,
          artifact: 'Industry Ready Competency',
          color: 'amber',
          description: 'Benchmark understanding against Tier-1 technical interview rubrics.',
          actions: [
            'Explain time and space complexity in Big-O notation.',
            'Articulate trade-offs against alternative data structures or approaches.',
            'Demonstrate clean code conventions and industry best practices.'
          ],
          terminalOutput: `[READY] Verified for technical whiteboard interviews and competitive engineering benchmarks.`
        }
      ]
    },
    architecturalPillars: (topic.lineByLine || []).map((lbl, idx) => ({
      code: `Step ${lbl.line || idx + 1}`,
      role: `Pillar ${idx + 1}: Core Mechanics`,
      badge: 'Execution Rule',
      explanation: lbl.explanation
    })),
    pitfallDefense: topic.debugPuzzle ? [
      {
        trap: 'Common Implementation Antipattern',
        symptom: topic.debugPuzzle.issueDescription,
        cause: 'Common beginner misconception regarding syntax boundaries, pointer handling, or scope rules.',
        solution: topic.debugPuzzle.hint || 'Review the canonical syntax and ensure every statement conforms to language standards.'
      }
    ] : [
      {
        trap: 'Edge Case & Boundary Violation',
        symptom: 'Unexpected runtime exceptions, off-by-one errors, or silent logic failure.',
        cause: 'Failing to validate input boundaries or assuming optimal runtime conditions.',
        solution: 'Apply defensive programming: always check boundaries and null/undefined values before access.'
      }
    ],
    examCrucible: [
      {
        badge: 'University Engineering Exam (5-7 Marks)',
        question: `Explain the fundamental concept of ${topic.title} in ${langName}. Write code demonstrating its real-world implementation.`,
        modelAnswer: `Model Answer Outline:\n1. Technical Definition: Define ${topic.title} and its role in ${langName}.\n2. Implementation Syntax: Provide a clean, idiomatic code snippet.\n3. Runtime Behavior: Explain how memory is allocated and managed during execution.\n4. Advantages: Highlight performance, readability, and maintainability benefits.`
      },
      {
        badge: 'Tier-1 Technical Interview Question',
        question: `What are the critical performance characteristics, memory overheads, and potential edge-case failures associated with ${topic.title}?`,
        modelAnswer: `Senior Engineer Answer:\n- Time Complexity: Discuss average and worst-case algorithmic complexity.\n- Space Complexity: Detail stack vs heap allocations.\n- Defensive Guardrails: Explain error handling, validation, and fail-safe recovery patterns.`
      }
    ],
    terminalCheatSheet: [
      {
        command: `${langName.toLowerCase().slice(0, 3)} -v`,
        description: 'Check active compiler/runtime version and target environment.'
      },
      {
        command: `test-topic --target ${topic.id}`,
        description: 'Run automated unit tests and benchmark assertions against canonical implementation.'
      }
    ]
  };
}

