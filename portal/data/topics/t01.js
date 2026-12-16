// Topic 1 extras: Java and the Object Mindset
export default {
  id: 1,
  analogy: {
    icon: "☕",
    title: "A café of self-managing counters",
    mantra: "Objects keep their own stuff, talk through methods, and run on any JVM.",
    pairs: [
      ["Object", "A café counter with its own stock and staff"],
      ["Abstraction", "Pressing Cappuccino without knowing how the boiler works"],
      ["Encapsulation", "Only the cashier opens the till; you just hand over money"],
      ["Inheritance", "Masala chai is a drink, and every drink is a menu item"],
      ["Polymorphism", "One Pay button that handles UPI, card or cash differently"],
      ["Bytecode and JVM", "One recipe book every franchise branch can follow"]
    ]
  },

  examples: [
    {
      icon: "🍛",
      title: "Recipe vs restaurant team",
      scenario: "Your food delivery bill for 2 biryanis, computed once as plain steps and once as an Order object.",
      visual: {
        type: "compare",
        left: { i: "📜", t: "Process style", items: ["data and functions apart", "billOf(price, qty)", "steps run in order"] },
        right: { i: "🧑‍🍳", t: "Object style", items: ["data + behaviour together", "order.bill()", "objects talk to objects"] }
      },
      code: {
        file: "ProcVsOop",
        src: `public class ProcVsOop {
    // Process style: data and steps live apart
    static int billOf(int price, int qty) {
        return price * qty;
    }

    // Object style: data and behaviour live together
    static class Order {
        private final String item;
        private final int price, qty;

        Order(String item, int price, int qty) {
            this.item = item;
            this.price = price;
            this.qty = qty;
        }

        int bill() { return price * qty; }

        public String toString() { return item + " x" + qty + " = Rs." + bill(); }
    }

    public static void main(String[] args) {
        int price = 120, qty = 2;
        System.out.println("Process: Rs." + billOf(price, qty));
        Order o = new Order("Biryani", 120, 2);
        System.out.println("Object : " + o);
    }
}`,
        output: `Process: Rs.240
Object : Biryani x2 = Rs.240`
      },
      explain: [
        "Both styles compile to the same kind of bytecode instructions.",
        "The Order object on the heap bundles item, price and qty.",
        "println calls toString() on the object automatically."
      ],
      takeaway: "Same answer, but objects keep data and logic together."
    },
    {
      icon: "💸",
      title: "Pillars inside a UPI app",
      scenario: "A payments app supports UPI and Card. Each pays differently, but the app just says pay().",
      visual: {
        type: "chips",
        cols: 2,
        items: [
          ["Abstraction", "abstract pay()"],
          ["Encapsulation", "private amount"],
          ["Inheritance", "Upi extends Payment"],
          ["Polymorphism", "p.pay() many forms"]
        ]
      },
      code: {
        file: "Pillars",
        src: `public class Pillars {
    public static void main(String[] args) {
        Payment[] list = { new Upi(250), new Card(999.5) };
        for (Payment p : list) {
            System.out.println(p.pay());
        }
    }
}

abstract class Payment {
    private final double amount; // hidden inside the capsule

    Payment(double amount) { this.amount = amount; }

    double getAmount() { return amount; }

    abstract String pay();
}

class Upi extends Payment {
    Upi(double amount) { super(amount); }

    String pay() { return "UPI Rs." + getAmount() + " with PIN"; }
}

class Card extends Payment {
    Card(double amount) { super(amount); }

    String pay() { return "Card Rs." + getAmount() + " with OTP"; }
}`,
        output: `UPI Rs.250.0 with PIN
Card Rs.999.5 with OTP`
      },
      explain: [
        "Upi and Card objects each carry a private amount field.",
        "At runtime p.pay() jumps to the real object's own method.",
        "250 widens to double, so it prints as 250.0."
      ],
      takeaway: "Four ideas, one tiny program: hide, reuse, vary, simplify."
    },
    {
      icon: "🏏",
      title: "Spot the tokens",
      scenario: "A cricket score widget packed with every kind of literal, identifier, separator and comment.",
      visual: {
        type: "chips",
        cols: 3,
        items: [
          ["Identifiers", "runs, $team, _captain"],
          ["Literals", "0xFF 0b1010 017"],
          ["Keywords", "int char boolean"],
          ["Separators", "( ) { } ; , ."],
          ["Comments", "// for humans"],
          ["Whitespace", "ignored by javac"]
        ]
      },
      code: {
        file: "Tokens",
        src: `public class Tokens {
    public static void main(String[] args) {
        int runs = 186;
        long fans = 1_400_000_000L;   // underscores only help reading
        int hex = 0xFF, bin = 0b1010, oct = 017;
        char six = '6';
        boolean won = true;
        double rate = 9.3;
        String $team = "India", _captain = "Rohit";

        System.out.println($team + " scored " + runs + ", captain " + _captain);
        System.out.println("hex " + hex + ", bin " + bin + ", oct " + oct);
        System.out.println(six + " " + won + " " + rate + " " + fans);
    }
}`,
        output: `India scored 186, captain Rohit
hex 255, bin 10, oct 15
6 true 9.3 1400000000`
      },
      explain: [
        "The lexer splits source into tokens before any meaning is checked.",
        "0x, 0b and leading 0 mean hex, binary and octal.",
        "All three literals become plain int values in bytecode."
      ],
      takeaway: "Tokens are Java's alphabet. Leading 0 means octal!"
    },
    {
      icon: "🚇",
      title: "Blocks at the metro gate",
      scenario: "Your metro card has Rs.100. Three rides cost Rs.30, Rs.40 and Rs.50. Which gates open?",
      visual: {
        type: "tree",
        root: {
          i: "🏛️", t: "class MetroCard",
          c: [
            {
              i: "▶️", t: "main() block", s: "balance, fares",
              c: [
                { i: "🔁", t: "for block", s: "fare", c: [{ i: "✅", t: "if block" }, { i: "❌", t: "else block" }] },
                { i: "🎁", t: "plain block", s: "bonus lives here" }
              ]
            }
          ]
        }
      },
      code: {
        file: "MetroCard",
        src: `public class MetroCard {
    public static void main(String[] args) {
        int balance = 100;
        int[] fares = {30, 40, 50};

        for (int fare : fares) {
            if (balance >= fare) {
                balance -= fare;
                System.out.println("Gate opens, fare Rs." + fare + ", left Rs." + balance);
            } else {
                System.out.println("Recharge needed for Rs." + fare);
            }
        }

        {
            int bonus = 20; // exists only inside this block
            balance += bonus;
        }
        System.out.println("After bonus: Rs." + balance);
    }
}`,
        output: `Gate opens, fare Rs.30, left Rs.70
Gate opens, fare Rs.40, left Rs.30
Recharge needed for Rs.50
After bonus: Rs.50`
      },
      explain: [
        "Curly braces group statements so they run as one unit.",
        "bonus is gone after its block; using it later is a compile error.",
        "Blocks can nest: class, method, loop, if, plain block."
      ],
      takeaway: "A block is a team of statements inside { }."
    }
  ],

  interview: [
    {
      q: "What is the difference between JDK, JRE and JVM?",
      a: "JVM runs bytecode. JRE is the JVM plus core libraries, enough to run apps. JDK is the JRE plus developer tools like javac, jar and jshell, needed to build apps.",
      tip: "Draw nested boxes: JDK contains JRE contains JVM.",
      level: "easy"
    },
    {
      q: "What is bytecode?",
      a: "Bytecode is the compact instruction set javac writes into .class files. It is not machine code for any real CPU; the JVM interprets it or JIT compiles it to native code.",
      tip: "Say .class file and JVM in one breath.",
      level: "easy"
    },
    {
      q: "Java is platform independent. Is the JVM platform independent too?",
      a: "No. The bytecode is portable, but each operating system and CPU needs its own JVM build. Windows, macOS and Linux each ship a different JVM that runs the same .class file.",
      tip: "Trap question: portable bytecode, platform specific JVM.",
      level: "medium"
    },
    {
      q: "Why is Java not called 100% object oriented?",
      a: "It has eight primitive types (int, char, boolean...) that are not objects, and static members can be used without any object. Wrapper classes exist to bridge primitives into the object world.",
      tip: "Mention primitives first, static second.",
      level: "medium"
    },
    {
      q: "Is Java compiled or interpreted?",
      a: "Both. javac compiles source to bytecode. At runtime the JVM starts by interpreting bytecode, then the JIT compiler turns hot methods into optimised native code (C1 first, then C2).",
      tip: "Interviewers want the word JIT and the idea of hot code.",
      level: "hard"
    },
    {
      q: "Can a Java class run without a main method?",
      a: "Not as a normal program. Since Java 7 the launcher checks for main before initialising the class, so the old static block trick fails. Java 21 only previews simpler main methods behind --enable-preview.",
      tip: "Old answers mention static blocks; say why that no longer works.",
      level: "hard"
    }
  ],

  pitfalls: [
    {
      title: "File name not matching class",
      bad: `// saved as hello.java
public class Hello { }`,
      good: `// saved as Hello.java
public class Hello { }`,
      why: "A public class must live in a file with exactly the same name, case included."
    },
    {
      title: "Capital M in main",
      bad: `public static void Main(String[] args) {
}`,
      good: `public static void main(String[] args) {
}`,
      why: "It compiles, but the JVM finds no entry point and refuses to start."
    },
    {
      title: "Keyword used as a name",
      bad: `int new = 5;
String class = "CSE";`,
      good: `int fresh = 5;
String branch = "CSE";`,
      why: "Reserved keywords cannot be identifiers; javac stops with an error."
    }
  ],

  quizMore: [
    {
      q: "What are the first 4 bytes of every .class file (in hex)?",
      options: ["CAFEBABE", "DEADBEEF", "4A415641", "00000041"],
      answer: 0,
      why: "The magic number 0xCAFEBABE lets the JVM recognise a real class file."
    },
    {
      q: "Which part actually executes the bytecode?",
      options: ["javac", "The text editor", "The JVM", "The jar tool"],
      answer: 2,
      why: "javac only translates. The JVM loads, verifies and runs bytecode."
    },
    {
      q: "Which one is a valid identifier?",
      options: ["2fast", "class", "_", "$score"],
      answer: 3,
      why: "Names may start with a letter, $ or _, never a digit; class and lone _ are keywords."
    }
  ],

  deep: [
    {
      title: "JDK vs JRE vs JVM",
      points: [
        "JDK: developer kit with javac, jar, jshell plus a runtime.",
        "JRE: JVM plus core libraries, enough to run apps.",
        "JVM: the engine that loads, checks and runs bytecode."
      ],
      visual: {
        type: "tree",
        root: {
          i: "🧰", t: "JDK", s: "build + run",
          c: [
            { i: "🛠️", t: "javac, jar, jshell" },
            { i: "📦", t: "JRE", s: "run only", c: [{ i: "📚", t: "Class library" }, { i: "⚙️", t: "JVM" }] }
          ]
        }
      }
    },
    {
      title: "Whitespace, keywords and comments",
      points: [
        "Spaces, tabs and newlines only separate tokens; extra ones are ignored.",
        "Reserved keywords like class, int, if can never be names.",
        "var, record and yield are contextual: special only in some places."
      ],
      visual: {
        type: "chips",
        cols: 3,
        items: [
          ["//", "one line comment"],
          ["/* */", "many lines"],
          ["/** */", "javadoc docs"],
          ["class if new", "reserved"],
          ["var record", "contextual"],
          ["_", "keyword since 9"]
        ]
      }
    },
    {
      title: "Identifier naming rules",
      points: [
        "Use letters, digits, _ and $. Never start with a digit.",
        "Case sensitive: score, Score and SCORE are three names.",
        "Convention: camelCase variables, PascalCase classes, UPPER_CASE constants."
      ],
      visual: {
        type: "compare",
        left: { i: "✅", t: "Valid", items: ["totalMarks", "_count", "$price", "Player2"] },
        right: { i: "❌", t: "Invalid", items: ["2player", "my-score", "class", "total marks"] }
      }
    }
  ],

  underTheHood: [
    {
      title: "Inside a .class file",
      points: [
        "Every class file starts with magic bytes CA FE BA BE.",
        "Next: minor version, then major version 65 meaning Java 21.",
        "Then the constant pool, fields, methods and their bytecode."
      ],
      visual: { type: "cells", label: "Hello.class first 8 bytes", values: ["CA", "FE", "BA", "BE", "00", "00", "00", "41"], hi: 7 }
    },
    {
      title: "javac works in phases",
      points: [
        "Lexer turns characters into tokens; parser builds a syntax tree.",
        "Attribution checks types; flow analysis checks variables are assigned.",
        "Only error-free code reaches the bytecode generator."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "🔤", t: "Lex", s: "chars to tokens" },
          { i: "🌳", t: "Parse", s: "tokens to tree" },
          { i: "🔍", t: "Attribute", s: "types checked" },
          { i: "🚦", t: "Flow", s: "init + reach" },
          { i: "⚙️", t: "Generate", s: "bytecode out" }
        ]
      }
    },
    {
      title: "From .class to the CPU",
      points: [
        "Class loader reads the .class; the verifier rejects unsafe bytecode.",
        "The interpreter runs it first, counting how often methods run.",
        "Hot methods get JIT compiled to native code for speed."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "📥", t: "Load", s: "read .class" },
          { i: "🛡️", t: "Verify", s: "bytecode safe?" },
          { i: "🔗", t: "Link + Init", s: "statics ready" },
          { i: "🐢", t: "Interpret", s: "count hot spots" },
          { i: "🚀", t: "JIT", s: "native code" }
        ]
      }
    }
  ]
};
