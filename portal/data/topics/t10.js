// Extras for topic 10: Enums, Wrappers and Autoboxing
export default {
  id: 10,
  analogy: {
    icon: "🍵",
    title: "A chai stall menu board and gift boxes",
    mantra: "Enums fix the menu, wrappers box the values, Java packs and unpacks for you.",
    pairs: [
      ["enum", "The fixed menu board at the chai stall"],
      ["enum constant", "One item on the board, with its own price"],
      ["values() and valueOf()", "Reading the whole board, or finding one item by name"],
      ["Wrapper class", "A gift box that holds a plain value"],
      ["Autoboxing and unboxing", "The stall packing and unpacking the boxes for you"],
      ["Integer cache", "Ready-made boxes kept on the shelf for -128 to 127"],
    ],
  },
  examples: [
    {
      icon: "🎓",
      title: "Branch from admission form",
      scenario: "The admission form sends your branch as plain text \"ECE\". valueOf turns it into a safe Department constant.",
      visual: {
        type: "flow",
        steps: [
          { i: "📝", t: "\"ECE\"", s: "String input" },
          { i: "🔁", t: "valueOf()", s: "text -> constant" },
          { i: "🏷️", t: "Department.ECE", s: "ordinal 2" },
          { i: "🔀", t: "switch", s: "pick block" },
          { i: "🏫", t: "Circuit Block", s: "result" }
        ]
      },
      code: {
        file: "Admission",
        src: `public class Admission {
    public static void main(String[] args) {
        String input = "ECE"; // pretend the form sent this text
        Department d = Department.valueOf(input);
        System.out.println(d + " -> ordinal " + d.ordinal() + ", " + d.block());

        for (Department dep : Department.values()) {
            System.out.print(dep.name() + (dep == d ? "* " : " "));
        }
        System.out.println();

        try {
            Department.valueOf("ece"); // names are case-sensitive
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}

enum Department {
    CSE, ISE, ECE, MECH;

    String block() {
        return switch (this) {
            case CSE, ISE -> "Tech Block";
            case ECE -> "Circuit Block";
            case MECH -> "Workshop Block";
        };
    }
}`,
        output: `ECE -> ordinal 2, Circuit Block
CSE ISE ECE* MECH
Rejected: No enum constant Department.ece`
      },
      explain: [
        "valueOf finds the constant whose name matches the text exactly.",
        "Each constant is one object, so == comparison is safe.",
        "The switch covers every constant, so no default is needed."
      ],
      takeaway: "Text in, safe constant out. Typos fail loudly."
    },
    {
      icon: "📊",
      title: "Marks text to average",
      scenario: "Exam results arrive as text \"86\", \"74\", \"93\". Convert to Integer objects, then total and average them.",
      visual: {
        type: "memory",
        stack: [
          { name: "marks", type: "Integer[]", ref: "h1" },
          { name: "total", type: "Integer", ref: "h3" }
        ],
        heap: [
          { id: "h1", type: "Integer[]", fields: [["[0]", "->h2"], ["[1]", "Integer 74"], ["[2]", "Integer 93"]] },
          { id: "h2", type: "Integer", fields: [["value", "86"]] },
          { id: "h3", type: "Integer", fields: [["value", "253"]] }
        ]
      },
      code: {
        file: "ReportCard",
        src: `public class ReportCard {
    public static void main(String[] args) {
        String[] subjects = {"Maths", "Physics", "Java"};
        String[] typed = {"86", "74", "93"}; // marks arrive as text
        Integer[] marks = new Integer[3];

        for (int i = 0; i < typed.length; i++) {
            marks[i] = Integer.valueOf(typed[i]); // String -> Integer object
        }

        Integer total = 0; // autoboxed
        for (Integer m : marks) {
            total += m; // unbox, add, box again
        }
        Double average = total / 3.0; // unbox total, box the result
        Boolean passed = average >= 40; // unbox, compare, box

        for (int i = 0; i < 3; i++) {
            System.out.printf("%-8s: %d%n", subjects[i], marks[i]);
        }
        System.out.println("Total   : " + total);
        System.out.printf("Average : %.2f%n", average);
        System.out.println("Passed? : " + passed);
    }
}`,
        output: `Maths   : 86
Physics : 74
Java    : 93
Total   : 253
Average : 84.33
Passed? : true`
      },
      explain: [
        "Integer.valueOf(\"86\") parses the text and returns an Integer object.",
        "total += m compiles to Integer.valueOf(total.intValue() + m.intValue()).",
        "Wrappers are immutable: each += makes total point to another object."
      ],
      takeaway: "Wrappers carry numbers as objects; autoboxing hides the calls."
    },
    {
      icon: "🚆",
      title: "Coach fares with enum",
      scenario: "IRCTC prices Sleeper, 3-Tier AC and 2-Tier AC differently for the same 350 km trip.",
      visual: {
        type: "tree",
        root: {
          i: "🧱",
          t: "java.lang.Enum",
          c: [
            {
              i: "🚆",
              t: "Coach",
              s: "final class",
              c: [
                { i: "🛏️", t: "SL", s: "factor 1.0" },
                { i: "❄️", t: "AC3", s: "factor 2.5" },
                { i: "🧊", t: "AC2", s: "factor 3.5" }
              ]
            }
          ]
        }
      },
      code: {
        file: "TrainFare",
        src: `public class TrainFare {
    public static void main(String[] args) {
        int km = 350;
        for (Coach c : Coach.values()) {
            System.out.println(c + " (" + c.label() + "): Rs." + c.fare(km));
        }
        System.out.println("SL before AC2? " + (Coach.SL.compareTo(Coach.AC2) < 0));
        System.out.println("Parent class: " + Coach.class.getSuperclass().getSimpleName());
    }
}

enum Coach {
    SL(1.0, "Sleeper"), AC3(2.5, "3-Tier AC"), AC2(3.5, "2-Tier AC");

    private final double factor;
    private final String label;

    Coach(double factor, String label) { // enum constructors are always private
        this.factor = factor;
        this.label = label;
    }

    int fare(int km) { return (int) Math.round(km * 0.6 * factor); }
    String label() { return label; }
}`,
        output: `SL (Sleeper): Rs.210
AC3 (3-Tier AC): Rs.525
AC2 (2-Tier AC): Rs.735
SL before AC2? true
Parent class: Enum`
      },
      explain: [
        "Each constant calls the constructor once, when Coach is first used.",
        "Fields and methods make every constant a small smart object.",
        "compareTo uses declaration order; every enum extends java.lang.Enum."
      ],
      takeaway: "An enum is a class with a fixed set of objects."
    },
    {
      icon: "🏆",
      title: "Same score, different answer",
      scenario: "Rohan and Meera both score 127; Kabir and Diya both score 128. Why does == disagree?",
      visual: {
        type: "memory",
        stack: [
          { name: "rohan", type: "Integer", ref: "h1" },
          { name: "meera", type: "Integer", ref: "h1" },
          { name: "kabir", type: "Integer", ref: "h2" },
          { name: "diya", type: "Integer", ref: "h3" }
        ],
        heap: [
          { id: "h1", type: "Integer (cached)", fields: [["value", "127"]] },
          { id: "h2", type: "Integer", fields: [["value", "128"]] },
          { id: "h3", type: "Integer", fields: [["value", "128"]] }
        ]
      },
      code: {
        file: "ScoreCompare",
        src: `public class ScoreCompare {
    public static void main(String[] args) {
        Integer rohan = 127, meera = 127;
        System.out.println("127 == 127 ? " + (rohan == meera));

        Integer kabir = 128, diya = 128;
        System.out.println("128 == 128 ? " + (kabir == diya));
        System.out.println("128 equals ? " + kabir.equals(diya));
        System.out.println("int == Integer ? " + (kabir.intValue() == diya));

        Character grade = 'a'; // autoboxed to Character
        Boolean topper = kabir > 100; // unboxed for >, result boxed
        System.out.println("Grade " + Character.toUpperCase(grade) + ", topper " + topper);
        System.out.println("Same as Boolean.TRUE? " + (topper == Boolean.TRUE));
    }
}`,
        output: `127 == 127 ? true
128 == 128 ? false
128 equals ? true
int == Integer ? true
Grade A, topper true
Same as Boolean.TRUE? true`
      },
      explain: [
        "Boxing 127 reuses one cached object; 128 creates two new objects.",
        "== on two Integers compares references; equals compares values.",
        "Mixing int and Integer in == unboxes, so values are compared."
      ],
      takeaway: "Compare wrapper values with equals(), never with ==."
    }
  ],
  interview: [
    {
      q: "What is autoboxing?",
      a: "Automatic conversion between a primitive and its wrapper. Integer x = 5 compiles to Integer.valueOf(5); int y = x compiles to x.intValue(). Added in Java 5.",
      tip: "Name the calls the compiler inserts: valueOf and intValue.",
      level: "easy"
    },
    {
      q: "Can an enum extend a class or be created with new?",
      a: "No. Every enum already extends java.lang.Enum and Java allows one parent. Constructors are implicitly private, so new is not allowed. Enums can implement interfaces.",
      tip: "Bonus: an enum with one constant is a safe singleton.",
      level: "easy"
    },
    {
      q: "Why is Integer a == b true for 127 but false for 128?",
      a: "Autoboxing uses Integer.valueOf, which returns cached objects for -128 to 127. 128 creates two separate objects and == compares references. Use equals().",
      tip: "Mention the cache range and 'reference comparison'.",
      level: "medium"
    },
    {
      q: "Integer.parseInt() vs Integer.valueOf()?",
      a: "parseInt(\"42\") returns a primitive int. valueOf(\"42\") returns an Integer object, reusing the cache for small values. Both throw NumberFormatException on bad text.",
      tip: "Return types differ: int vs Integer. That is the check.",
      level: "medium"
    },
    {
      q: "When does unboxing throw NullPointerException?",
      a: "Whenever a null wrapper is used where a primitive is needed: int n = map.get(key) for a missing key, or a ternary mixing a null Integer with an int.",
      tip: "The ternary case surprises most candidates; mention it.",
      level: "hard"
    },
    {
      q: "Where do values() and valueOf() come from? You never wrote them.",
      a: "javac generates them. The enum becomes a final class with a hidden static $VALUES array; values() returns $VALUES.clone() and valueOf(String) delegates to Enum.valueOf.",
      tip: "Knowing $VALUES shows you understand compiler-generated code.",
      level: "hard"
    }
  ],
  pitfalls: [
    {
      title: "Comparing wrappers with ==",
      bad: `Integer a = 500, b = 500;
if (a == b) { } // false!`,
      good: `Integer a = 500, b = 500;
if (a.equals(b)) { } // true`,
      why: "== compares references; outside the -128 to 127 cache they are different objects."
    },
    {
      title: "Unboxing a null",
      bad: `Map<String, Integer> stock = new HashMap<>();
int left = stock.get("dosa"); // NPE`,
      good: `Map<String, Integer> stock = new HashMap<>();
int left = stock.getOrDefault("dosa", 0);`,
      why: "get returns null for a missing key; unboxing null throws NullPointerException."
    },
    {
      title: "remove(1) removes an index",
      bad: `List<Integer> ids = new ArrayList<>(List.of(5, 9, 1));
ids.remove(1); // removes 9 (index 1)`,
      good: `List<Integer> ids = new ArrayList<>(List.of(5, 9, 1));
ids.remove(Integer.valueOf(1)); // [5, 9]`,
      why: "remove(int) picks the index overload; box the value to remove by object."
    }
  ],
  quizMore: [
    {
      q: "Integer a = 100, b = 100; what is a == b?",
      options: ["false", "true", "Compile error", "NullPointerException"],
      answer: 1,
      why: "100 is inside the -128 to 127 cache, so both refer to the same object."
    },
    {
      q: "Department.valueOf(\"cse\") when the constant is CSE...",
      options: ["Returns CSE", "Returns null", "Throws IllegalArgumentException", "Compile error"],
      answer: 2,
      why: "valueOf is case-sensitive; an unknown name throws IllegalArgumentException at runtime."
    },
    {
      q: "Boolean.parseBoolean(\"yes\") returns...",
      options: ["false", "true", "null", "Throws an exception"],
      answer: 0,
      why: "Only \"true\" (any case) gives true; every other text gives false, never an exception."
    }
  ],
  deep: [
    {
      title: "Enum built-in methods",
      points: [
        "valueOf is case-sensitive; unknown text throws IllegalArgumentException.",
        "Compare enums with ==: each constant is a single object.",
        "Enums can implement interfaces but cannot extend a class."
      ],
      visual: {
        type: "chips",
        cols: 2,
        items: [
          ["values()", "array of all constants"],
          ["valueOf(\"CSE\")", "text -> constant"],
          ["ordinal()", "position from 0"],
          ["name()", "exact constant text"],
          ["compareTo()", "by declaration order"]
        ]
      }
    },
    {
      title: "Character and Boolean helpers",
      points: [
        "Character helpers test and convert single chars: great for password rules.",
        "Boolean.parseBoolean is true only for \"true\", ignoring case.",
        "Wrappers also hold limits: Integer.MAX_VALUE, Character.MAX_VALUE."
      ],
      visual: {
        type: "chips",
        cols: 2,
        items: [
          ["isDigit('7')", "true"],
          ["isLetter('J')", "true"],
          ["toUpperCase('a')", "'A'"],
          ["parseBoolean", "\"TRUE\" -> true"],
          ["parseBoolean", "\"yes\" -> false"],
          ["MAX_VALUE", "Integer: 2147483647"]
        ]
      }
    },
    {
      title: "Autoboxing inside expressions",
      points: [
        "x++ on an Integer builds a new object; wrappers are immutable.",
        "Mixing Integer and int in == or + unboxes the Integer.",
        "Unboxing null throws NullPointerException."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "📦", t: "Integer x", s: "x++" },
          { i: "📤", t: "x.intValue()", s: "unbox" },
          { i: "➕", t: "+ 1", s: "int math" },
          { i: "🎁", t: "valueOf()", s: "box again" }
        ]
      }
    }
  ],
  underTheHood: [
    {
      title: "Enum = final class + $VALUES",
      points: [
        "javac makes final class Department extends java.lang.Enum.",
        "Each constant is a public static final field, built once in <clinit>.",
        "values() returns a clone of the hidden $VALUES array."
      ],
      visual: { type: "cells", label: "Department[] $VALUES", values: ["CSE", "ISE", "ECE", "MECH"], hi: 2 }
    },
    {
      title: "Integer cache: -128 to 127",
      points: [
        "Autoboxing calls Integer.valueOf, which reuses cached objects for -128..127.",
        "Outside that range every box is a brand new heap object.",
        "The top can be raised with -XX:AutoBoxCacheMax; never rely on ==."
      ],
      visual: {
        type: "compare",
        left: { i: "🗄️", t: "-128 to 127", items: ["valueOf reuses", "== is true", "no new object"] },
        right: { i: "🆕", t: "128 and up", items: ["new object each box", "== is false", "use equals()"] }
      }
    },
    {
      title: "A boxed Integer costs more",
      points: [
        "On 64-bit HotSpot an Integer is 16 bytes: 12 header + 4 value.",
        "Reaching it needs a 4-byte compressed reference too.",
        "Boxing compiles to Integer.valueOf; unboxing compiles to intValue()."
      ],
      visual: {
        type: "bars",
        unit: "bytes",
        rows: [["int", 4, "just the value"], ["Integer object", 16, "header + value"], ["reference", 4, "compressed pointer"]]
      }
    }
  ]
};
