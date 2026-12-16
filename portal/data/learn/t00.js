// Primer before topic 1: how code reaches the chip. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "machine-code",
    title: "Machine code: the CPU only reads numbers",
    icon: "💾",
    hook: "The café's billing machine does not understand the word 'add'. Deep inside, it only follows patterns of 0s and 1s.",
    remember: "A CPU is a very fast clerk who can only read numbers, so every program ends up as numbers.",
    explain: [
      "A CPU understands one thing: machine code. That is a list of instructions, and each one is just a pattern of bits, like 10111000 for 'put a number in a box'.",
      "Each instruction has an opcode (what to do) and operands (what to do it with). The CPU fetches one, decodes it, executes it, then moves to the next, billions of times a second.",
      "Machine code is tied to a CPU family. Intel and AMD laptops speak x86, phones and new Macs speak ARM, so the same bits mean different things on different chips."
    ],
    visual: {
      type: "cycle",
      center: "CPU",
      steps: ["fetch the next instruction", "decode the bits", "execute it", "store the result"]
    },
    code: {
      file: "MachineWords",
      src: `public class MachineWords {
    public static void main(String[] args) {
        int five = 5;
        char letter = 'A';
        System.out.println(five + " in binary: " + Integer.toBinaryString(five));
        System.out.println(letter + " in binary: " + Integer.toBinaryString(letter));
        System.out.println("One byte holds " + (1 << 8) + " patterns");
        System.out.println("Every .class starts with " + Integer.toHexString(0xCAFEBABE).toUpperCase());
    }
}`,
      output: `5 in binary: 101
A in binary: 1000001
One byte holds 256 patterns
Every .class starts with CAFEBABE`
    },
    behind: [
      ["Bytes", "Memory is a long row of bytes, each 8 bits. Numbers, letters, pictures and the instructions themselves are all stored as bytes in that same row."],
      ["CPU", "The CPU keeps a pointer to the next instruction. It reads the bytes there, decodes the opcode, does the work using tiny fast boxes called registers, then moves the pointer on."]
    ],
    rules: [
      "The CPU runs only machine code: instructions written as bits.",
      "An instruction = opcode (what to do) + operands (what to use).",
      "Machine code is CPU-specific: x86 bits do not run on ARM."
    ],
    tip: "If asked why Java needs a JVM, start here: machine code is different for every CPU family, so a program compiled straight to x86 cannot run on ARM.",
    check: {
      q: "Why can a program compiled to x86 machine code not run directly on an ARM phone?",
      options: ["ARM phones have no memory", "The two CPU families use different instruction bits", "Machine code is always slow", "x86 code is encrypted"],
      answer: 1,
      why: "Each CPU family has its own instruction set, so the same bit pattern means something else (or nothing) on another chip."
    }
  },
  {
    id: "assembly",
    title: "Assembly and the assembler",
    icon: "🔧",
    hook: "Writing 0F AF C3 all day is painful. So people gave every instruction a short name, like imul for 'multiply'.",
    remember: "Assembly is machine code with name tags; the assembler swaps the tags back to numbers.",
    explain: [
      "Assembly language gives each machine instruction a short word called a mnemonic: mov copies a value, add adds, imul multiplies, jmp jumps.",
      "An assembler is the translator that turns each assembly line into its machine code bytes. One assembly line becomes exactly one machine instruction.",
      "Assembly is still low level: you manage registers yourself and it only fits one CPU family. Today it is used for chips, drivers and the hottest bits of games and operating systems."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📝", t: "mov eax, 60", s: "assembly you write" },
        { i: "🔧", t: "assembler", s: "looks up each mnemonic" },
        { i: "💾", t: "B8 3C 00 00 00", s: "machine code bytes" },
        { i: "🖥️", t: "CPU", s: "puts 60 in register eax" }
      ]
    },
    listing: {
      title: "price.asm (x86)",
      lines: [
        ["mov  eax, 60", "B8 3C 00 00 00 - put 60 (hex 3C) in register eax"],
        ["mov  ebx, 3", "BB 03 00 00 00 - put 3 in register ebx"],
        ["imul eax, ebx", "0F AF C3 - eax = eax * ebx, so eax is 180"]
      ]
    },
    behind: [
      ["Linker", "The assembler produces an object file. A linker joins it with other object files and libraries into one program the operating system can load."],
      ["CPU", "Registers like eax and ebx are a handful of boxes inside the CPU itself, much faster than memory. Assembly code decides by hand what goes in each one."]
    ],
    rules: [
      "Assembly = readable names (mnemonics) for machine instructions.",
      "The assembler translates assembly to machine code, one line to one instruction.",
      "Assembly is low level and CPU-specific, just like machine code."
    ],
    tip: "Assembler vs compiler: an assembler maps one line to one instruction; a compiler turns one high-level line into many instructions and can reorder or optimise them.",
    check: {
      q: "What does an assembler do?",
      options: ["Runs Java bytecode", "Turns assembly mnemonics into machine code", "Turns Java into assembly", "Finds bugs in your program"],
      answer: 1,
      why: "An assembler translates each assembly line (like imul eax, ebx) into the bytes of one machine instruction."
    }
  },
  {
    id: "high-level",
    title: "High-level languages: write for humans",
    icon: "🚀",
    hook: "total = price * qty reads like maths. You never mention a register, yet the CPU still ends up running mov and imul.",
    remember: "Low level talks to the chip, high level talks to people; translators sit in between.",
    explain: [
      "A high-level language lets you write with names, maths and words: int total = price * qty;. You think about the problem, not about registers or memory addresses.",
      "One high-level line usually becomes several machine instructions. The translator chooses the registers, the order and the memory for you.",
      "High-level code is portable: the same source can be translated for x86, ARM or anything else. C, C++, Go, Java, Python and JavaScript are all high level; machine code and assembly are low level."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🌍", t: "Programming languages",
        c: [
          { i: "⚙️", t: "Low level", s: "close to the chip", c: [{ i: "💾", t: "Machine code", s: "bits" }, { i: "🔧", t: "Assembly", s: "mnemonics" }] },
          { i: "🚀", t: "High level", s: "close to people", c: [{ i: "🏭", t: "Compiled", s: "C, C++, Go" }, { i: "🗣️", t: "Interpreted", s: "Python, JavaScript" }, { i: "☕", t: "Both", s: "Java, C#" }] }
        ]
      }
    },
    code: {
      file: "OneLine",
      src: `public class OneLine {
    public static void main(String[] args) {
        int price = 60;
        int qty = 3;
        int total = price * qty;  // one line here, several CPU instructions underneath
        System.out.println("Total: " + total);
    }
}`,
      output: "Total: 180"
    },
    behind: [
      ["javac", "javac turns int total = price * qty; into four bytecode instructions: iload_1, iload_2, imul, istore_3. The JIT later turns those into a few real CPU instructions."],
      ["Memory", "price, qty and total are three slots in main's stack frame. You only gave them names; the translator decided where they live."]
    ],
    rules: [
      "High level: names, expressions and structure; the translator handles the machine.",
      "One high-level line is usually many machine instructions.",
      "High-level source is portable; machine code is not."
    ],
    mistake: {
      bad: `int total = price x qty;`,
      good: `int total = price * qty;`,
      why: "High level still has strict grammar. The translator only knows * for multiply, so x is read as an unknown name and the line will not compile."
    },
    tip: "Java is high level but not interpreted line by line: javac compiles it to bytecode first, then the JVM interprets and JIT-compiles that bytecode.",
    check: {
      q: "Which of these is a low-level language?",
      options: ["Java", "Python", "Assembly", "JavaScript"],
      answer: 2,
      why: "Assembly maps one-to-one onto machine instructions of one CPU family, so it is low level."
    }
  },
  {
    id: "translators",
    title: "Compiler, interpreter, assembler and JIT",
    icon: "🏭",
    hook: "A book can be translated once before printing, or a guide can translate live while you listen. Programs get both kinds of translator.",
    remember: "Compiler = translate the whole book first; interpreter = translate live, line by line; JIT = learn the busy pages by heart.",
    explain: [
      "A compiler translates the whole program ahead of time into another language, and reports errors before anything runs. C is compiled straight to machine code.",
      "An interpreter reads the program and runs it step by step, with no separate output file. Starting is quick, but each step costs a little translation time.",
      "A JIT (just-in-time) compiler watches a running program and compiles the parts used most into machine code while it runs. Java uses all of these: javac compiles to bytecode, the JVM interprets it, and the JIT speeds up the hot parts."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["🔧 Assembler", "assembly to machine code, one line at a time"],
        ["🏭 Compiler", "whole program, ahead of time"],
        ["🗣️ Interpreter", "reads and runs, step by step"],
        ["⚡ JIT", "compiles hot code while it runs"],
        ["🔗 Linker", "joins compiled pieces into one program"],
        ["☕ Java", "javac compiles, the JVM interprets and JITs"]
      ]
    },
    behind: [
      ["javac", "javac is Java's ahead-of-time compiler. It catches type errors and typos before the program ever starts, then writes bytecode."],
      ["JVM", "The JVM starts by interpreting bytecode. It counts how often each method runs; once a method is hot, the JIT compiles it to machine code for this exact CPU."],
      ["CPU", "In the end only machine code ever runs on the CPU. Every translator is just a different route to that same place."]
    ],
    rules: [
      "Compiler: whole program first, errors reported before running.",
      "Interpreter: runs step by step, no output file.",
      "Java is a hybrid: compiled to bytecode, then interpreted and JIT-compiled by the JVM."
    ],
    tip: "Asked 'is Java compiled or interpreted?' Say both: javac compiles source to bytecode ahead of time, and the JVM interprets that bytecode and JIT-compiles hot methods to native code.",
    check: {
      q: "In Java, what does the JIT compiler do?",
      options: ["Turns .java into .class", "Compiles frequently used bytecode into machine code while the program runs", "Checks spelling in comments", "Links libraries before javac runs"],
      answer: 1,
      why: "javac makes the bytecode; the JIT, inside the JVM, turns hot bytecode into native machine code at run time."
    }
  },
  {
    id: "read-bytecode",
    title: "Reading bytecode with javap",
    icon: "🔍",
    hook: "Your .class file is not a mystery. One command, javap -c, prints its bytecode as readable instructions.",
    remember: "The JVM is a stack of plates: load puts a plate on, maths uses the top plates, store takes one off into a named box.",
    explain: [
      "Run javac Add.java, then javap -c Add. You see each method's bytecode, one instruction per line, with the byte offset on the left.",
      "The JVM is a stack machine. Instructions push values onto an operand stack, work on the top values, and pop results into numbered local slots. In a static method, slot 0 is the first parameter.",
      "Read each name as type letter + verb: iload_0 means 'load the int in slot 0', iadd means 'add two ints', istore_2 means 'store the int into slot 2', ireturn means 'return an int'."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "⬇️", t: "iload_0", s: "stack: 2" },
        { i: "⬇️", t: "iload_1", s: "stack: 2 3" },
        { i: "➕", t: "iadd", s: "stack: 5" },
        { i: "📥", t: "istore_2", s: "sum = 5, stack empty" },
        { i: "⬇️", t: "iload_2", s: "stack: 5" },
        { i: "↩️", t: "ireturn", s: "5 goes back to main" }
      ]
    },
    code: {
      file: "Add",
      src: `public class Add {
    static int add(int a, int b) {
        int sum = a + b;
        return sum;
    }

    public static void main(String[] args) {
        System.out.println(add(2, 3));
    }
}`,
      output: "5"
    },
    listing: {
      title: "javap -c Add",
      lines: [
        ["static int add(int, int);", "a is slot 0, b is slot 1, sum is slot 2"],
        ["0: iload_0", "push a"],
        ["1: iload_1", "push b"],
        ["2: iadd", "pop two ints, push a + b"],
        ["3: istore_2", "pop the result into sum"],
        ["4: iload_2", "push sum again"],
        ["5: ireturn", "return the int on top"],
        ["public static void main(java.lang.String[]);", ""],
        ["0: getstatic #7", "push System.out (entry #7 of the constant pool)"],
        ["3: iconst_2", "push the constant 2"],
        ["4: iconst_3", "push the constant 3"],
        ["5: invokestatic #13", "call add(II)I, leaves 5 on the stack"],
        ["8: invokevirtual #19", "call println(I)V on System.out"],
        ["11: return", "main is done"]
      ]
    },
    behind: [
      ["javac", "The #7, #13 and #19 are indexes into the constant pool, a table at the top of the .class file holding every name and type used, like add:(II)I (two ints in, int out)."],
      ["JVM", "Each call gets a frame with its own local slots and operand stack. javac works out the maximum stack depth (2 for add) and stores it in the .class, so the JVM can size the frame up front."]
    ],
    rules: [
      "javap -c ClassName prints the bytecode of every method.",
      "Bytecode works on an operand stack plus numbered local slots.",
      "Names are type letter + verb: iload, istore, iadd, ireturn."
    ],
    mistake: {
      bad: `javap -c Add.java`,
      good: `javac Add.java
javap -c Add`,
      why: "javap reads compiled classes, not source files. Compile first, then pass the class name (no .java at the end)."
    },
    tip: "Reading javap output is a great way to settle interview debates, like whether s1 + s2 creates a StringBuilder or how a switch on strings is compiled.",
    check: {
      q: "In bytecode, what does iadd do?",
      options: ["Adds a new int variable", "Pops two ints off the stack and pushes their sum", "Adds 1 to slot 0", "Calls a method named add"],
      answer: 1,
      why: "iadd works on the operand stack: it takes the top two ints and pushes their sum."
    }
  },
  {
    id: "bytecode-cheatsheet",
    title: "A bytecode cheat sheet: loops and jumps",
    icon: "🧾",
    hook: "There is no 'for' in bytecode. A loop is just a compare, a jump forward to leave, and a goto back to the top.",
    remember: "Every bytecode name is a type letter (i, l, f, d, a) plus a verb (load, store, add, if, invoke, return).",
    explain: [
      "The first letter tells the type: i int, l long, f float, d double, a reference (an object). So aload_0 loads an object and dstore_3 stores a double.",
      "Control flow becomes jumps. if_icmpgt 19 compares two ints and jumps to offset 19 when the first is greater; goto 4 jumps back to offset 4. That pair is your whole for loop.",
      "Some instructions do a lot in one go: iinc 2, 1 adds 1 straight to slot 2 (that is i++), and invokevirtual calls a method on an object."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["i l f d a", "int, long, float, double, reference"],
        ["load / store", "slot to stack / stack to slot"],
        ["iconst / bipush / ldc", "push a constant"],
        ["iadd isub imul idiv", "maths on the top two values"],
        ["if_icmpgt / goto", "jumps for if and loops"],
        ["iinc", "add to a slot directly (i++)"],
        ["new / getfield / putfield", "objects and their fields"],
        ["invokevirtual / static", "call a method"]
      ]
    },
    code: {
      file: "Loop",
      src: `public class Loop {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 3; i++) total += i;
        System.out.println(total);
    }
}`,
      output: "6"
    },
    listing: {
      title: "javap -c Loop (main)",
      lines: [
        ["0: iconst_0", "push 0"],
        ["1: istore_1", "total = 0 (slot 1)"],
        ["2: iconst_1", "push 1"],
        ["3: istore_2", "i = 1 (slot 2)"],
        ["4: iload_2", "loop top: push i"],
        ["5: iconst_3", "push 3"],
        ["6: if_icmpgt 19", "if i > 3, jump out to 19"],
        ["9: iload_1", "push total"],
        ["10: iload_2", "push i"],
        ["11: iadd", "total + i"],
        ["12: istore_1", "store back into total"],
        ["13: iinc 2, 1", "i++"],
        ["16: goto 4", "back to the loop top"],
        ["19: getstatic #7", "push System.out"],
        ["22: iload_1", "push total"],
        ["23: invokevirtual #13", "println(total) prints 6"],
        ["26: return", "done"]
      ]
    },
    behind: [
      ["javac", "javac flips the condition: you wrote i <= 3 (keep going), the bytecode tests i > 3 (get out). Jumping out on the opposite test keeps the loop body straight below."],
      ["Runtime", "This loop is short, so it stays interpreted. A loop that runs millions of times is spotted by the JVM and compiled by the JIT into a tight machine-code loop."]
    ],
    rules: [
      "First letter = type: i, l, f, d, a.",
      "Loops and ifs become compare-and-jump plus goto.",
      "iinc changes a local slot without touching the stack."
    ],
    tip: "To explore bytecode yourself, try javap -c -v ClassName: -v adds the constant pool, stack size and local slot counts for every method.",
    check: {
      q: "Which bytecode pair builds a for loop?",
      options: ["new and return", "a conditional jump (like if_icmpgt) and goto", "iconst and istore only", "invokestatic and invokevirtual"],
      answer: 1,
      why: "The conditional jump leaves the loop when the test fails, and goto jumps back to re-check the condition."
    }
  }
];
