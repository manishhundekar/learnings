// Topic 2 extras: Data Types, Variables and Arrays
export default {
  id: 2,
  analogy: {
    icon: "🍱",
    title: "Every value lives in the right container",
    mantra: "Pick the right box, label it, and know where it lives.",
    pairs: [
      ["byte, short, int, long", "Cup sizes from cutting chai to jumbo mug"],
      ["float and double", "Measuring jugs, double has the finer markings"],
      ["Variable", "A labelled lunch box you can refill"],
      ["Casting", "Pouring a big mug into a small cup, spills possible"],
      ["Array", "A row of same-size lockers numbered from 0"],
      ["String", "A printed bill: to change it, print a new one"]
    ]
  },

  examples: [
    {
      icon: "☕",
      title: "Matrix addition for chai sales",
      scenario: "A chai chain has 3 outlets selling tea, coffee and snacks. Add Monday and Tuesday sales grids.",
      visual: {
        type: "flow",
        steps: [
          { i: "📅", t: "mon[i][j]", s: "Monday sales" },
          { i: "➕", t: "tue[i][j]", s: "Tuesday sales" },
          { i: "📦", t: "sum[i][j]", s: "store result" },
          { i: "🖨️", t: "printf %4d", s: "aligned grid" }
        ]
      },
      code: {
        file: "MatrixAdd",
        src: `public class MatrixAdd {
    public static void main(String[] args) {
        int n = 3;
        int[][] mon = {{10, 20, 30}, {5, 15, 25}, {8, 12, 16}};
        int[][] tue = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        int[][] sum = new int[n][n];

        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                sum[i][j] = mon[i][j] + tue[i][j];
            }
        }

        System.out.println("Total sales (rows = outlets):");
        for (int[] row : sum) {
            for (int v : row) {
                System.out.printf("%4d", v);
            }
            System.out.println();
        }
    }
}`,
        output: `Total sales (rows = outlets):
  11  22  33
   9  20  31
  15  20  25`
      },
      explain: [
        "new int[n][n] creates 3 row arrays, every cell starts at 0.",
        "Outer loop picks a row, inner loop walks its columns.",
        "%4d pads each number to 4 characters for neat columns."
      ],
      takeaway: "Same position in both grids, add, store. That is matrix addition."
    },
    {
      icon: "🔋",
      title: "Casting a phone battery",
      scenario: "Battery shows 87.9 percent, the app stores whole numbers, and two byte values multiply beyond a byte.",
      visual: { type: "bits", label: "byte squeezed = (byte) 150", value: -106, width: 8 },
      code: {
        file: "Casting",
        src: `public class Casting {
    public static void main(String[] args) {
        double battery = 87.9;
        int shown = (int) battery;      // narrowing drops the decimals
        long saved = shown;             // widening needs no cast
        byte a = 50, b = 3;
        int product = a * b;            // byte * byte gives an int
        byte squeezed = (byte) product; // 150 does not fit in a byte
        char grade = 'A';
        int code = grade + 1;           // char is promoted to int

        System.out.println(shown + " " + saved + " " + product);
        System.out.println(squeezed + " " + code + " " + (char) code);
        float price = 99.99f;
        System.out.println(price * 2 + " " + 7 / 2 + " " + 7 / 2.0);
    }
}`,
        output: `87 87 150
-106 66 B
199.98 3 3.5`
      },
      explain: [
        "(int) cuts 87.9 to 87, no rounding happens.",
        "a * b is computed as int; byte cannot hold 150, so it wraps.",
        "7 / 2 is integer division; one double operand makes it 3.5."
      ],
      takeaway: "Widening is free. Narrowing needs a cast and can lie."
    },
    {
      icon: "📝",
      title: "Jagged exam results",
      scenario: "Weekly exam results: Aarav wrote 2 tests, Diya 3 and Kabir 4. One grid, rows of different lengths.",
      visual: {
        type: "memory",
        stack: [{ name: "marks", type: "int[][]", ref: "h1" }],
        heap: [
          { id: "h1", type: "int[][]", fields: [["length", "3"], ["[0]", "->h2"], ["[1]", "->h3"], ["[2]", "->h4"]] },
          { id: "h2", type: "int[]", fields: [["[0]", "78"], ["[1]", "92"]] },
          { id: "h3", type: "int[]", fields: [["[0]", "65"], ["[1]", "70"], ["[2]", "88"]] },
          { id: "h4", type: "int[]", fields: [["[0]", "99"], ["[1]", "81"], ["[2]", "90"], ["[3]", "75"]] }
        ]
      },
      code: {
        file: "Jagged",
        src: `public class Jagged {
    public static void main(String[] args) {
        int[][] marks = new int[3][];   // rows decided later
        marks[0] = new int[]{78, 92};
        marks[1] = new int[]{65, 70, 88};
        marks[2] = new int[]{99, 81, 90, 75};
        String[] names = {"Aarav", "Diya", "Kabir"};

        for (int i = 0; i < marks.length; i++) {
            int total = 0;
            for (int m : marks[i]) {
                total += m;
            }
            System.out.println(names[i] + ": " + marks[i].length + " tests, total " + total);
        }
        System.out.println("Rows: " + marks.length);
    }
}`,
        output: `Aarav: 2 tests, total 170
Diya: 3 tests, total 223
Kabir: 4 tests, total 345
Rows: 3`
      },
      explain: [
        "A 2D array is an array of references to row arrays.",
        "Each row is its own heap object with its own length.",
        "marks.length counts rows; marks[i].length counts that row's cells."
      ],
      takeaway: "2D arrays are arrays of arrays, so rows can differ."
    },
    {
      icon: "🎟️",
      title: "Fest badges and scope",
      scenario: "A college fest prints name badges. Count them in a field, build initials inside the loop.",
      visual: {
        type: "tree",
        root: {
          i: "🏛️", t: "class Badge", s: "printed (field)",
          c: [
            { i: "▶️", t: "main()", s: "names, c, ha", c: [{ i: "🔁", t: "for loop", s: "i, initial" }] }
          ]
        }
      },
      code: {
        file: "Badge",
        src: `public class Badge {
    static int printed = 0; // field: visible in every method

    public static void main(String[] args) {
        String[] names = {"Meera", "Rohan", "Aarav"};
        for (int i = 0; i < names.length; i++) {
            char initial = names[i].charAt(0); // lives only in this loop
            printed++;
            System.out.println("Badge " + (i + 1) + ": " + initial + " " + names[i]);
        }

        char c = 'A';
        c++;
        char ha = '\\u0939'; // Hindi letter ha
        boolean done = printed == names.length;
        System.out.println(c + " " + (int) c + " " + (int) ha + " " + done);
    }
}`,
        output: `Badge 1: M Meera
Badge 2: R Rohan
Badge 3: A Aarav
B 66 2361 true`
      },
      explain: [
        "i and initial vanish when the loop ends; printed lives on.",
        "char stores a 16-bit Unicode number, so c++ moves A to B.",
        "(int) shows the number behind any char, even Hindi letters."
      ],
      takeaway: "Scope = the braces where a variable was born."
    }
  ],

  interview: [
    {
      q: "What are the default values of variables in Java?",
      a: "Fields and array cells get defaults: 0, 0.0, false, '\\u0000' and null. Local variables get no default; using one before assigning is a compile error.",
      tip: "The trap is locals. Say compile error, not zero.",
      level: "easy"
    },
    {
      q: "Why is char 2 bytes in Java but 1 byte in C?",
      a: "Java was built for Unicode from day one. A char is an unsigned 16-bit UTF-16 code unit (0 to 65535), so it can hold letters from Hindi, Tamil, Chinese and more.",
      tip: "Say Unicode and UTF-16; mention unsigned range.",
      level: "easy"
    },
    {
      q: "byte b = 10; b = b + 1; Does it compile?",
      a: "No. b + 1 is promoted to int, and int cannot go into byte without a cast. b += 1 or b++ works because compound operators insert the cast for you.",
      tip: "They want automatic promotion to int and the hidden cast in +=.",
      level: "medium"
    },
    {
      q: "What is the difference between arr.length and str.length()?",
      a: "Arrays expose length as a final field, so no brackets. String has a length() method. Collections use size(). Mixing them up is a classic compile error.",
      tip: "Field vs method vs size(): name all three.",
      level: "medium"
    },
    {
      q: "What do (byte) 200 and (int) 3.99e10 give?",
      a: "(byte) 200 keeps the low 8 bits: -56. (int) 3.99e10 is out of int range, so Java clamps it to Integer.MAX_VALUE, 2147483647. No exception in either case.",
      tip: "Integer narrowing wraps, double to int clamps. Know both.",
      level: "hard"
    },
    {
      q: "Why does 0.1 + 0.2 == 0.3 print false?",
      a: "double uses binary IEEE-754. 0.1 and 0.2 have no exact binary form, so the sum is 0.30000000000000004. Compare with a tolerance, and use BigDecimal or paise in long for money.",
      tip: "Mention IEEE-754 and BigDecimal for money.",
      level: "hard"
    }
  ],

  pitfalls: [
    {
      title: "Integer division surprise",
      bad: `double avg = 7 / 2;   // 3.0`,
      good: `double avg = 7 / 2.0; // 3.5`,
      why: "Both operands are int, so division happens in int before widening to double."
    },
    {
      title: "Looping one step too far",
      bad: `for (int i = 0; i <= a.length; i++)
    sum += a[i];`,
      good: `for (int i = 0; i < a.length; i++)
    sum += a[i];`,
      why: "Last valid index is length - 1; going past throws ArrayIndexOutOfBoundsException."
    },
    {
      title: "Big long without L",
      bad: `long views = 9000000000;`,
      good: `long views = 9_000_000_000L;`,
      why: "Number literals are int by default; this one is too large, so javac rejects it."
    }
  ],

  quizMore: [
    {
      q: "byte b = 127; b++; What is b now?",
      options: ["128", "-128", "0", "Compile error"],
      answer: 1,
      why: "byte wraps around in two's complement: one past 127 is -128."
    },
    {
      q: "int[][] g = new int[3][]; What is g[1]?",
      options: ["An empty array", "0", "null", "Compile error"],
      answer: 2,
      why: "Only the outer array exists; each row reference starts as null until assigned."
    },
    {
      q: "What is the type of 'a' + 1?",
      options: ["char", "String", "long", "int"],
      answer: 3,
      why: "char is promoted to int in arithmetic, so the result is the int 98."
    }
  ],

  deep: [
    {
      title: "Scope: where variables live",
      points: [
        "A local exists from its declaration to the closing brace.",
        "Inner blocks see outer variables, never the other way round.",
        "A local cannot reuse a name already alive in an enclosing block."
      ],
      visual: {
        type: "tree",
        root: {
          i: "🏛️", t: "class", s: "fields: everywhere",
          c: [
            { i: "▶️", t: "method", s: "params + locals", c: [{ i: "🔁", t: "loop block", s: "i dies at }" }] }
          ]
        }
      }
    },
    {
      title: "The promotion ladder",
      points: [
        "byte, short and char become int before any arithmetic.",
        "Then the result climbs to the widest operand: long, float, double.",
        "int + double gives double; long + float gives float."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "🔹", t: "byte/short", s: "and char" },
          { i: "🔷", t: "int", s: "minimum result" },
          { i: "📏", t: "long", s: "if any long" },
          { i: "🌊", t: "float", s: "if any float" },
          { i: "🌌", t: "double", s: "if any double" }
        ]
      }
    },
    {
      title: "char is a Unicode number",
      points: [
        "char is an unsigned 16-bit value from 0 to 65535.",
        "'A' is 65, 'a' is 97, '0' is 48.",
        "Write any letter as an escape: '\\u0939' is Hindi ha."
      ],
      visual: { type: "bits", label: "char c = 'A' (65)", value: 65, width: 16 }
    }
  ],

  underTheHood: [
    {
      title: "Two's complement: 127 + 1",
      points: [
        "The top bit of a byte weighs -128; the rest add up normally.",
        "127 is 01111111. Add 1 and you get 10000000 = -128.",
        "No exception: integer overflow silently wraps around."
      ],
      visual: { type: "bits", label: "byte b = 127; b++", value: -128, width: 8 }
    },
    {
      title: "Why 0.1 + 0.2 misbehaves",
      points: [
        "A double has 1 sign bit, 11 exponent bits, 52 fraction bits.",
        "0.1 is a repeating fraction in binary, so it gets rounded.",
        "0.1 + 0.2 prints 0.30000000000000004. Use BigDecimal for money."
      ],
      visual: { type: "bars", unit: "bits", rows: [["sign", 1, "+ or -"], ["exponent", 11, "bias 1023"], ["fraction", 52, "precision"]] }
    },
    {
      title: "Arrays are heap objects",
      points: [
        "An int[] has a header: mark word, class pointer and length.",
        "On 64-bit HotSpot that header is 16 bytes, then the elements.",
        "Size rounds up to 8 bytes: int[3] takes 32 bytes."
      ],
      visual: { type: "cells", label: "int[] a = {7, 8, 9} on heap", values: ["mark 8B", "class 4B", "len 3", "7", "8", "9", "pad 4B"], hi: 2 }
    }
  ]
};
