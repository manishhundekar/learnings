// In-depth lessons for topic 2, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "integers",
    title: "Integers: byte, short, int, long",
    icon: "🔢",
    hook: "A café token counter, a city's population and the number of stars in a galaxy are all whole numbers, but they need boxes of very different sizes.",
    remember: "byte, short, int, long are cup sizes: cutting, small, regular, jumbo. Pick the cup that fits.",
    explain: [
      "Java has four whole-number types. They differ only in how many bits of memory they reserve, so they differ in how big a number they can hold.",
      "All four are signed: the leftmost bit says plus or minus, using a scheme called two's complement. That is why a byte goes from -128 to 127, not 0 to 255.",
      "int is the default. Write 42 in your code and Java treats it as an int. Use long when values cross about 2.1 billion (add an L suffix), and byte or short only when you store millions of small values and memory matters."
    ],
    visual: {
      type: "bars",
      unit: "bits",
      rows: [
        ["byte", 8, "-128 to 127"],
        ["short", 16, "-32,768 to 32,767"],
        ["int", 32, "about plus or minus 2.1 billion"],
        ["long", 64, "about plus or minus 9.2 quintillion"]
      ]
    },
    code: {
      file: "TokenCounter",
      src: `public class TokenCounter {
    public static void main(String[] args) {
        byte table = 12;
        short dailyOrders = 1450;
        int yearlyOrders = 529_250;
        long cityCups = 8_400_000_000L;

        System.out.println("Table " + table + ", orders today " + dailyOrders);
        System.out.println("Orders this year: " + yearlyOrders);
        System.out.println("Cups in the city: " + cityCups);
        System.out.println("int max = " + Integer.MAX_VALUE);

        int big = Integer.MAX_VALUE;
        big = big + 1;
        System.out.println("max + 1 = " + big);
    }
}`,
      output: `Table 12, orders today 1450
Orders this year: 529250
Cups in the city: 8400000000
int max = 2147483647
max + 1 = -2147483648`
    },
    behind: [
      ["javac", "Checks every literal fits its box. byte table = 200 is a compile error because 200 is outside -128..127. The underscores in 529_250 are stripped; they are only for human eyes."],
      ["JVM", "Small constants become a single bipush or sipush instruction. 8_400_000_000L goes into the class file's constant pool and is loaded with ldc2_w."],
      ["Memory", "Each local lives in a slot of main's stack frame. int takes one 4-byte slot, long takes two slots (8 bytes). On the operand stack byte and short are widened to int."],
      ["Bytes", "Integer.MAX_VALUE is 0111...1 (31 ones). Adding 1 carries into the sign bit giving 1000...0, which is -2147483648. No error, the number silently wraps around."]
    ],
    rules: [
      "Integer literals are int by default; add L for long (use capital L, lowercase l looks like 1).",
      "Underscores are allowed between digits: 1_000_000.",
      "Overflow never throws an error, it wraps. Use Math.addExact when wrapping would be a bug."
    ],
    mistake: {
      bad: `long seconds = 60 * 60 * 24 * 365 * 100;`,
      good: `long seconds = 60L * 60 * 24 * 365 * 100;`,
      why: "The left side is long, but the right side is calculated entirely in int first, overflows, and only then is the wrong answer widened. Make the first value a long."
    },
    tip: "Asked 'what is the size of int in Java?' say: always 32 bits on every platform, unlike C where it depends on the machine. That fixed size is part of write once, run anywhere.",
    check: {
      q: "What does byte b = (byte) 130; store?",
      options: ["130", "-126", "127", "Compile error"],
      answer: 1,
      why: "130 needs 8 bits: 10000010. In a signed byte that leading 1 is the sign bit, and 10000010 in two's complement is -126."
    }
  },
  {
    id: "floats",
    title: "Floating point: float and double",
    icon: "🎯",
    hook: "A bill of ₹99.90 split three ways is 33.3 recurring. Computers have to cut that infinite tail somewhere.",
    remember: "float and double are rulers: double has finer markings, but neither shows 1/3 exactly.",
    explain: [
      "float (32 bits) and double (64 bits) hold numbers with a decimal point. They store a sign, an exponent and a fraction, like scientific notation in binary: 1.25 x 2^3.",
      "double gives about 15 to 16 correct digits, float only about 7. Decimal literals like 3.14 are double by default, so float needs an f suffix: 3.14f.",
      "Many simple decimals such as 0.1 have no exact binary form, just as 1/3 has no exact decimal form. Tiny rounding errors creep in, so never compare money with ==."
    ],
    visual: {
      type: "compare",
      left: { i: "🪶", t: "float - 32 bits", items: ["1 sign + 8 exponent + 23 fraction", "about 7 digits", "needs f suffix: 2.5f", "graphics, sensors, games"] },
      right: { i: "🏋️", t: "double - 64 bits", items: ["1 sign + 11 exponent + 52 fraction", "about 15 to 16 digits", "default for 2.5", "maths, science, everyday use"] }
    },
    code: {
      file: "BillSplit",
      src: `public class BillSplit {
    public static void main(String[] args) {
        double bill = 99.90;
        double share = bill / 3;
        float approx = (float) share;

        System.out.println("double share: " + share);
        System.out.println("float share : " + approx);
        System.out.println("0.1 + 0.2 = " + (0.1 + 0.2));
        System.out.println("equal to 0.3? " + (0.1 + 0.2 == 0.3));
        System.out.printf("Printed bill share: %.2f%n", share);
        System.out.println("10.0 / 0 = " + (10.0 / 0));
    }
}`,
      output: `double share: 33.300000000000004
float share : 33.3
0.1 + 0.2 = 0.30000000000000004
equal to 0.3? false
Printed bill share: 33.30
10.0 / 0 = Infinity`
    },
    behind: [
      ["javac", "99.90 is stored as the nearest 64-bit IEEE 754 value in the constant pool. The cast (float) compiles to a d2f instruction that drops 29 fraction bits."],
      ["JVM", "dadd, ddiv and dcmpl instructions run the maths on the CPU's floating-point unit. Dividing a double by zero gives Infinity instead of crashing."],
      ["Memory", "bill and share take two stack slots each (8 bytes), approx takes one slot (4 bytes)."],
      ["Bytes", "0.1 in binary is 0.0001100110011... repeating forever. Cut at 52 bits it is slightly off, and the two small errors in 0.1 + 0.2 add up to the visible 4 at the end."]
    ],
    rules: [
      "Use double by default, float only when memory or a graphics API needs it.",
      "Compare decimals with a tolerance: Math.abs(a - b) < 1e-9.",
      "For money use BigDecimal or store whole paise in a long."
    ],
    mistake: {
      bad: `float price = 49.99;`,
      good: `float price = 49.99f;`,
      why: "49.99 is a double literal. Putting 64 bits into a 32-bit float could lose precision, so javac refuses with 'possible lossy conversion'."
    },
    tip: "A favourite trick question is 0.1 + 0.2 == 0.3. Answer false, then explain binary fractions and say you would use BigDecimal for money. That shows you know the why, not just the rule.",
    check: {
      q: "What is printed by System.out.println(1 / 2 + 1.0 / 2);",
      options: ["1.0", "0.5", "0", "1"],
      answer: 1,
      why: "1 / 2 is integer division and gives 0. 1.0 / 2 is double division and gives 0.5. Then 0 + 0.5 = 0.5."
    }
  },
  {
    id: "characters",
    title: "Characters: char",
    icon: "🔤",
    hook: "Your phone shows A, ₹ and क on the same screen. Underneath, each one is just a number the phone agreed to draw as a letter.",
    remember: "A char is a seat number in the Unicode stadium; the screen draws who sits there.",
    explain: [
      "A char holds one character, but inside it is a 16-bit unsigned number from 0 to 65,535. 'A' is 65, 'a' is 97, '0' is 48. The letter is only how that number is shown.",
      "Java uses Unicode, a single worldwide numbering of characters. So '₹' (8377) and the Hindi letter 'क' (2325) fit in a char just like 'A'. C's char was only 8 bits and mostly English.",
      "Because a char is a number you can do maths on it. 'A' + 1 gives the int 66, and casting back with (char) gives 'B'. That is how caesar ciphers, grade shifting and upper or lower case tricks work."
    ],
    visual: { type: "bits", label: "char rupee = '₹' is stored as 8377", value: 8377, width: 16 },
    code: {
      file: "CafeLetters",
      src: `public class CafeLetters {
    public static void main(String[] args) {
        char grade = 'A';
        int code = grade;
        System.out.println(grade + " is stored as " + code);

        char next = grade;
        next++;
        System.out.println("After ++: " + next);
        System.out.println("grade + 1 = " + (grade + 1));
        System.out.println("(char) (grade + 1) = " + (char) (grade + 1));

        char rupee = '₹';
        char ka = 'क';
        System.out.println(rupee + " is " + (int) rupee);
        System.out.println(ka + " is " + (int) ka);

        char lower = (char) ('C' + 32);
        System.out.println("'C' to lowercase: " + lower);
        System.out.println("'A' + 'B' = " + ('A' + 'B'));
    }
}`,
      output: `A is stored as 65
After ++: B
grade + 1 = 66
(char) (grade + 1) = B
₹ is 8377
क is 2325
'C' to lowercase: c
'A' + 'B' = 131`
    },
    behind: [
      ["javac", "Reads the source as UTF-8 and turns every char literal into its number right away. 'A' becomes bipush 65 and '₹' becomes sipush 8377. The class file never stores the letter itself."],
      ["JVM", "On the operand stack a char is just an int. grade + 1 runs iadd and gives an int. The cast (char) compiles to i2c, which keeps the low 16 bits and treats them as unsigned. next++ on a char is iload, iconst_1, iadd, i2c, istore."],
      ["Memory", "A local char still takes a full 4-byte slot in the stack frame, but inside a char[] array or an object field it takes exactly 2 bytes."],
      ["Bytes", "16 bits cover 65,536 values, enough for most scripts. Emoji like 😀 sit above 65,535, so Java stores them as two chars called a surrogate pair. That is why \"😀\".length() is 2."]
    ],
    rules: [
      "char literals use single quotes 'A'; double quotes \"A\" make a String.",
      "char is unsigned: 0 to 65,535, never negative.",
      "Any char arithmetic gives an int; cast with (char) to get a letter back."
    ],
    mistake: {
      bad: `char seat = 'A';
seat = seat + 1;`,
      good: `char seat = 'A';
seat = (char) (seat + 1);   // or seat++;`,
      why: "seat + 1 is an int, and putting an int into a char could lose data, so javac refuses. ++ and += include a hidden cast, so they compile."
    },
    tip: "If asked why char is 2 bytes in Java but 1 byte in C, say Java was designed for Unicode from day one so every language could be a first-class citizen. Bonus points for mentioning surrogate pairs for emoji.",
    check: {
      q: "What does System.out.println('A' + 'B'); print?",
      options: ["AB", "131", "A B", "Compile error"],
      answer: 1,
      why: "Neither side is a String, so + is numeric addition: 65 + 66 = 131. Write \"\" + 'A' + 'B' if you want AB."
    }
  },
  {
    id: "booleans",
    title: "Booleans: true or false",
    icon: "✅",
    hook: "Did you pass? Is attendance above 75%? Is the UPI payment done? Some questions only ever have two answers.",
    remember: "A boolean is a light switch: only true or false, never 1, 0 or maybe.",
    explain: [
      "A boolean holds exactly one of two values: true or false. Nothing else is allowed, not 1, not 0, not \"yes\".",
      "In C, 0 means false and any other number means true, so if (x = 5) quietly compiles and causes bugs. Java made boolean its own type so that mistake becomes a compile error.",
      "You rarely type true or false yourself. Most booleans come from comparisons like marks >= 40, and you combine them with && (and), || (or) and ! (not). Every if and every loop condition must be a boolean."
    ],
    visual: {
      type: "compare",
      left: { i: "☕", t: "Java boolean", items: ["only true or false", "if (count) is a compile error", "comes from comparisons: a > b", "cannot cast to or from int"] },
      right: { i: "⚙️", t: "C style flag", items: ["any int: 0 is false, rest true", "if (count) compiles", "if (x = 5) is a silent bug", "true + true = 2"] }
    },
    code: {
      file: "ExamResult",
      src: `public class ExamResult {
    public static void main(String[] args) {
        int marks = 72;
        int attendance = 68;

        boolean passed = marks >= 40;
        boolean eligible = attendance >= 75;
        boolean canWriteFinal = passed && eligible;

        System.out.println("Passed theory? " + passed);
        System.out.println("Attendance ok? " + eligible);
        System.out.println("Can write final? " + canWriteFinal);
        System.out.println("Needs condonation? " + (passed && !eligible));

        boolean hostelWifi = true;
        if (hostelWifi) {
            System.out.println("Download notes now");
        }
        System.out.println("10 > 9 is " + (10 > 9));
    }
}`,
      output: `Passed theory? true
Attendance ok? false
Can write final? false
Needs condonation? true
Download notes now
10 > 9 is true`
    },
    behind: [
      ["javac", "Checks that every if, while and for condition is exactly boolean. if (marks) fails with 'int cannot be converted to boolean'. Constant conditions like 10 > 9 are folded to true at compile time."],
      ["JVM", "Surprise: the JVM has no boolean instructions. true is pushed as iconst_1 and false as iconst_0. marks >= 40 becomes a jump instruction (if_icmplt) that picks which constant to push."],
      ["Memory", "A local boolean uses a normal 4-byte stack slot. In a boolean[] each element takes 1 byte (stored with bastore). The spec does not fix an exact size, so never say 'boolean is 1 bit'."],
      ["Runtime", "&& and || short-circuit: if passed were false, eligible would not even be checked. That saves work and lets you write safe checks like s != null && s.length() > 0."]
    ],
    rules: [
      "Only true and false; no conversion between boolean and numbers.",
      "Conditions in if, while and for must be boolean expressions.",
      "Prefer && and || over & and | for conditions; they skip work and avoid crashes."
    ],
    mistake: {
      bad: `int loggedIn = 1;
if (loggedIn) {
    System.out.println("Welcome");
}`,
      good: `boolean loggedIn = true;
if (loggedIn) {
    System.out.println("Welcome");
}`,
      why: "Java will not treat 1 as true. A flag that is only ever yes or no should be declared boolean, which also makes the code read like English."
    },
    tip: "When asked the size of boolean, say the JVM spec leaves it to the implementation: locals use an int slot, arrays usually use 1 byte per element. Saying 'it depends, and here is why' beats a confident wrong '1 bit'.",
    check: {
      q: "Which of these lines compiles in Java?",
      options: ["boolean b = 1;", "boolean b = 5 > 3;", "boolean b = \"true\";", "if (0) { }"],
      answer: 1,
      why: "5 > 3 is a comparison, and every comparison produces a boolean. The others try to use an int or a String where a boolean is required."
    }
  },
  {
    id: "variables",
    title: "Variables: declare, initialize, compute",
    icon: "📦",
    hook: "At the Campus Café counter, the bill is not typed in by hand. It is worked out from cups, price and tax the moment you order.",
    remember: "A variable is a labelled lunch box: declare the label, pack food in, swap food later.",
    explain: [
      "A variable is a named box in memory. Declaring it (int cups;) tells Java the name and the type. Initializing it (cups = 3;) puts the first value inside. You can do both in one line: int cups = 3;",
      "Dynamic initialization means the starting value is calculated while the program runs, from other variables or method calls: int total = cups * price; The compiler does not know the answer, the CPU works it out.",
      "Local variables have no default value. Java refuses to let you read a box you never filled, which kills a whole class of garbage value bugs that C programmers fight with. Add final when a value must never change."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📝", t: "Declare", s: "int total;  name + type, no value yet" },
        { i: "🧮", t: "Compute", s: "cups * price + gst at runtime" },
        { i: "📥", t: "Initialize", s: "total gets its first value" },
        { i: "🖨️", t: "Use", s: "read it, print it, reassign it" }
      ]
    },
    code: {
      file: "ChaiBill",
      src: `public class ChaiBill {
    public static void main(String[] args) {
        int cups;
        cups = 3;
        int pricePerCup = 15, samosas = 2;
        int samosaPrice = 20;

        int total = cups * pricePerCup + samosas * samosaPrice;
        double gst = total * 0.05;
        double payable = total + gst;
        boolean freeCookie = total > 80;

        System.out.println("Chai: " + cups + " x " + pricePerCup);
        System.out.println("Samosa: " + samosas + " x " + samosaPrice);
        System.out.println("Total: " + total);
        System.out.println("GST 5%: " + gst);
        System.out.println("Pay by UPI: " + payable);
        System.out.println("Free cookie? " + freeCookie);

        final int TABLE_LIMIT = 6;
        System.out.println("Max per table: " + TABLE_LIMIT);
    }
}`,
      output: `Chai: 3 x 15
Samosa: 2 x 20
Total: 85
GST 5%: 4.25
Pay by UPI: 89.25
Free cookie? true
Max per table: 6`
    },
    behind: [
      ["javac", "Runs definite assignment analysis: it traces every path and rejects any read of a local before a value is stored. It also numbers the locals: args is slot 0, cups slot 1, and so on."],
      ["JVM", "int cups; produces no bytecode at all, it only reserves a slot number. cups = 3 becomes iconst_3, istore_1. total is built with imul and iadd at runtime, which is what dynamic initialization really is."],
      ["Memory", "All locals live in main's stack frame. Its size (max_locals) is fixed by javac: ints and booleans take 1 slot, gst and payable take 2 slots each because they are double."],
      ["Bytes", "final int TABLE_LIMIT = 6 is a compile-time constant, so javac copies 6 straight into the code with bipush 6. The variable name never even reaches the bytecode instructions."]
    ],
    rules: [
      "Declare before use: type name; or type name = value;",
      "Locals must be assigned before they are read; there is no default.",
      "One declaration can create several variables: int a = 1, b = a + 1;",
      "Use camelCase names; UPPER_CASE for final constants."
    ],
    mistake: {
      bad: `int score;
score++;`,
      good: `int score = 0;
score++;`,
      why: "score has no value yet, so javac stops with 'variable score might not have been initialized'. Fields get default 0, but local variables never do."
    },
    tip: "If an interviewer asks about default values, split the answer: fields and array elements get 0, false or null automatically; local variables get nothing and must be assigned. That distinction shows real understanding.",
    check: {
      q: "Which line fails to compile?",
      options: ["int a = 5, b = a * 2;", "int c; c = 10;", "int d; System.out.println(d);", "double e = Math.sqrt(16);"],
      answer: 2,
      why: "d is declared but never assigned, and locals have no default value. The others are a dynamic initialization, a split declare then assign, and a value computed by a method at runtime."
    }
  },
  {
    id: "scope-lifetime",
    title: "Scope and lifetime",
    icon: "🏢",
    hook: "Your hostel room number means something inside your hostel block. Shout it at the metro station and nobody knows what you mean.",
    remember: "A local variable is an exam hall pass: valid in its block, gone when you leave.",
    explain: [
      "Scope is where a name can be used. In Java a pair of curly braces { } makes a block, and a variable declared inside a block is visible only from its declaration to that block's closing brace.",
      "Blocks can nest. Inner blocks can see outer variables, but outer code cannot see inner ones. Java also forbids reusing an outer local's name inside an inner block, because hiding it would be confusing.",
      "Lifetime is how long the value exists. A block's variables are created each time the block runs and vanish when it ends. That is why a counter declared inside a loop body starts fresh on every round."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🏠",
        t: "main block",
        s: "args, floor",
        c: [
          { i: "🚪", t: "if block", s: "room = 204, sees floor" },
          { i: "🔁", t: "for block", s: "day, visits: reborn each round" },
          { i: "📦", t: "plain block", s: "a new room = 310" }
        ]
      }
    },
    code: {
      file: "HostelBlocks",
      src: `public class HostelBlocks {
    public static void main(String[] args) {
        int floor = 2;
        System.out.println("Outer floor = " + floor);

        if (floor > 1) {
            int room = 204;
            System.out.println("Inside if: floor " + floor + ", room " + room);
        }

        for (int day = 1; day <= 3; day++) {
            int visits = 0;
            visits++;
            System.out.println("Day " + day + " visits = " + visits);
        }

        {
            int room = 310;
            System.out.println("New block, new room = " + room);
        }
        System.out.println("Back outside, floor = " + floor);
    }
}`,
      output: `Outer floor = 2
Inside if: floor 2, room 204
Day 1 visits = 1
Day 2 visits = 1
Day 3 visits = 1
New block, new room = 310
Back outside, floor = 2`
    },
    behind: [
      ["javac", "Scope exists only at compile time. javac keeps a table of names per block and rejects int floor = 5; inside the if with 'variable floor is already defined in method main'. The two room variables are allowed because their blocks do not overlap."],
      ["Memory", "javac reuses stack slots. The first room and the second room get the same slot number, since they are never alive together. The frame stays small no matter how many blocks you write."],
      ["JVM", "No instruction marks the end of a block. The old value simply sits in the slot until something overwrites it. int visits = 0 compiles to iconst_0, istore, which runs again on every loop round, so visits resets."],
      ["GC", "When main returns, its whole frame is popped at once. For object references, the JIT knows which slots are dead, so an object can be collected even before the method ends."]
    ],
    rules: [
      "A local is visible from its declaration to the closing brace of its block.",
      "Inner blocks see outer locals; outer code cannot see inner ones.",
      "You cannot redeclare an outer local's name in an inner block of the same method.",
      "Declare variables in the smallest block that needs them."
    ],
    mistake: {
      bad: `if (paid) {
    String token = "T-17";
}
System.out.println(token);`,
      good: `String token = "none";
if (paid) {
    token = "T-17";
}
System.out.println(token);`,
      why: "token dies at the closing brace of the if, so the print line cannot see it. Declare it outside if you need it after the block."
    },
    tip: "Interviewers like to ask the difference between scope and lifetime. Scope is a compile-time idea about where a name is visible; lifetime is a runtime idea about how long the storage lives. Locals live in stack frames, objects on the heap live until unreachable.",
    check: {
      q: "What happens with: int x = 1; { int x = 2; } inside main?",
      options: ["Prints nothing, inner x hides outer x", "Compile error: x is already defined", "Runtime error", "Outer x becomes 2"],
      answer: 1,
      why: "Java does not allow a local in an inner block to shadow a local of the enclosing block in the same method. javac reports that x is already defined."
    }
  },
  {
    id: "casting",
    title: "Type conversion and casting",
    icon: "🔄",
    hook: "Pouring a small chai cup into a big mug is always safe. Pouring a big mug into a small cup spills, and Java makes you say 'yes, I know' first.",
    remember: "Widening is moving to a bigger bag; narrowing needs a cast and things may fall out.",
    explain: [
      "Widening goes from a smaller type to a bigger one: byte to short to int to long to float to double. Nothing can be lost, so Java does it automatically. int fare = 45; double d = fare; just works.",
      "Narrowing goes the other way and may lose information, so you must write a cast: (int) 187.95. A double to int cast does not round, it chops off the decimal part and moves towards zero.",
      "Casting a big int into a byte keeps only the lowest 8 bits and throws the rest away. The leftover bits are read as a signed byte, which is why (byte) 300 is 44 and (byte) 200 is -56. No error, just a different number."
    ],
    visual: { type: "bits", label: "int 300: (byte) keeps only the right byte 00101100 = 44", value: 300, width: 16 },
    code: {
      file: "MetroFare",
      src: `public class MetroFare {
    public static void main(String[] args) {
        int fare = 45;
        long monthly = fare;
        double exact = fare;
        System.out.println("Widened to long: " + monthly);
        System.out.println("Widened to double: " + exact);

        double balance = 187.95;
        int rupees = (int) balance;
        System.out.println("(int) 187.95 = " + rupees);
        System.out.println("(int) -187.95 = " + (int) -187.95);
        System.out.println("Math.round(187.95) = " + Math.round(balance));

        int trips = 300;
        byte small = (byte) trips;
        System.out.println("(byte) 300 = " + small);
        System.out.println("(byte) 200 = " + (byte) 200);

        char gate = (char) 66;
        System.out.println("(char) 66 = " + gate);
        System.out.println("(int) 1e20 = " + (int) 1e20);
    }
}`,
      output: `Widened to long: 45
Widened to double: 45.0
(int) 187.95 = 187
(int) -187.95 = -187
Math.round(187.95) = 188
(byte) 300 = 44
(byte) 200 = -56
(char) 66 = B
(int) 1e20 = 2147483647`
    },
    behind: [
      ["javac", "Widening still emits an instruction: i2l for int to long, i2d for int to double. Narrowing without a cast is refused with 'possible lossy conversion', except a constant like byte b = 10 that clearly fits."],
      ["JVM", "(int) balance compiles to d2i, which rounds towards zero. If the double is too big it clamps to Integer.MAX_VALUE, and NaN becomes 0. (byte) trips compiles to i2b."],
      ["Bytes", "300 is 00000001 00101100. i2b keeps 00101100 = 44 and copies its top bit into the sign. 200 is 11001000; that leading 1 makes it negative: 200 - 256 = -56."],
      ["Memory", "Casting a primitive makes a new value in a new slot; the original variable is untouched. trips is still 300 after small is created."]
    ],
    rules: [
      "Widening is automatic; narrowing needs an explicit (type) cast.",
      "double to int truncates towards zero; use Math.round to round.",
      "int to byte keeps the low 8 bits, so values wrap around silently.",
      "Even widening long to float or double can lose precision for very large values."
    ],
    mistake: {
      bad: `double amount = 0.29;
int paise = (int) amount * 100;`,
      good: `double amount = 0.29;
long paise = Math.round(amount * 100);`,
      why: "The cast binds tighter than *, so (int) 0.29 is 0 and paise becomes 0. Even (int) (amount * 100) gives 28, because 0.29 * 100 is 28.999999999999996. Round, do not truncate."
    },
    tip: "If asked what (int) 3.99 gives, say 3 and add 'casting truncates towards zero, so (int) -3.99 is -3'. Then mention Math.round and Math.floor as the right tools when you actually want rounding.",
    check: {
      q: "What does (byte) 256 evaluate to?",
      options: ["256", "0", "-1", "Compile error"],
      answer: 1,
      why: "256 in binary is 1 00000000. The cast keeps only the lowest 8 bits, which are all zero, so the result is 0."
    }
  },
  {
    id: "type-promotion",
    title: "Automatic type promotion in expressions",
    icon: "⬆️",
    hook: "Two small byte numbers multiplied together can easily cross 127, so Java does the maths in a bigger box before it even starts.",
    remember: "byte, short and char get promoted to int, like small coins counted as rupees before adding.",
    explain: [
      "Whenever byte, short or char values take part in arithmetic, Java first promotes them to int. So byte * byte is an int, even if both bytes are tiny. This stops intermediate results from overflowing a small box.",
      "Then the widest type in the expression wins: if any operand is long the result is long, else if any is float the result is float, else if any is double it is double. One double in the mix makes the whole thing double.",
      "That is why byte b = 10; b = b * 2; fails: the right side is an int and an int will not fit into a byte without a cast. Compound operators like *= and += quietly add that cast for you, which can hide overflow."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "🔢", t: "byte, short, char", s: "always promoted to int first" },
        { i: "📏", t: "any long?", s: "whole expression becomes long" },
        { i: "🪶", t: "any float?", s: "whole expression becomes float" },
        { i: "🏋️", t: "any double?", s: "whole expression becomes double" }
      ]
    },
    code: {
      file: "CanteenPromo",
      src: `public class CanteenPromo {
    public static void main(String[] args) {
        byte plates = 40;
        byte factor = 4;
        int result = plates * factor;
        System.out.println("byte * byte = " + result);

        byte stock = 100;
        stock *= 2;
        System.out.println("stock *= 2 gives " + stock);

        short a = 10, b = 20;
        int sum = a + b;
        System.out.println("short + short = " + sum);

        char c = 'a';
        System.out.println("char + int = " + (c + 1));

        int pieces = 7;
        long big = 3_000_000_000L;
        float rate = 1.5f;
        double discount = 0.25;
        System.out.println("int * long = " + (pieces * big));
        System.out.println("int * float = " + (pieces * rate));
        System.out.println("float * double = " + (rate * discount));
    }
}`,
      output: `byte * byte = 160
stock *= 2 gives -56
short + short = 30
char + int = 98
int * long = 21000000000
int * float = 10.5
float * double = 0.375`
    },
    behind: [
      ["JVM", "The real reason for promotion: the JVM has no byte or short maths at all. There is iadd, ladd, fadd and dadd, but no badd. Bytes are loaded with iload and multiplied with imul as ints."],
      ["javac", "plates * factor compiles to iload, iload, imul. For pieces * big javac inserts i2l before lmul, and for rate * discount it inserts f2d before dmul."],
      ["Bytes", "stock *= 2 compiles to iload, iconst_2, imul, i2b, istore. The hidden i2b turns 200 (11001000) into -56 without any warning."],
      ["Memory", "Promotion happens only on the operand stack while computing. stock still occupies its own slot and is stored back as a byte value after i2b."]
    ],
    rules: [
      "byte, short and char are promoted to int in every arithmetic expression.",
      "The result type is the widest operand: int, then long, then float, then double.",
      "Assigning the result to a smaller type needs a cast.",
      "x op= y means x = (type of x) (x op y), so compound assignment can overflow silently."
    ],
    mistake: {
      bad: `byte level = 10;
level = level * 2;`,
      good: `byte level = 10;
level = (byte) (level * 2);   // or level *= 2;`,
      why: "level * 2 is an int because of promotion, so storing it back into a byte is a possible lossy conversion. Cast it, or use *= which casts for you."
    },
    tip: "A classic: 'Why does b = b + 1 fail but b += 1 compile for a byte?' Answer that + promotes to int, while compound assignment is defined to include a cast back to the left side's type. Then warn that the hidden cast can wrap values.",
    check: {
      q: "What is the type of 'a' + (short) 2 + 3L?",
      options: ["char", "int", "long", "short"],
      answer: 2,
      why: "char and short are promoted to int first, then the long operand 3L widens the whole expression to long."
    }
  },
  {
    id: "arrays-1d",
    title: "One-dimensional arrays",
    icon: "🏏",
    hook: "A cricket scorecard does not create batter1, batter2 ... batter11. It keeps one numbered list of runs.",
    remember: "An array is a row of numbered lockers, all one size, numbering starts at 0.",
    explain: [
      "An array is one variable that holds many values of the same type, stored side by side and numbered from 0. int[] runs = new int[5]; creates five int slots: runs[0] to runs[4].",
      "The variable runs is not the array itself. It is a reference on the stack that points to the real array object on the heap. new fills every slot with a default: 0 for numbers, false for boolean, null for objects.",
      "Every array knows its size through runs.length, and the size can never change. Ask for runs[5] in a 5-slot array and Java throws ArrayIndexOutOfBoundsException instead of reading random memory like C does."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "runs", type: "int[]", ref: "h1" },
        { name: "total", type: "int", val: "180" }
      ],
      heap: [
        { id: "h1", type: "int[] (length 5)", fields: [["[0]", "34"], ["[1]", "7"], ["[2]", "88"], ["[3]", "0"], ["[4]", "51"]] }
      ]
    },
    code: {
      file: "MatchScores",
      src: `public class MatchScores {
    public static void main(String[] args) {
        int[] runs = new int[5];
        System.out.println("Fresh array: " + runs[0] + " " + runs[4]);

        runs[0] = 34;
        runs[1] = 7;
        runs[2] = 88;
        runs[3] = 0;
        runs[4] = 51;

        int total = 0;
        for (int i = 0; i < runs.length; i++) {
            total += runs[i];
        }
        System.out.println("Batters: " + runs.length);
        System.out.println("Team total: " + total);
        System.out.println("Third batter: " + runs[2]);

        String[] players = new String[2];
        boolean[] out = new boolean[2];
        System.out.println("Defaults: " + players[0] + ", " + out[1]);

        try {
            runs[5] = 12;
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}`,
      output: `Fresh array: 0 0
Batters: 5
Team total: 180
Third batter: 88
Defaults: null, false
Caught: Index 5 out of bounds for length 5`
    },
    behind: [
      ["javac", "new int[5] compiles to iconst_5, newarray int. new String[2] uses anewarray java/lang/String instead. runs[2] becomes aload_1, iconst_2, iaload, and runs.length becomes the arraylength instruction."],
      ["Memory", "runs is a 4-byte reference in a stack slot. On the heap the array has a header (about 12 bytes on a 64-bit JVM), a 4-byte length, then 5 x 4 bytes of data, padded to 40 bytes. The ints sit next to each other, which makes loops fast."],
      ["GC", "The heap hands out memory that is already zeroed, which is why every new array starts with 0, false or null. When no reference points to the array any more, the garbage collector reclaims it."],
      ["JVM", "Every iaload and iastore checks the index against the length first. runs[5] fails the check and throws ArrayIndexOutOfBoundsException. The JIT can remove the check inside simple loops it can prove are safe."]
    ],
    rules: [
      "Indexes start at 0; the last valid index is length - 1.",
      "Size is fixed when the array is created; length is a field, not a method.",
      "new fills slots with 0, false or null.",
      "The variable holds a reference; the elements live on the heap."
    ],
    mistake: {
      bad: `for (int i = 0; i <= runs.length; i++) {
    total += runs[i];
}`,
      good: `for (int i = 0; i < runs.length; i++) {
    total += runs[i];
}`,
      why: "With <= the loop tries runs[5] on its last round and crashes. Valid indexes run from 0 to length - 1, so the condition must be <."
    },
    tip: "If asked where arrays are stored, say: the reference is in the stack frame (for a local), the array object is always on the heap. Add that arrays are objects, so they have a length field and can be passed to methods without copying the elements.",
    check: {
      q: "After int[] marks = new int[4]; what are marks[3] and marks.length?",
      options: ["0 and 4", "garbage and 4", "0 and 3", "null and 4"],
      answer: 0,
      why: "new zero-fills every int slot, so marks[3] is 0. The array has 4 slots (indexes 0 to 3), so length is 4."
    }
  },
  {
    id: "arrays-2d",
    title: "Multidimensional and jagged arrays",
    icon: "🪑",
    hook: "An exam hall has rows and benches, but in the hostel mess one table seats 2 and another seats 6. Java arrays can model both.",
    remember: "A 2D array is a cinema hall: row then seat; jagged rows have different seat counts.",
    explain: [
      "Java has no true 2D grid. An int[][] is an array of references, and each reference points to its own int[] row. seats[1][2] means: go to row 1, then to slot 2 in that row.",
      "new int[2][3] builds the outer array and both rows in one go, giving a neat rectangle. new int[3][] builds only the outer array; each row starts as null until you create it.",
      "Because rows are separate objects they can have different lengths. That is a jagged array, perfect when students took different numbers of tests. Always use marks[s].length for the row size, never assume every row is equal."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "marks", type: "int[][]", ref: "h1" },
        { name: "row", type: "int[]", ref: "h3" }
      ],
      heap: [
        { id: "h1", type: "int[][] (length 3)", fields: [["[0]", "->h2"], ["[1]", "->h3"], ["[2]", "->h4"]] },
        { id: "h2", type: "int[] row 0", fields: [["[0]", "78"], ["[1]", "92"]] },
        { id: "h3", type: "int[] row 1", fields: [["[0]", "66"], ["[1]", "70"], ["[2]", "88"]] },
        { id: "h4", type: "int[] row 2", fields: [["[0]", "99"]] }
      ]
    },
    code: {
      file: "ExamHall",
      src: `public class ExamHall {
    public static void main(String[] args) {
        int[][] seats = new int[2][3];
        seats[1][2] = 42;
        System.out.println("Rows: " + seats.length + ", cols: " + seats[0].length);
        System.out.println("seats[1][2] = " + seats[1][2]);

        int[][] marks = new int[3][];
        marks[0] = new int[] {78, 92};
        marks[1] = new int[] {65, 70, 88};
        marks[2] = new int[] {99};

        for (int s = 0; s < marks.length; s++) {
            int sum = 0;
            for (int t = 0; t < marks[s].length; t++) {
                sum += marks[s][t];
            }
            System.out.println("Student " + s + ": count " + marks[s].length + ", total " + sum);
        }

        int[] row = marks[1];
        row[0] = 66;
        System.out.println("marks[1][0] is now " + marks[1][0]);
    }
}`,
      output: `Rows: 2, cols: 3
seats[1][2] = 42
Student 0: count 2, total 170
Student 1: count 3, total 223
Student 2: count 1, total 99
marks[1][0] is now 66`
    },
    behind: [
      ["javac", "new int[2][3] compiles to a single multianewarray instruction with 2 dimensions. new int[3][] uses anewarray [I, which makes only the outer array of row references."],
      ["JVM", "seats[1][2] is two steps: aaload fetches the row reference, then iaload fetches the int. That is two bounds checks, one per dimension."],
      ["Memory", "new int[2][3] creates 3 heap objects: the outer array plus 2 rows. The rows can sit anywhere on the heap, unlike C where a 2D array is one continuous block."],
      ["GC", "Each row is collected on its own. Setting marks[2] = null leaves the {99} row unreachable, so the garbage collector can free just that row."]
    ],
    rules: [
      "A 2D array is an array whose elements are references to 1D arrays.",
      "The first size is required; later sizes may be left empty: new int[3][].",
      "Rows can have different lengths; use arr[i].length for each row.",
      "Copying a row variable copies the reference, not the numbers."
    ],
    mistake: {
      bad: `int[][] grid = new int[][3];`,
      good: `int[][] grid = new int[3][];`,
      why: "Java builds arrays from the outside in, so it must know how many rows to make. You may skip the inner size and fill rows later, but never the outer one."
    },
    tip: "When asked 'how is a 2D array stored in Java?', draw the outer array of references pointing to separate row arrays. Mention that this is why jagged arrays are possible and why rows are not guaranteed to be contiguous in memory.",
    check: {
      q: "int[][] t = new int[3][]; What does System.out.println(t[0]); print?",
      options: ["0", "null", "[]", "ArrayIndexOutOfBoundsException"],
      answer: 1,
      why: "Only the outer array exists. Its slots hold references to rows, and references default to null until you assign a row."
    }
  },
  {
    id: "array-syntax-copy",
    title: "Array syntax, initializers and copying",
    icon: "📋",
    hook: "Sharing your notes link with a friend is not the same as giving them a photocopy. If they scribble on the link version, your notes change too.",
    remember: "Assigning an array hands over your locker key; Arrays.copyOf builds a new locker with same contents.",
    explain: [
      "Java accepts int[] a and int a[], but the first is preferred because the whole type, int[], stays in one place. The difference matters in multi-variable lines: int[] a, b makes two arrays, while int a[], b makes one array and one plain int.",
      "An initializer creates and fills an array in one step: int[] jersey = {7, 18, 45}; The size is counted for you. The short {...} form only works on the declaration line; later you must write new int[] {...}.",
      "b = a does not copy the array. It copies the reference, so both names point to the same object and a change through one is seen through the other. To get a real copy use a.clone() or Arrays.copyOf(a, newLength)."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "a", type: "int[]", ref: "h1" },
        { name: "b", type: "int[]", ref: "h1" },
        { name: "jersey", type: "int[]", ref: "h2" },
        { name: "backup", type: "int[]", ref: "h3" }
      ],
      heap: [
        { id: "h1", type: "int[] shared by a and b", fields: [["[0]", "99"], ["[1]", "20"]] },
        { id: "h2", type: "int[] original", fields: [["[0]", "7"], ["[1]", "18"], ["[2]", "45"]] },
        { id: "h3", type: "int[] clone", fields: [["[0]", "10"], ["[1]", "18"], ["[2]", "45"]] }
      ]
    },
    code: {
      file: "SquadCopy",
      src: `import java.util.Arrays;

public class SquadCopy {
    public static void main(String[] args) {
        int[] jersey = {7, 18, 45};
        int squad[] = {1, 2, 3};
        int[] a, b;
        int c[], d;
        a = new int[] {10, 20};
        b = a;
        d = 5;
        c = new int[] {d};
        System.out.println("jersey " + Arrays.toString(jersey) + ", squad " + Arrays.toString(squad));
        System.out.println("c = " + Arrays.toString(c) + ", d is a plain int: " + d);

        b[0] = 99;
        System.out.println("After b[0] = 99, a[0] = " + a[0] + ", same object? " + (a == b));

        int[] backup = jersey.clone();
        int[] longer = Arrays.copyOf(jersey, 5);
        backup[0] = 10;
        System.out.println("jersey " + Arrays.toString(jersey));
        System.out.println("backup " + Arrays.toString(backup));
        System.out.println("longer " + Arrays.toString(longer));
        System.out.println("jersey == backup? " + (jersey == backup));
        System.out.println("same contents as a clone? " + Arrays.equals(jersey, jersey.clone()));
    }
}`,
      output: `jersey [7, 18, 45], squad [1, 2, 3]
c = [5], d is a plain int: 5
After b[0] = 99, a[0] = 99, same object? true
jersey [7, 18, 45]
backup [10, 18, 45]
longer [7, 18, 45, 0, 0]
jersey == backup? false
same contents as a clone? true`
    },
    behind: [
      ["Bytes", "An initializer is not magic. {7, 18, 45} compiles to iconst_3, newarray int, then dup, index, value, iastore for every element. A huge initializer means a huge method in the class file."],
      ["javac", "In int c[], d the brackets after a name belong only to that name, so c is int[] and d is int. In int[] a, b the brackets are part of the type, so both are int[]."],
      ["JVM", "b = a is just aload then astore: 4 bytes of reference copied, no elements touched. clone() on an array is a JVM intrinsic that copies the element block in one go; Arrays.copyOf uses System.arraycopy and pads extra slots with 0."],
      ["Memory", "clone is shallow. Cloning an int[][] copies the row references, so both outer arrays still share the same rows. A deep copy must clone every row."]
    ],
    rules: [
      "Prefer int[] a over int a[]; keep the type in one place.",
      "{...} initializers work only in a declaration; elsewhere use new int[] {...}.",
      "Assignment copies references; use clone() or Arrays.copyOf for a new array.",
      "== compares references; Arrays.equals compares contents."
    ],
    mistake: {
      bad: `int[] marks;
marks = {90, 80, 70};`,
      good: `int[] marks;
marks = new int[] {90, 80, 70};`,
      why: "The bare {...} shorthand is allowed only when the variable is declared on the same line. Anywhere else the compiler needs new int[] to know what type of array to build."
    },
    tip: "If asked about copying arrays, mention three levels: reference copy (b = a), shallow copy (clone, Arrays.copyOf, System.arraycopy) and deep copy (copy every nested object yourself). Explaining why clone on a 2D array is shallow impresses interviewers.",
    check: {
      q: "Given int[] p, q[]; what are the types of p and q?",
      options: ["both int[]", "p is int[], q is int[][]", "p is int, q is int[]", "Compile error"],
      answer: 1,
      why: "int[] applies to every name in the line, and the extra [] after q adds one more dimension just for q. Legal, but confusing, which is why style guides ban mixing the two forms."
    }
  },
  {
    id: "var-inference",
    title: "var: local variable type inference",
    icon: "🪄",
    hook: "Why type ArrayList<String> twice in one line when the right side already says exactly what it is?",
    remember: "var is a parcel label filled from what is inside; the type stays fixed forever.",
    explain: [
      "Since Java 10 you can write var instead of a type for a local variable that is initialized on the same line. The compiler looks at the right side and fills in the type for you: var cups = 3; makes an int.",
      "var is not dynamic typing like JavaScript or Python. The type is fixed forever at compile time. After var cups = 3; writing cups = \"three\"; is still a compile error.",
      "var works only for local variables with an initializer, including for loop counters. It is not allowed for fields, method parameters or return types, and not with null or a bare {...} array initializer, because there is nothing to infer from. Use it when the type is obvious from the right side."
    ],
    visual: {
      type: "fan",
      from: { i: "🪄", t: "var", s: "javac reads the right side" },
      to: [
        { i: "🔢", t: "int", s: "var cups = 3" },
        { i: "🎯", t: "double", s: "var price = 12.5" },
        { i: "🧵", t: "String", s: "var item = \"Masala chai\"" },
        { i: "🗄️", t: "int[]", s: "var tables = new int[] {2, 4, 6}" },
        { i: "📋", t: "ArrayList<String>", s: "var orders = new ArrayList<String>()" }
      ]
    },
    code: {
      file: "VarCafe",
      src: `import java.util.ArrayList;

public class VarCafe {
    public static void main(String[] args) {
        var cups = 3;
        var price = 12.5;
        var item = "Masala chai";
        var paid = true;
        var tables = new int[] {2, 4, 6};
        var orders = new ArrayList<String>();
        orders.add("Vada pav");
        orders.add("Cold coffee");

        System.out.println(item + " x " + cups + " = " + (cups * price));
        System.out.println("paid: " + paid + ", tables: " + tables.length);
        System.out.println("orders: " + orders);

        var big = 5_000_000_000L;
        var letter = 'Z';
        System.out.println("big is a long: " + (big + 1));
        System.out.println("letter + 1 = " + (letter + 1));

        for (var i = 0; i < 2; i++) {
            System.out.println("Token " + (i + 1) + " ready");
        }
    }
}`,
      output: `Masala chai x 3 = 37.5
paid: true, tables: 3
orders: [Vada pav, Cold coffee]
big is a long: 5000000001
letter + 1 = 91
Token 1 ready
Token 2 ready`
    },
    behind: [
      ["javac", "Inference happens once, during compilation, using the type of the initializer expression. 3 gives int, 5_000_000_000L gives long, 'Z' gives char. Without the L, var big = 5_000_000_000 would fail as too large for an int."],
      ["Bytes", "The class file has no idea var was used. javap shows the same istore, dstore and astore instructions, and the LocalVariableTable lists real descriptors like I, D and Ljava/util/ArrayList;."],
      ["JVM", "Because the bytecode is identical to spelling the types out, var has zero runtime cost. It is purely a reading and writing convenience."],
      ["Runtime", "var is a reserved type name, not a keyword, so old code with int var = 5; still compiles. You just cannot name a class var."]
    ],
    rules: [
      "Only for local variables (and loop variables) that have an initializer.",
      "Not for fields, parameters, return types, null or bare {...} initializers.",
      "The inferred type is fixed; var never means 'any type'.",
      "Use var when the right side makes the type obvious; spell it out when it does not."
    ],
    mistake: {
      bad: `var marks = {90, 85, 77};`,
      good: `var marks = new int[] {90, 85, 77};`,
      why: "A bare {...} does not say what kind of array it is, so javac has nothing to infer from. Writing new int[] gives it the type."
    },
    tip: "If asked 'does var make Java dynamically typed?', say no: the compiler infers a single static type and writes it into the bytecode. Then add a readability point: var x = getData(); hides the type, so good teams use var only when the type is clear.",
    check: {
      q: "Which line compiles?",
      options: ["var x;", "var y = null;", "var z = new int[3];", "var w = {1, 2};"],
      answer: 2,
      why: "new int[3] clearly has type int[]. The others give javac nothing to infer from: no initializer, null, or a bare array initializer."
    }
  },
  {
    id: "strings-first-look",
    title: "A first look at Strings",
    icon: "🧵",
    hook: "Your UPI id, your name on the hostel register and every chat message are all text, and Java handles text with String.",
    remember: "A String is a printed exam paper: you cannot edit it, only print a new one.",
    explain: [
      "String is not a primitive like int or char. It is a class, so every String value is an object on the heap and your variable holds a reference to it. Java just gives it special treatment: you can write \"chai\" without new.",
      "Strings are immutable: once made they never change. Methods like toUpperCase() and + return brand new String objects and leave the original alone. That makes strings safe to share between many variables.",
      "Since they are objects, == checks whether two references point to the same object, not whether the text matches. Identical literals share one object from the string pool, so == sometimes looks like it works. Always compare text with equals()."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "first", type: "String", ref: "h1" },
        { name: "second", type: "String", ref: "h1" },
        { name: "typed", type: "String", ref: "h2" },
        { name: "order", type: "String", ref: "h3" }
      ],
      heap: [
        { id: "h1", type: "String (pool)", fields: [["text", "chai"], ["length", "4"]] },
        { id: "h2", type: "String (new)", fields: [["text", "chai"], ["length", "4"]] },
        { id: "h3", type: "String", fields: [["text", "chai latte"], ["length", "10"]] }
      ]
    },
    code: {
      file: "UpiNames",
      src: `public class UpiNames {
    public static void main(String[] args) {
        String first = "chai";
        String second = "chai";
        String typed = new String("chai");

        System.out.println("first == second: " + (first == second));
        System.out.println("first == typed: " + (first == typed));
        System.out.println("first.equals(typed): " + first.equals(typed));

        String order = first;
        order = order + " latte";
        System.out.println("order: " + order + ", first still: " + first);

        String upi = "riya@okbank";
        System.out.println("length: " + upi.length());
        System.out.println("charAt(0): " + upi.charAt(0));
        System.out.println("upper: " + upi.toUpperCase() + ", original: " + upi);

        System.out.println("1 + 2 + \\"3\\" = " + (1 + 2 + "3"));
        System.out.println("\\"1\\" + 2 + 3 = " + ("1" + 2 + 3));
    }
}`,
      output: `first == second: true
first == typed: false
first.equals(typed): true
order: chai latte, first still: chai
length: 11
charAt(0): r
upper: RIYA@OKBANK, original: riya@okbank
1 + 2 + "3" = 33
"1" + 2 + 3 = 123`
    },
    behind: [
      ["javac", "\"chai\" is written once into the class file's constant pool. Both first and second load it with the same ldc instruction. 1 + 2 + \"3\" is folded to \"33\" at compile time, while order + \" latte\" becomes an invokedynamic call to makeConcatWithConstants."],
      ["ClassLoader", "The first time an ldc for \"chai\" runs, the JVM interns it: it puts one String object in the string pool and returns that same reference every time after. new String(\"chai\") skips the pool and makes a separate object."],
      ["Memory", "A String object holds a byte[] plus a coder flag. Since Java 9, compact strings store English text at 1 byte per char and switch to 2 bytes only when needed, for example for Hindi text."],
      ["GC", "order + \" latte\" creates a new object and the old reference is just replaced. Intermediate strings nobody points to become garbage. The pool itself lives on the heap and unused pooled strings can be collected too."]
    ],
    rules: [
      "String is a class; variables hold references to immutable objects.",
      "Compare text with equals(), never with ==.",
      "+ with a String on either side means concatenation, evaluated left to right.",
      "length() is a method for Strings; length is a field for arrays."
    ],
    mistake: {
      bad: `if (input == "admin") {
    System.out.println("Welcome");
}`,
      good: `if ("admin".equals(input)) {
    System.out.println("Welcome");
}`,
      why: "Text typed by a user or read from a file is a new object, so == compares two different references and fails. Putting the literal first also avoids a NullPointerException when input is null."
    },
    tip: "For 'Why are Strings immutable?', give three reasons: they can be shared safely through the string pool, they are thread safe without locks, and their hashCode can be cached, which makes them excellent HashMap keys.",
    check: {
      q: "String s = \"hi\"; s.toUpperCase(); System.out.println(s); prints?",
      options: ["HI", "hi", "Hi", "Compile error"],
      answer: 1,
      why: "toUpperCase() returns a new String, and that result was thrown away. s still points to the original, unchanged \"hi\". Write s = s.toUpperCase(); to keep it."
    }
  }
];
