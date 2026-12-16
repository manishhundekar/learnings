// Topic 3 extras: Operators and Control Flow
export default {
  id: 3,
  analogy: {
    icon: "🏏",
    title: "A cricket match run by sharp umpires",
    mantra: "Operators keep score, conditions make the calls, loops bowl the overs.",
    pairs: [
      ["Arithmetic operators", "The scorer adding runs and counting overs"],
      ["Relational and logical operators", "Umpire checks that only answer out or not out"],
      ["if and else", "The umpire's call: finger up, or play on"],
      ["switch", "Signal board: four, six or wide, each jumps to its own action"],
      ["Loops", "Bowling ball after ball until the over is done"],
      ["break and continue", "Rain stops play; a dead ball skips to the next delivery"]
    ]
  },

  examples: [
    {
      icon: "📲",
      title: "Short-circuit saves the payment",
      scenario: "A UPI app checks balance before asking for your PIN, and never crashes on a missing UPI id.",
      visual: {
        type: "compare",
        left: { i: "⚡", t: "&& and ||", items: ["stop early when sure", "right side may skip", "safe null checks"] },
        right: { i: "🔁", t: "& | ^", items: ["always run both sides", "side effects happen", "^ = exactly one true"] }
      },
      code: {
        file: "ShortCircuit",
        src: `public class ShortCircuit {
    static int checks = 0;

    static boolean pinOk() {
        checks++;
        return true;
    }

    public static void main(String[] args) {
        int balance = 500, amount = 1200;
        boolean pay1 = balance >= amount && pinOk(); // pinOk() skipped
        System.out.println("&& -> " + pay1 + ", checks " + checks);
        boolean pay2 = balance >= amount & pinOk();  // both sides run
        System.out.println("&  -> " + pay2 + ", checks " + checks);
        boolean alert = balance < 1000 ^ amount < 1000;
        System.out.println("^  -> " + alert);

        String upi = null;
        if (upi != null && upi.endsWith("@okaxis")) {
            System.out.println("Valid UPI id");
        } else {
            System.out.println("No UPI id, no crash");
        }
    }
}`,
        output: `&& -> false, checks 0
&  -> false, checks 1
^  -> true
No UPI id, no crash`
      },
      explain: [
        "&& sees false on the left and jumps past pinOk().",
        "& evaluates both sides, so checks becomes 1.",
        "upi.endsWith never runs on null, so no NullPointerException."
      ],
      takeaway: "Use && and || by default; they are faster and safer."
    },
    {
      icon: "🚆",
      title: "Labeled break finds a seat",
      scenario: "An IRCTC style seat finder scans a coach grid and stops at the first free seat.",
      visual: {
        type: "flow",
        steps: [
          { i: "🔎", t: "Row 0", s: "all booked" },
          { i: "⏭️", t: "continue", s: "skip booked" },
          { i: "💺", t: "Row 1 col 1", s: "free seat!" },
          { i: "🛑", t: "break search", s: "exit both loops" }
        ]
      },
      code: {
        file: "SeatFinder",
        src: `public class SeatFinder {
    public static void main(String[] args) {
        int[][] coach = {{1, 1, 1}, {1, 0, 1}, {0, 0, 1}}; // 1 = booked
        int foundRow = -1, foundCol = -1;

        search:
        for (int r = 0; r < coach.length; r++) {
            for (int c = 0; c < coach[r].length; c++) {
                if (coach[r][c] == 1) continue;
                foundRow = r;
                foundCol = c;
                break search; // leaves BOTH loops
            }
            System.out.println("Row " + r + " full");
        }
        System.out.println("Seat at row " + foundRow + ", col " + foundCol);
    }
}`,
        output: `Row 0 full
Seat at row 1, col 1`
      },
      explain: [
        "continue jumps to the next column of the inner loop.",
        "break search exits the loop labelled search, skipping the row message.",
        "A plain break would only leave the inner loop."
      ],
      takeaway: "Label the outer loop to escape nested loops in one jump."
    },
    {
      icon: "🛵",
      title: "Switch fall-through on purpose",
      scenario: "A food delivery tracker lists every stage still to come after your current stage.",
      visual: {
        type: "flow",
        steps: [
          { i: "🎯", t: "case 2", s: "match found" },
          { i: "🛵", t: "On the way", s: "printed" },
          { i: "⬇️", t: "fall into 3", s: "no break yet" },
          { i: "📦", t: "Delivered", s: "then break" }
        ]
      },
      code: {
        file: "OrderStatus",
        src: `public class OrderStatus {
    public static void main(String[] args) {
        int stage = 2; // 1 placed, 2 cooking, 3 on the way
        System.out.println("Still to come:");
        switch (stage) {
            case 1:
                System.out.println(" - Cooking");
            case 2:
                System.out.println(" - On the way");
            case 3:
                System.out.println(" - Delivered");
                break;
            default:
                System.out.println(" - Unknown stage");
        }

        String day = "SAT";
        String fee = switch (day) {
            case "SAT", "SUN" -> "Weekend: free delivery";
            default -> "Delivery Rs.30";
        };
        System.out.println(fee);
    }
}`,
        output: `Still to come:
 - On the way
 - Delivered
Weekend: free delivery`
      },
      explain: [
        "switch jumps straight to case 2, skipping case 1.",
        "Without break, execution falls into case 3 too.",
        "Arrow cases never fall through and can return a value."
      ],
      takeaway: "Fall-through is a feature when planned, a bug when forgotten."
    },
    {
      icon: "❤️",
      title: "Tiny operators, big effects",
      scenario: "Instagram likes, OTP retries and odd or even posts: small operators deciding what you see.",
      visual: {
        type: "chips",
        cols: 2,
        items: [
          ["a++", "use, then add 1"],
          ["++a", "add 1, then use"],
          ["-17 % 5", "-2: sign of left side"],
          ["2 + 3 * 4", "14: * goes first"],
          ["likes += 5", "hidden cast inside"],
          ["do { } while", "runs at least once"]
        ]
      },
      code: {
        file: "Operators",
        src: `public class Operators {
    public static void main(String[] args) {
        int a = 5;
        int b = a++ + ++a; // 5 + 7
        System.out.println("a=" + a + " b=" + b);
        System.out.println(17 / 5 + " " + 17 % 5 + " " + -17 % 5);

        int x = 2 + 3 * 4, y = (2 + 3) * 4;
        System.out.println(x + " " + y);

        short likes = 10;
        likes += 5; // compound assignment casts back to short
        int attempts = 0;
        do {
            attempts++;
        } while (attempts < 3);

        for (var i = 1; i <= 3; i++) {
            System.out.print(i % 2 == 0 ? "even " : "odd ");
        }
        System.out.println(likes + " " + attempts);
    }
}`,
        output: `a=7 b=12
3 2 -2
14 20
odd even odd 15 3`
      },
      explain: [
        "a++ pushes 5 then bumps a; ++a bumps to 7 then pushes.",
        "var i is inferred as int at compile time.",
        "likes += 5 compiles as likes = (short)(likes + 5)."
      ],
      takeaway: "When precedence feels unclear, add parentheses."
    }
  ],

  interview: [
    {
      q: "What is the difference between = and ==?",
      a: "= assigns a value to a variable. == compares two values: for primitives it compares the values, for objects it checks whether both references point to the same object.",
      tip: "Bonus points for mentioning == on objects compares references.",
      level: "easy"
    },
    {
      q: "while vs do-while?",
      a: "while checks the condition first, so the body may run zero times. do-while runs the body once, then checks. Use it for menus or retry prompts.",
      tip: "Give a real use: OTP retry or menu loop.",
      level: "easy"
    },
    {
      q: "int i = 5; i = i++; What is i?",
      a: "Still 5. i++ saves the old value 5, increments i to 6, then the assignment writes the saved 5 back into i.",
      tip: "Classic trap. Explain the saved old value step by step.",
      level: "medium"
    },
    {
      q: "What is the difference between & and &&?",
      a: "&& short-circuits: if the left side is false, the right side is skipped. & always evaluates both sides on booleans, and on ints it is bitwise AND (6 & 3 = 2).",
      tip: "Mention both meanings of &: logical and bitwise.",
      level: "medium"
    },
    {
      q: "What does Math.abs(Integer.MIN_VALUE) return?",
      a: "-2147483648, still negative. +2147483648 does not fit in an int, so negating MIN_VALUE overflows back to itself. Math.absExact throws instead.",
      tip: "Tests overflow awareness. Mention two's complement asymmetry.",
      level: "hard"
    },
    {
      q: "Which types can a switch work on?",
      a: "Classic switch: byte, short, char, int, their wrappers, String and enums. Java 21 pattern switch accepts any reference type. Primitive long, float, double and boolean selectors are not allowed.",
      tip: "Saying long works is the trap.",
      level: "hard"
    }
  ],

  pitfalls: [
    {
      title: "Forgotten break",
      bad: `case 1: System.out.println("One");
case 2: System.out.println("Two");`,
      good: `case 1: System.out.println("One"); break;
case 2: System.out.println("Two"); break;`,
      why: "Without break, case 1 falls through and prints Two as well."
    },
    {
      title: "Semicolon after if",
      bad: `if (balance < 0);
    blockCard();`,
      good: `if (balance < 0)
    blockCard();`,
      why: "The stray ; is an empty statement, so blockCard() always runs."
    },
    {
      title: "Comparing doubles with ==",
      bad: `if (0.1 + 0.2 == 0.3) pay();`,
      good: `if (Math.abs(0.1 + 0.2 - 0.3) < 1e-9) pay();`,
      why: "Binary rounding makes the sum 0.30000000000000004, so == is false."
    }
  ],

  quizMore: [
    {
      q: "int i = 5; int j = i++ * 2; What is j?",
      options: ["10", "12", "11", "5"],
      answer: 0,
      why: "i++ gives the old value 5 to the expression, then i becomes 6."
    },
    {
      q: "What does System.out.println(1 + 2 + \"3\" + 4 + 5); print?",
      options: ["12345", "3345", "339", "15"],
      answer: 1,
      why: "Left to right: 1 + 2 = 3, then string joining gives \"33\", \"334\", \"3345\"."
    },
    {
      q: "What is -7 % 3 in Java?",
      options: ["2", "1", "-2", "-1"],
      answer: 3,
      why: "The remainder takes the sign of the left operand. Math.floorMod(-7, 3) gives 2."
    }
  ],

  deep: [
    {
      title: "Precedence ladder",
      points: [
        "Higher rungs bind first: * beats +, + beats ==, == beats &&.",
        "Assignment and ?: sit at the bottom and group right to left.",
        "Parentheses beat everything and make intent obvious."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "1️⃣", t: "() [] .", s: "highest" },
          { i: "2️⃣", t: "++ -- ! cast", s: "unary" },
          { i: "3️⃣", t: "* / %", s: "multiply" },
          { i: "4️⃣", t: "+ -", s: "add" },
          { i: "5️⃣", t: "< > == !=", s: "compare" },
          { i: "6️⃣", t: "&& || ?: =", s: "lowest" }
        ]
      }
    },
    {
      title: "Boolean logical operators",
      points: [
        "& and | always evaluate both sides.",
        "&& and || stop as soon as the answer is known.",
        "^ is XOR: true when exactly one side is true."
      ],
      visual: {
        type: "chips",
        cols: 3,
        items: [
          ["a & b", "both run"],
          ["a && b", "stop if a false"],
          ["a | b", "both run"],
          ["a || b", "stop if a true"],
          ["a ^ b", "true if different"],
          ["!a", "flip it"]
        ]
      }
    },
    {
      title: "var in loops",
      points: [
        "for (var i = 0; ...) infers int from the initializer.",
        "for (var s : names) infers the element type, here String.",
        "var works only for locals with an initializer, never fields."
      ],
      visual: {
        type: "compare",
        left: { i: "✍️", t: "Explicit", items: ["for (int i = 0; ...)", "for (String s : names)"] },
        right: { i: "🪄", t: "var", items: ["for (var i = 0; ...)", "for (var s : names)"] }
      }
    }
  ],

  underTheHood: [
    {
      title: "How if becomes a jump",
      points: [
        "Bytecode has no if blocks, only compare-and-jump instructions.",
        "if (score >= 50) compiles to if_icmplt, jumping to else.",
        "The then part ends with goto to skip the else part."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "📥", t: "iload_1", s: "push score" },
          { i: "5️⃣", t: "bipush 50", s: "push 50" },
          { i: "↪️", t: "if_icmplt", s: "less? go else" },
          { i: "✅", t: "PASS code", s: "then goto end" }
        ]
      }
    },
    {
      title: "Short-circuit is just jumps",
      points: [
        "There is no && instruction in the JVM.",
        "javac tests the left side, then ifeq jumps past the right side.",
        "That jump is why the right side may never run."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "🅰️", t: "eval left", s: "push boolean" },
          { i: "↪️", t: "ifeq", s: "false? jump" },
          { i: "🅱️", t: "eval right", s: "only if true" },
          { i: "🏁", t: "result", s: "both met here" }
        ]
      }
    },
    {
      title: "Overflow wraps, % keeps sign",
      points: [
        "Integer.MAX_VALUE + 1 wraps silently to -2147483648.",
        "Math.addExact throws ArithmeticException instead of wrapping.",
        "-7 % 3 is -1; Math.floorMod(-7, 3) is 2."
      ],
      visual: { type: "bits", label: "Integer.MAX_VALUE + 1", value: -2147483648, width: 32 }
    }
  ]
};
