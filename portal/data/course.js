// Single source of truth for the presentation and the portal. Run `npm run sync` after editing.
import extras from "./topics/index.js";
import cafe from "./generated/cafe.js";
import xray from "./generated/xray.js";
const course = {
  title: "Java Quest",
  subtitle: "Think in Objects. Build Real Things.",
  totalMinutes: 120,

  setup: {
    title: "Local Setup Guide",
    icon: "🧰",
    intro: "Get a working Java lab on your own laptop in about 10 minutes. Do this once and you are ready for every topic.",
    steps: [
      {
        title: "Install the Java Development Kit (JDK 21)",
        icon: "☕",
        body: "The JDK gives you javac (the compiler) and java (the runner). Pick the command for your system.",
        cmds: [
          ["Windows", "winget install EclipseAdoptium.Temurin.21.JDK"],
          ["macOS", "brew install --cask temurin@21"],
          ["Ubuntu / Debian", "sudo apt update && sudo apt install -y openjdk-21-jdk"]
        ]
      },
      {
        title: "Check the installation",
        icon: "✅",
        body: "Open a new terminal and run both commands. You should see version 21 (or newer).",
        cmds: [["Any OS", "java -version\njavac -version"]]
      },
      {
        title: "Pick an editor",
        icon: "🖥️",
        body: "VS Code with the 'Extension Pack for Java' is light and friendly. IntelliJ IDEA Community is a great full IDE. Either works.",
        cmds: [["VS Code extension", "code --install-extension vscjava.vscode-java-pack"]]
      },
      {
        title: "Create your first file",
        icon: "📄",
        body: "Make a folder called java-quest and create Hello.java inside it. The file name must match the public class name.",
        cmds: [["Hello.java", "public class Hello {\n    public static void main(String[] args) {\n        System.out.println(\"Hello, Java Quest!\");\n    }\n}"]]
      },
      {
        title: "Compile and run",
        icon: "🚀",
        body: "javac turns your code into bytecode (Hello.class). java runs that bytecode on the JVM. Java 11+ can also run a single file directly.",
        cmds: [
          ["Two steps", "javac Hello.java\njava Hello"],
          ["One step", "java Hello.java"]
        ]
      },
      {
        title: "Working with packages",
        icon: "📦",
        body: "For bigger projects keep sources in src/ and compile into out/.",
        cmds: [["Package build", "javac -d out src/com/quest/*.java\njava -cp out com.quest.Main"]]
      }
    ],
    troubleshooting: [
      ["'javac' is not recognized", "Close and reopen the terminal. If it still fails, add the JDK bin folder to your PATH."],
      ["class Hello is public, should be declared in a file named Hello.java", "Rename the file so it matches the public class name exactly (case matters)."],
      ["Could not find or load main class", "Run java from the folder that contains the .class file, and do not type the .class extension."],
      ["Laptop not allowed to install software", "Use any online Java compiler in the browser for the session, then install later."]
    ]
  },

  topics: [
    {
      id: 1,
      icon: "🚀",
      title: "Java and the Object Mindset",
      minutes: 9,
      tagline: "Why Java runs everywhere and why we think in objects.",
      concepts: [
        {
          title: "Two ways to think about a program",
          points: [
            "Process-oriented: a program is a list of steps working on data (like a recipe).",
            "Object-oriented: a program is a team of objects, each owning its data and behaviour (like a restaurant staff).",
            "Abstraction lets us use things without knowing their insides: you drive a car without knowing the engine."
          ],
          visual: {
            type: "compare",
            left: { i: "📜", t: "Process-oriented", items: ["Step 1: read data", "Step 2: calculate", "Step 3: print", "Data travels everywhere"] },
            right: { i: "🧩", t: "Object-oriented", items: ["Order object", "Chef object", "Waiter object", "Objects talk via methods"] }
          }
        },
        {
          title: "Write once, run anywhere",
          points: [
            "You write Hello.java. The javac compiler turns it into bytecode (Hello.class).",
            "The Java Virtual Machine (JVM) runs that same bytecode on Windows, macOS, Linux and Android.",
            "That is why Java powers banking apps, Android phones and huge websites."
          ],
          visual: {
            type: "flow",
            steps: [
              { i: "✍️", t: "Hello.java", s: "you write" },
              { i: "⚙️", t: "javac", s: "compiler" },
              { i: "📦", t: "Hello.class", s: "bytecode" },
              { i: "🧠", t: "JVM", s: "runs it" },
              { i: "💻", t: "Any OS", s: "same output" }
            ]
          }
        },
        {
          title: "The three pillars of OOP",
          points: [
            "Encapsulation: keep data and the code that uses it inside one capsule, and hide the details.",
            "Inheritance: a new class reuses and extends an existing one.",
            "Polymorphism: one interface, many forms. The same call behaves differently per object."
          ],
          visual: {
            type: "chips",
            cols: 3,
            items: [
              ["💊 Encapsulation", "data + methods in one capsule"],
              ["🧬 Inheritance", "child reuses parent"],
              ["🎭 Polymorphism", "one call, many behaviours"]
            ]
          }
        },
        {
          title: "The building blocks of a Java line",
          points: [
            "Identifiers name things (score, Player). Literals are fixed values (42, \"hi\", true).",
            "Comments explain code: // single line or /* block */.",
            "Separators ( ) { } [ ] ; , . structure code. Keywords like class, int, if are reserved."
          ],
          visual: {
            type: "chips",
            cols: 4,
            items: [
              ["int", "keyword"],
              ["score", "identifier"],
              ["=", "operator"],
              ["100", "literal"],
              [";", "separator"],
              ["// bonus", "comment"],
              ["{ }", "block"],
              ["\"hi\"", "string literal"]
            ]
          }
        }
      ],
      code: {
        file: "Hello",
        src: `// My first Java program
public class Hello {
    public static void main(String[] args) {
        String name = "Java Explorer";
        System.out.println("Hello, " + name + "!");
        System.out.println("2 + 3 = " + (2 + 3));
    }
}`,
        output: `Hello, Java Explorer!
2 + 3 = 5`
      },
      realLife: {
        title: "Food delivery app",
        story: "When you order biryani on a delivery app, objects are working together: a Customer places an Order, a Restaurant prepares it, and a Rider delivers it. Nobody needs to know how the others work inside.",
        map: [["Customer, Restaurant, Rider", "Objects"], ["Order tracking screen", "Abstraction"], ["Same app on Android and web", "Write once, run anywhere"]]
      },
      quiz: [
        { q: "What does javac produce?", options: ["Machine code for one CPU", "Bytecode (.class)", "A website", "A .java file"], answer: 1, why: "javac compiles source into bytecode that any JVM can run." },
        { q: "Which pillar means 'hide the details inside a capsule'?", options: ["Inheritance", "Polymorphism", "Encapsulation", "Recursion"], answer: 2, why: "Encapsulation bundles data and methods and hides internals." }
      ]
    },
    {
      id: 2,
      icon: "🧱",
      title: "Data Types, Variables and Arrays",
      minutes: 12,
      tagline: "Choosing the right box for every value.",
      concepts: [
        {
          title: "Eight primitive types",
          points: [
            "Whole numbers: byte (8 bit), short (16), int (32), long (64).",
            "Decimals: float (32) and double (64). Use double by default.",
            "char holds one character ('A'), boolean holds true or false."
          ],
          visual: {
            type: "bars",
            unit: "bits",
            rows: [["byte", 8, "-128 to 127"], ["short", 16, "±32 thousand"], ["int", 32, "±2.1 billion"], ["long", 64, "huge numbers"], ["float", 32, "~7 digits"], ["double", 64, "~15 digits"], ["char", 16, "'A', '₹'"], ["boolean", 1, "true / false"]]
          }
        },
        {
          title: "Variables, casting and promotion",
          points: [
            "A variable is a named box: int followers = 1520;",
            "Widening (small to big) is automatic: int fits into double.",
            "Narrowing (big to small) needs a cast and may lose data: (int) 4.7 becomes 4.",
            "In expressions, byte, short and char are promoted to int automatically."
          ],
          visual: {
            type: "compare",
            left: { i: "🥤➡️🪣", t: "Widening (automatic)", items: ["byte → int", "int → long", "int → double", "No data lost"] },
            right: { i: "🪣➡️🥤", t: "Narrowing (cast)", items: ["double → int", "(int) 4.7 = 4", "long → int", "May spill data"] }
          }
        },
        {
          title: "Arrays: a row of numbered lockers",
          points: [
            "An array stores many values of one type: int[] scores = {78, 92, 85};",
            "Indexes start at 0. scores[1] is 92. scores.length is 3.",
            "2D arrays are grids: int[][] seats = new int[2][3]; like rows in a cinema."
          ],
          visual: { type: "cells", label: "int[] scores", values: [78, 92, 85, 64, 99], hi: 1 }
        }
      ],
      code: {
        file: "DataTypes",
        src: `public class DataTypes {
    public static void main(String[] args) {
        int followers = 1520;
        double rating = 4.7;
        char grade = 'A';
        boolean isOnline = true;
        long views = 9_000_000_000L;

        int stars = (int) rating;
        double half = followers / 2.0;

        byte a = 10, b = 20;
        int product = a * b;

        int[] scores = {78, 92, 85};
        int[][] seats = new int[2][3];
        seats[1][2] = 7;

        System.out.println(stars + " " + half + " " + product);
        System.out.println(grade + " " + isOnline + " " + views);
        System.out.println("Scores: " + scores.length + ", seat = " + seats[1][2]);
    }
}`,
        output: `4 760.0 200
A true 9000000000
Scores: 3, seat = 7`
      },
      realLife: {
        title: "Your social media profile",
        story: "Your profile is just data with types. The follower count is an int, the star rating is a double, verified is a boolean and the last 7 days of likes are an array.",
        map: [["Followers 1,520", "int"], ["Rating 4.7", "double"], ["Verified tick", "boolean"], ["Likes per day for a week", "int[7]"]]
      },
      quiz: [
        { q: "What is the value of (int) 9.99?", options: ["10", "9", "9.99", "Compile error"], answer: 1, why: "Casting to int drops the decimal part. It does not round." },
        { q: "If int[] a = {5, 6, 7}; what is a[2]?", options: ["6", "7", "Error", "5"], answer: 1, why: "Indexes start at 0, so a[2] is the third item." }
      ]
    },
    {
      id: 3,
      icon: "🚦",
      title: "Operators and Control Flow",
      minutes: 11,
      tagline: "Teaching your program to decide and repeat.",
      concepts: [
        {
          title: "Operators: the verbs of maths and logic",
          points: [
            "Arithmetic: + - * / % (remainder). Relational: == != > < >= <=.",
            "Logical: && (and), || (or), ! (not). Assignment: = += -= ++ --.",
            "Ternary picks a value: result = (score >= 50) ? \"PASS\" : \"RETRY\";",
            "Precedence decides order. When in doubt, use parentheses."
          ],
          visual: {
            type: "chips",
            cols: 4,
            items: [["+ - * / %", "arithmetic"], ["== != < >", "relational"], ["&& || !", "logical"], ["= += ++", "assignment"], ["? :", "ternary"], ["( )", "force order"], ["7 % 3", "= 1"], ["10 / 4", "= 2 (int)"]]
          }
        },
        {
          title: "Decisions: if and switch",
          points: [
            "if / else if / else picks one path based on a condition.",
            "switch jumps to a matching case. Remember break to stop falling through.",
            "Use switch when you compare one value against many fixed options."
          ],
          visual: {
            type: "fan",
            from: { i: "❓", t: "score?" },
            to: [{ i: "🏆", t: ">= 90", s: "Legend" }, { i: "⭐", t: ">= 70", s: "Pro" }, { i: "🌱", t: "else", s: "Rookie" }]
          }
        },
        {
          title: "Loops and jumps",
          points: [
            "for when you know how many times. while when you repeat until something changes.",
            "do-while runs at least once. for-each walks every item: for (var x : arr).",
            "break exits the loop. continue skips to the next round. return leaves the method."
          ],
          visual: { type: "cycle", center: "for", steps: ["init i = 0", "check i < 5", "run body", "update i++"] }
        }
      ],
      code: {
        file: "GameLevels",
        src: `public class GameLevels {
    public static void main(String[] args) {
        int score = 72;
        String badge = (score >= 50) ? "PASS" : "RETRY";
        System.out.println("Badge: " + badge);

        if (score >= 90) System.out.println("Legend");
        else if (score >= 70) System.out.println("Pro");
        else System.out.println("Rookie");

        int day = 6;
        switch (day) {
            case 6:
            case 7:
                System.out.println("Weekend game night!");
                break;
            default:
                System.out.println("School day");
        }

        int[] levels = {10, 20, 30, 40, 50};
        for (var lvl : levels) {
            if (lvl == 20) continue;
            if (lvl == 50) break;
            System.out.print(lvl + " ");
        }
        System.out.println();

        int lives = 3;
        while (lives > 0) {
            System.out.println("Lives left: " + lives);
            lives--;
        }
    }
}`,
        output: `Badge: PASS
Pro
Weekend game night!
10 30 40 
Lives left: 3
Lives left: 2
Lives left: 1`
      },
      realLife: {
        title: "Traffic signal and a video game",
        story: "A traffic signal is a loop that never ends, switching between RED, YELLOW and GREEN. A game checks if your health is zero (if), counts down lives (while) and skips locked levels (continue).",
        map: [["Signal changing colours forever", "while (true) + switch"], ["Game over check", "if"], ["Skip a locked level", "continue"], ["Boss defeated, stop", "break"]]
      },
      quiz: [
        { q: "What does 17 % 5 give?", options: ["3", "2", "3.4", "12"], answer: 1, why: "% gives the remainder: 17 = 5 x 3 + 2." },
        { q: "Which loop always runs its body at least once?", options: ["for", "while", "do-while", "for-each"], answer: 2, why: "do-while checks the condition after running the body." }
      ]
    },
    {
      id: 4,
      icon: "🏗️",
      title: "Classes and Objects",
      minutes: 11,
      tagline: "A class is the blueprint, objects are the real houses.",
      concepts: [
        {
          title: "Class = blueprint, object = real thing",
          points: [
            "A class describes fields (data) and methods (behaviour).",
            "new creates an object in memory: Phone mine = new Phone(\"Pixel\", 40);",
            "One class can create millions of objects, each with its own values."
          ],
          visual: {
            type: "fan",
            from: { i: "📐", t: "class Phone" },
            to: [{ i: "📱", t: "Pixel", s: "battery 40" }, { i: "📱", t: "Galaxy", s: "battery 85" }, { i: "📱", t: "iPhone", s: "battery 12" }]
          }
        },
        {
          title: "References: remote controls to objects",
          points: [
            "A variable of class type holds a reference (an address), not the object itself.",
            "Phone alias = mine; gives a second remote to the SAME phone.",
            "Changing it through alias changes it for mine too."
          ],
          visual: {
            type: "flow",
            steps: [{ i: "🎮", t: "mine", s: "reference" }, { i: "📱", t: "Phone object", s: "Pixel, 70%" }, { i: "🎮", t: "alias", s: "same object" }]
          }
        },
        {
          title: "Constructors and this",
          points: [
            "A constructor has the class name and no return type. It runs on new.",
            "It sets the starting values so objects are never half-built.",
            "this means 'the current object': this.brand = brand;"
          ],
          visual: {
            type: "flow",
            steps: [{ i: "🏭", t: "new Phone(...)", s: "call" }, { i: "🔧", t: "constructor", s: "this.brand = brand" }, { i: "✨", t: "ready object", s: "fully set up" }]
          }
        },
        {
          title: "Methods and garbage collection",
          points: [
            "Methods are actions an object can do: charge(), status().",
            "When no reference points to an object, Java's garbage collector frees its memory.",
            "You never call free or delete in Java. Set references to null and Java cleans up."
          ],
          visual: {
            type: "flow",
            steps: [{ i: "📱", t: "object", s: "in use" }, { i: "✂️", t: "ref = null", s: "no remote left" }, { i: "🗑️", t: "GC", s: "memory freed" }]
          }
        }
      ],
      code: {
        file: "ObjectsDemo",
        src: `class Phone {
    String brand;
    int battery;

    Phone(String brand, int battery) {
        this.brand = brand;
        this.battery = battery;
    }

    void charge(int amount) {
        battery = Math.min(100, battery + amount);
    }

    String status() {
        return brand + " at " + battery + "%";
    }
}

public class ObjectsDemo {
    public static void main(String[] args) {
        Phone mine = new Phone("Pixel", 40);
        Phone yours = new Phone("Galaxy", 85);
        Phone alias = mine;

        alias.charge(30);
        System.out.println(mine.status());
        System.out.println(yours.status());

        yours = null; // the Galaxy object can now be garbage collected
        System.out.println(mine == alias);
    }
}`,
        output: `Pixel at 70%
Galaxy at 85%
true`
      },
      realLife: {
        title: "Ride booking app",
        story: "The app has one Ride class, but every booking creates a new Ride object with its own pickup, drop and fare. Your phone and the driver's phone both hold references to the same ride.",
        map: [["Ride template in the code", "class"], ["Your 6:30 pm ride", "object"], ["Booking screen filling details", "constructor"], ["Driver and rider see the same trip", "two references, one object"]]
      },
      quiz: [
        { q: "What does the new keyword do?", options: ["Declares a class", "Creates an object", "Deletes an object", "Imports a package"], answer: 1, why: "new allocates memory and runs the constructor." },
        { q: "After Phone b = a; b.charge(10); what happens to a?", options: ["Unchanged", "Also charged", "Becomes null", "Error"], answer: 1, why: "a and b refer to the same object." }
      ]
    },
    {
      id: 5,
      icon: "🛠️",
      title: "Methods Deep Dive",
      minutes: 11,
      tagline: "Overloading, recursion, static, final and access control.",
      concepts: [
        {
          title: "Overloading: same name, different inputs",
          points: [
            "Several methods can share a name if their parameter lists differ.",
            "area(int side), area(int l, int w), area(double r) are all valid.",
            "Java picks the right one at compile time by matching the arguments."
          ],
          visual: {
            type: "fan",
            from: { i: "☕", t: "area(...)" },
            to: [{ i: "⬛", t: "area(4)", s: "square" }, { i: "▭", t: "area(3, 5)", s: "rectangle" }, { i: "⚪", t: "area(1.0)", s: "circle" }]
          }
        },
        {
          title: "Passing arguments and returning objects",
          points: [
            "Java always passes a copy of the value.",
            "For primitives the copy is the number, so the original never changes.",
            "For objects the copy is the reference, so the method can change the object's contents.",
            "Methods can also return objects, for example a new Phone."
          ],
          visual: {
            type: "compare",
            left: { i: "🔢", t: "Primitive argument", items: ["boost(coins)", "copy of 1 is changed", "coins is still 1"] },
            right: { i: "👛", t: "Object argument", items: ["boost(wallet)", "copy of reference", "wallet[0] becomes 101"] }
          }
        },
        {
          title: "Recursion: a method calling itself",
          points: [
            "Each call solves a smaller version of the problem.",
            "A base case stops the calls: if (n <= 1) return 1;",
            "Calls pile up on the call stack, then unwind with answers."
          ],
          visual: { type: "stack", label: "call stack for factorial(4)", frames: ["factorial(1) = 1  ← base case, top", "factorial(2) = 2 x 1", "factorial(3) = 3 x 2", "factorial(4) = 4 x 6"] }
        },
        {
          title: "Access control, static, final and nested classes",
          points: [
            "public: everyone. private: only inside the class. protected: package plus subclasses. No keyword: package only.",
            "static belongs to the class, shared by all objects (like a counter of users).",
            "final means it cannot change: final variable, final method, final class.",
            "A class can live inside another class (nested or inner) when it only helps that class."
          ],
          visual: {
            type: "chips",
            cols: 2,
            items: [["🌍 public", "open to all"], ["🔒 private", "inside the class only"], ["👪 protected", "package + subclasses"], ["🏘️ default", "same package"], ["📌 static", "one copy, shared"], ["🧊 final", "cannot change"]]
          }
        }
      ],
      code: {
        file: "MethodsDemo",
        src: `class Counter {
    static int created = 0;
    private final int id;

    Counter() { id = ++created; }
    int getId() { return id; }
}

public class MethodsDemo {
    static int area(int side) { return side * side; }
    static int area(int l, int w) { return l * w; }
    static double area(double r) { return Math.PI * r * r; }

    static int factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }

    static void boost(int x, int[] arr) {
        x = x + 100;
        arr[0] = arr[0] + 100;
    }

    public static void main(String[] args) {
        System.out.println(area(4) + " " + area(3, 5) + " " + Math.round(area(1.0)));
        System.out.println("5! = " + factorial(5));

        int coins = 1;
        int[] wallet = {1};
        boost(coins, wallet);
        System.out.println("coins=" + coins + " wallet=" + wallet[0]);

        new Counter();
        new Counter();
        Counter c = new Counter();
        System.out.println("Counter #" + c.getId() + " of " + Counter.created);
    }
}`,
        output: `16 15 3
5! = 120
coins=1 wallet=101
Counter #3 of 3`
      },
      realLife: {
        title: "Online shopping cart",
        story: "addToCart(item) and addToCart(item, qty) are overloaded. The total number of shoppers online is static, shared by everyone. Your saved card number is private, and the GST rate is final.",
        map: [["addToCart with or without quantity", "overloading"], ["Live shopper count", "static"], ["Card number", "private"], ["GST rate", "final"], ["Category menus inside menus", "recursion"]]
      },
      quiz: [
        { q: "Which pair is valid overloading?", options: ["int f(int a) and void f(int b)", "int f(int a) and int f(double a)", "f() and F()", "None"], answer: 1, why: "Overloads must differ in parameter types or count, not just return type." },
        { q: "A static field is...", options: ["One copy per object", "Shared by all objects of the class", "Always private", "Read-only"], answer: 1, why: "static members belong to the class itself." }
      ]
    },
    {
      id: 6,
      icon: "🧬",
      title: "Inheritance and Polymorphism",
      minutes: 11,
      tagline: "Reuse what exists, and let objects decide how to behave.",
      concepts: [
        {
          title: "Inheritance and super",
          points: [
            "class Car extends Vehicle: Car gets Vehicle's fields and methods for free.",
            "super(...) calls the parent constructor. super.method() calls the parent version.",
            "Constructors run top-down: Vehicle first, then Car, then SportsCar.",
            "Java supports multilevel chains but a class extends only one parent."
          ],
          visual: {
            type: "tree",
            root: { i: "🚗", t: "Vehicle", c: [{ i: "🚙", t: "Car", c: [{ i: "🏎️", t: "SportsCar" }] }, { i: "🚲", t: "Bike (final)" }] }
          }
        },
        {
          title: "Overriding and dynamic method dispatch",
          points: [
            "A child can override a parent method with the same signature (@Override).",
            "A parent reference can point to a child object: Vehicle v = new Bike();",
            "At runtime Java calls the child's version. This is dynamic method dispatch, the heart of polymorphism."
          ],
          visual: {
            type: "fan",
            from: { i: "📣", t: "v.honk()" },
            to: [{ i: "🏎️", t: "SportsCar", s: "VROOM!" }, { i: "🚲", t: "Bike", s: "Tring tring" }, { i: "🚗", t: "Vehicle", s: "Beep" }]
          }
        },
        {
          title: "Abstract classes, final and Object",
          points: [
            "abstract class Vehicle cannot be created directly. abstract methods must be filled in by children.",
            "final on a method stops overriding. final on a class stops inheritance.",
            "Every class secretly extends Object, which gives toString(), equals() and getClass()."
          ],
          visual: {
            type: "chips",
            cols: 3,
            items: [["🧩 abstract", "a template with gaps"], ["🧊 final", "no overriding or extending"], ["🌳 Object", "parent of everyone"]]
          }
        }
      ],
      code: {
        file: "Garage",
        src: `abstract class Vehicle {
    protected String name;

    Vehicle(String name) {
        this.name = name;
        System.out.println("Vehicle built: " + name);
    }

    abstract int wheels();

    String honk() { return "Beep"; }
}

class Car extends Vehicle {
    Car(String name) {
        super(name);
        System.out.println("Car ready");
    }

    int wheels() { return 4; }
}

class SportsCar extends Car {
    SportsCar(String name) {
        super(name);
        System.out.println("Turbo on");
    }

    @Override
    String honk() { return "VROOM! (" + super.honk() + ")"; }
}

final class Bike extends Vehicle {
    Bike(String name) { super(name); }

    int wheels() { return 2; }

    @Override
    String honk() { return "Tring tring"; }
}

public class Garage {
    public static void main(String[] args) {
        Vehicle[] garage = { new SportsCar("Ferrari"), new Bike("Hero") };
        for (Vehicle v : garage) {
            System.out.println(v.name + ": " + v.wheels() + " wheels, " + v.honk());
        }
        Object o = garage[1];
        System.out.println(o instanceof Vehicle);
    }
}`,
        output: `Vehicle built: Ferrari
Car ready
Turbo on
Vehicle built: Hero
Ferrari: 4 wheels, VROOM! (Beep)
Hero: 2 wheels, Tring tring
true`
      },
      realLife: {
        title: "Notifications on your phone",
        story: "Every app sends a Notification, but WhatsApp shows a message preview, a cricket app shows the live score and a bank app shows an OTP. The phone just calls show() and each type decides how to look.",
        map: [["Notification", "abstract parent class"], ["ChatNotification, ScoreNotification", "subclasses"], ["show() looks different for each", "overriding"], ["Phone calls show() on a list", "dynamic dispatch"]]
      },
      quiz: [
        { q: "Vehicle v = new Bike(); v.honk(); which honk runs?", options: ["Vehicle's", "Bike's", "Both", "Compile error"], answer: 1, why: "Dynamic dispatch picks the actual object's method at runtime." },
        { q: "Can you write new Vehicle() if Vehicle is abstract?", options: ["Yes", "No", "Only in main", "Only with super"], answer: 1, why: "Abstract classes cannot be instantiated directly." }
      ]
    },
    {
      id: 7,
      icon: "🔌",
      title: "Packages and Interfaces",
      minutes: 11,
      tagline: "Organise your code and agree on contracts.",
      concepts: [
        {
          title: "Packages: folders for classes",
          points: [
            "A package groups related classes: package com.quest.canteen;",
            "It avoids name clashes and controls access (default access = same package).",
            "import brings classes in: import java.util.Scanner; or import java.util.*;"
          ],
          visual: {
            type: "tree",
            root: { i: "📁", t: "com.quest", c: [{ i: "📁", t: "canteen", c: [{ i: "☕", t: "Menu.java" }, { i: "🧾", t: "Bill.java" }] }, { i: "📁", t: "library", c: [{ i: "📚", t: "Book.java" }] }] }
          }
        },
        {
          title: "Interfaces: a contract or a plug socket",
          points: [
            "An interface lists what must be done, not how: interface Payable { boolean pay(double amt); }",
            "A class implements it and fills in the how. A class can implement many interfaces.",
            "Code that talks to the interface works with any implementation, like any charger fitting a USB-C port."
          ],
          visual: {
            type: "fan",
            from: { i: "🔌", t: "Payable" },
            to: [{ i: "📲", t: "Upi", s: "implements" }, { i: "💳", t: "Card", s: "implements" }, { i: "👛", t: "Wallet", s: "implements" }]
          }
        },
        {
          title: "default, static and private methods in interfaces",
          points: [
            "default methods give a ready-made body that classes may keep or override.",
            "static methods belong to the interface itself: Payable.of(\"UPI\").",
            "private methods are helpers shared by default methods, hidden from outside."
          ],
          visual: {
            type: "chips",
            cols: 2,
            items: [["📝 abstract", "must implement"], ["🎁 default", "free body, can override"], ["🏛️ static", "call on interface name"], ["🔒 private", "internal helper"]]
          }
        }
      ],
      code: {
        file: "Checkout",
        src: `interface Payable {
    boolean pay(double amount);
    String name();

    default String receipt(double amount) {
        return name() + " paid Rs." + format(amount);
    }

    static Payable of(String type) {
        return type.equals("UPI") ? new Upi() : new Card();
    }

    private String format(double amount) {
        return String.format("%.2f", amount);
    }
}

class Upi implements Payable {
    public boolean pay(double amount) { return amount <= 100000; }
    public String name() { return "UPI"; }
}

class Card implements Payable {
    public boolean pay(double amount) { return amount <= 50000; }
    public String name() { return "Card"; }
}

public class Checkout {
    public static void main(String[] args) {
        double bill = 1299.5;
        for (String type : new String[] {"UPI", "Card"}) {
            Payable p = Payable.of(type);
            if (p.pay(bill)) {
                System.out.println(p.receipt(bill));
            }
        }
    }
}`,
        output: `UPI paid Rs.1299.50
Card paid Rs.1299.50`
      },
      realLife: {
        title: "Checkout page payments",
        story: "The checkout page does not care whether you pay by UPI, card or wallet. It only needs something that can pay(). Each payment method is a separate class in its own package, all keeping the same Payable promise.",
        map: [["Pay button", "calls the interface"], ["UPI, Card, Wallet", "implementations"], ["com.shop.payments folder", "package"], ["Common receipt format", "default method"]]
      },
      quiz: [
        { q: "How many interfaces can one class implement?", options: ["Only one", "Two", "Many", "None"], answer: 2, why: "A class extends one class but can implement many interfaces." },
        { q: "Which statement brings in Scanner?", options: ["package java.util;", "import java.util.Scanner;", "include Scanner", "using Scanner"], answer: 1, why: "import makes a class from another package available." }
      ]
    },
    {
      id: 8,
      icon: "🛡️",
      title: "Exception Handling",
      minutes: 10,
      tagline: "When things go wrong, fail gracefully.",
      concepts: [
        {
          title: "What is an exception?",
          points: [
            "An exception is an unexpected event at runtime: dividing by zero, a missing file, bad input.",
            "Uncaught, it crashes the program with a stack trace.",
            "Errors are serious JVM problems. Checked exceptions must be handled. Runtime exceptions are usually bugs."
          ],
          visual: {
            type: "tree",
            root: { i: "💥", t: "Throwable", c: [{ i: "☠️", t: "Error", c: [{ i: "🧠", t: "OutOfMemoryError" }] }, { i: "⚠️", t: "Exception", c: [{ i: "📂", t: "IOException (checked)" }, { i: "🏃", t: "RuntimeException", c: [{ i: "➗", t: "ArithmeticException" }] }] }] }
          }
        },
        {
          title: "try, catch and finally",
          points: [
            "Put risky code in try. Handle problems in catch.",
            "You can have several catch blocks, or catch (A | B e) together. try blocks can be nested.",
            "finally always runs, error or not. Use it to close files or print receipts."
          ],
          visual: {
            type: "flow",
            steps: [{ i: "🎪", t: "try", s: "risky jump" }, { i: "🥅", t: "catch", s: "safety net" }, { i: "🧹", t: "finally", s: "always cleans up" }]
          }
        },
        {
          title: "throw, throws and custom exceptions",
          points: [
            "throw new InsufficientFundsException(\"...\") raises an exception yourself.",
            "throws in a method signature warns callers that it may throw.",
            "Make your own exception by extending Exception. Chain exceptions with a cause to keep the full story."
          ],
          visual: {
            type: "flow",
            steps: [{ i: "🏧", t: "withdraw(900)", s: "balance 300" }, { i: "🚨", t: "throw", s: "custom exception" }, { i: "🙋", t: "caller catches", s: "shows a message" }]
          }
        }
      ],
      code: {
        file: "SafeWallet",
        src: `class InsufficientFundsException extends Exception {
    InsufficientFundsException(String message) { super(message); }
}

public class SafeWallet {
    static int balance = 500;

    static void withdraw(int amount) throws InsufficientFundsException {
        if (amount > balance) {
            throw new InsufficientFundsException("Need " + amount + ", have " + balance);
        }
        balance -= amount;
        System.out.println("Withdrew " + amount + ", left " + balance);
    }

    public static void main(String[] args) {
        try {
            withdraw(200);
            withdraw(400);
        } catch (InsufficientFundsException e) {
            System.out.println("Blocked: " + e.getMessage());
        } finally {
            System.out.println("Receipt printed");
        }

        try {
            int[] marks = {90, 80};
            System.out.println(marks[2] / 0);
        } catch (ArithmeticException | ArrayIndexOutOfBoundsException e) {
            System.out.println("Caught " + e.getClass().getSimpleName());
        }

        try {
            try {
                Integer.parseInt("12a");
            } catch (NumberFormatException e) {
                throw new IllegalStateException("Bad input in form", e);
            }
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage() + " <- caused by " + e.getCause().getClass().getSimpleName());
        }
    }
}`,
        output: `Withdrew 200, left 300
Blocked: Need 400, have 300
Receipt printed
Caught ArrayIndexOutOfBoundsException
Bad input in form <- caused by NumberFormatException`
      },
      realLife: {
        title: "UPI payment failure",
        story: "When a payment fails, the app does not crash. It catches the problem, shows 'Payment failed, money will be refunded', and always records the transaction in your history.",
        map: [["Sending money", "try"], ["'Insufficient balance' popup", "custom exception + catch"], ["Transaction saved either way", "finally"], ["'Bank server down' caused by 'timeout'", "chained exception"]]
      },
      quiz: [
        { q: "Which block always runs?", options: ["try", "catch", "finally", "throw"], answer: 2, why: "finally runs whether or not an exception happened." },
        { q: "To create your own checked exception you...", options: ["implement Runnable", "extend Exception", "extend Object only", "use final"], answer: 1, why: "Custom checked exceptions extend Exception." }
      ]
    },
    {
      id: 9,
      icon: "🧵",
      title: "Multithreading",
      minutes: 10,
      tagline: "Doing many things at the same time.",
      concepts: [
        {
          title: "The thread model and the main thread",
          points: [
            "A thread is a separate path of execution inside one program.",
            "Every program starts with the main thread. You can start more.",
            "Like a kitchen: one manager (main) and several chefs cooking in parallel."
          ],
          visual: { type: "lanes", lanes: [["main", "🧑‍💼", 6], ["Chef-A", "🍕", 3.5], ["Chef-B", "🍝", 2.5], ["Chef-C", "🥗", 4.5]] }
        },
        {
          title: "Two ways to create a thread",
          points: [
            "Extend Thread and override run().",
            "Or implement Runnable and pass it to new Thread(...). This is preferred because your class can still extend something else.",
            "Always call start(), not run(). start() creates the new thread."
          ],
          visual: {
            type: "compare",
            left: { i: "🧬", t: "extends Thread", items: ["class Chef extends Thread", "override run()", "new Chef().start()"] },
            right: { i: "🤝", t: "implements Runnable", items: ["class Order implements Runnable", "write run()", "new Thread(order).start()"] }
          }
        },
        {
          title: "join, isAlive, priority and states",
          points: [
            "isAlive() tells if a thread is still running. join() waits for it to finish.",
            "setPriority(1 to 10) is a hint to the scheduler, not a guarantee.",
            "getState() shows NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING or TERMINATED."
          ],
          visual: {
            type: "flow",
            steps: [{ i: "🐣", t: "NEW", s: "created" }, { i: "🏃", t: "RUNNABLE", s: "start()" }, { i: "⏳", t: "WAITING", s: "sleep / join" }, { i: "🏁", t: "TERMINATED", s: "run() done" }]
          }
        }
      ],
      code: {
        file: "Kitchen",
        src: `class Chef extends Thread {
    private final String dish;

    Chef(String name, String dish) {
        super(name);
        this.dish = dish;
    }

    public void run() {
        for (int step = 1; step <= 3; step++) {
            System.out.println(getName() + " -> " + dish + " step " + step);
            try {
                Thread.sleep(100);
            } catch (InterruptedException e) {
                return;
            }
        }
    }
}

public class Kitchen {
    public static void main(String[] args) throws InterruptedException {
        System.out.println("Manager: " + Thread.currentThread().getName());

        Chef a = new Chef("Chef-A", "Pizza");
        Thread b = new Thread(() -> System.out.println("Chef-B -> Pasta done"), "Chef-B");
        a.setPriority(Thread.MAX_PRIORITY);

        System.out.println("Chef-A is " + a.getState());
        a.start();
        b.start();
        System.out.println("Chef-A alive? " + a.isAlive());

        a.join();
        b.join();
        System.out.println("Chef-A is " + a.getState() + ", all orders served!");
    }
}`,
        output: `Manager: main
Chef-A is NEW
Chef-A alive? true
Chef-A -> Pizza step 1
Chef-B -> Pasta done
Chef-A -> Pizza step 2
Chef-A -> Pizza step 3
Chef-A is TERMINATED, all orders served!
(the middle lines may appear in a different order each run)`
      },
      realLife: {
        title: "Streaming a video",
        story: "While you watch a video, one thread plays it, another downloads the next seconds, another loads comments and another counts views. If it all ran on one thread, the video would freeze every time comments loaded.",
        map: [["Video playing smoothly", "main / UI thread"], ["Buffering ahead", "background thread"], ["Comments loading", "another thread"], ["Wait for download before playing", "join()"]]
      },
      quiz: [
        { q: "Which method actually starts a new thread?", options: ["run()", "start()", "join()", "sleep()"], answer: 1, why: "start() creates the thread, which then calls run()." },
        { q: "join() makes the current thread...", options: ["Stop forever", "Wait until the other thread finishes", "Run faster", "Change priority"], answer: 1, why: "join() blocks until the target thread terminates." }
      ]
    },
    {
      id: 10,
      icon: "🎁",
      title: "Enums, Wrappers and Autoboxing",
      minutes: 9,
      tagline: "Fixed choices and turning primitives into objects.",
      concepts: [
        {
          title: "Enums: a fixed menu of choices",
          points: [
            "enum Department { CSE, ISE, ECE, MECH } allows only these values. No typos possible.",
            "values() gives all constants. valueOf(\"ISE\") turns text into a constant.",
            "Enums can have fields, constructors and methods, for example a cup size with its ml value."
          ],
          visual: { type: "chips", cols: 4, items: [["CSE", "ordinal 0"], ["ISE", "ordinal 1"], ["ECE", "ordinal 2"], ["MECH", "ordinal 3"]] }
        },
        {
          title: "Type wrappers",
          points: [
            "Each primitive has an object twin: int → Integer, double → Double, char → Character, boolean → Boolean.",
            "Wrappers are needed where only objects are allowed, such as collections and generics.",
            "They come with handy helpers: Integer.parseInt(\"42\"), Integer.MAX_VALUE, Character.isLetter('J')."
          ],
          visual: {
            type: "chips",
            cols: 4,
            items: [["int", "→ Integer"], ["double", "→ Double"], ["char", "→ Character"], ["boolean", "→ Boolean"], ["byte", "→ Byte"], ["short", "→ Short"], ["long", "→ Long"], ["float", "→ Float"]]
          }
        },
        {
          title: "Autoboxing and unboxing",
          points: [
            "Autoboxing: Java wraps automatically. Integer likes = 41;",
            "Unboxing: Java unwraps automatically in expressions. int total = likes + 8;",
            "It also works for method arguments, return values, Boolean and Character."
          ],
          visual: {
            type: "flow",
            steps: [{ i: "🔢", t: "41", s: "int" }, { i: "🎁", t: "autobox", s: "Integer.valueOf" }, { i: "📦", t: "Integer", s: "object" }, { i: "📤", t: "unbox", s: "intValue()" }]
          }
        }
      ],
      code: {
        file: "EnumWrapDemo",
        src: `enum Department { CSE, ISE, ECE, MECH }

enum Size {
    SMALL(150), MEDIUM(250), LARGE(350);

    private final int ml;
    Size(int ml) { this.ml = ml; }
    int ml() { return ml; }
}

public class EnumWrapDemo {
    public static void main(String[] args) {
        for (Department d : Department.values()) System.out.print(d + " ");
        System.out.println();

        Department mine = Department.valueOf("ISE");
        System.out.println("Picked " + mine + " at position " + mine.ordinal());
        System.out.println("LARGE cup = " + Size.LARGE.ml() + " ml");

        Integer likes = 41;
        likes++;
        int total = likes + 8;
        Double price = Double.valueOf("99.5");
        Boolean ok = total > 40;
        Character c = 'J';
        System.out.println(likes + " " + total + " " + price + " " + ok + " " + Character.isLetter(c));
        System.out.println(Integer.MAX_VALUE + " " + Integer.parseInt("2026"));
    }
}`,
        output: `CSE ISE ECE MECH 
Picked ISE at position 1
LARGE cup = 350 ml
42 50 99.5 true true
2147483647 2026`
      },
      realLife: {
        title: "Coffee shop order screen",
        story: "Cup size is an enum: SMALL, MEDIUM, LARGE, nothing else. The quantity you type in the app arrives as text \"2\" and becomes an Integer. Prices sit in a list, which only holds objects, so doubles are autoboxed.",
        map: [["Cup size buttons", "enum"], ["Typed quantity \"2\"", "Integer.parseInt"], ["Price list of objects", "wrappers"], ["Total = price x qty", "auto-unboxing"]]
      },
      quiz: [
        { q: "Department.valueOf(\"ECE\") returns...", options: ["The text \"ECE\"", "Department.ECE", "2", "null"], answer: 1, why: "valueOf converts a name into the matching enum constant." },
        { q: "Integer x = 5; is an example of...", options: ["Casting", "Autoboxing", "Inheritance", "Overloading"], answer: 1, why: "The int 5 is wrapped into an Integer automatically." }
      ]
    },
    {
      id: 11,
      icon: "🧪",
      title: "Generics",
      minutes: 9,
      tagline: "Write once, use safely with any type.",
      concepts: [
        {
          title: "Why generics?",
          points: [
            "Without generics a box holds Object, and you must cast. A wrong cast crashes at runtime.",
            "With Box<T>, T is a type placeholder. Box<String> only accepts Strings.",
            "Mistakes are caught at compile time, and no casts are needed."
          ],
          visual: {
            type: "compare",
            left: { i: "📦", t: "Box (Object)", items: ["put anything", "(String) box.get()", "wrong cast = crash 💥"] },
            right: { i: "🏷️", t: "Box<String>", items: ["only Strings allowed", "box.get() is a String", "mistakes caught early ✅"] }
          }
        },
        {
          title: "Two type parameters and the general form",
          points: [
            "class Pair<K, V> holds a key of one type and a value of another.",
            "General form: class Name<T1, T2, ..., Tn> { ... }",
            "Generics work only with objects, so use Integer, not int. Autoboxing makes this painless.",
            "The diamond <> lets Java infer the types: new Pair<>(\"Riya\", 98)."
          ],
          visual: {
            type: "fan",
            from: { i: "🧪", t: "Pair<K, V>" },
            to: [{ i: "🏅", t: "<String, Integer>", s: "Riya = 98" }, { i: "🌙", t: "<String, Boolean>", s: "darkMode = true" }, { i: "📍", t: "<Double, Double>", s: "12.9 = 77.6" }]
          }
        }
      ],
      code: {
        file: "GenericsDemo",
        src: `class Box<T> {
    private T item;
    void put(T item) { this.item = item; }
    T get() { return item; }
}

class Pair<K, V> {
    private final K key;
    private final V value;

    Pair(K key, V value) {
        this.key = key;
        this.value = value;
    }

    public String toString() { return key + " = " + value; }
}

public class GenericsDemo {
    public static void main(String[] args) {
        Box<String> giftBox = new Box<>();
        giftBox.put("Headphones");
        String gift = giftBox.get();

        Box<Integer> coinBox = new Box<>();
        coinBox.put(250);
        int coins = coinBox.get() + 50;

        Pair<String, Integer> score = new Pair<>("Riya", 98);
        Pair<String, Boolean> flag = new Pair<>("darkMode", true);

        System.out.println(gift + " | " + coins);
        System.out.println(score + " | " + flag);
        // coinBox.put("hello"); would not compile - caught early!
    }
}`,
        output: `Headphones | 300
Riya = 98 | darkMode = true`
      },
      realLife: {
        title: "Delivery parcels and app settings",
        story: "A courier company uses the same Parcel<T> for books, phones or clothes, and the label guarantees what is inside. App settings are Pair<String, Boolean> like (\"darkMode\", true).",
        map: [["Parcel labelled 'Phone'", "Box<Phone>"], ["Setting name and value", "Pair<String, Boolean>"], ["Wrong item rejected at the counter", "compile-time check"]]
      },
      quiz: [
        { q: "Which is a valid generic declaration?", options: ["Box<int> b;", "Box<Integer> b;", "Box(Integer) b;", "Box[Integer] b;"], answer: 1, why: "Type arguments must be objects, so use Integer." },
        { q: "Main benefit of generics?", options: ["Faster CPU", "Type safety at compile time", "Smaller files", "No need for classes"], answer: 1, why: "Generics catch type mistakes before the program runs." }
      ]
    }
  ],

  jarProjects: [
    {
      id: "library",
      title: "Campus Library Manager",
      icon: "📚",
      color: "#7c5cff",
      brief: "Build a console library system where students borrow and return books, with late fees and clear error messages.",
      mustUse: ["Classes: Book, Member, Library", "Enum Genre", "Custom BookNotAvailableException", "Generic Shelf<T>", "Array or ArrayList of books"],
      features: ["Add, search and list books", "Borrow and return with checks", "Late fee using if-else", "Show a member's borrowed books"],
      stretch: ["Save books to a file", "A background thread that reminds about due dates"],
      starter: `enum Genre { FICTION, SCIENCE, TECH, COMICS }

class BookNotAvailableException extends Exception {
    BookNotAvailableException(String title) { super(title + " is already borrowed"); }
}

class Book {
    private final String title;
    private final Genre genre;
    private boolean borrowed;

    Book(String title, Genre genre) {
        this.title = title;
        this.genre = genre;
    }

    void borrow() throws BookNotAvailableException {
        if (borrowed) throw new BookNotAvailableException(title);
        borrowed = true;
    }

    void giveBack() { borrowed = false; }
    String getTitle() { return title; }
    Genre getGenre() { return genre; }
}

public class Library {
    public static void main(String[] args) {
        Book b = new Book("Wings of Fire", Genre.SCIENCE);
        try {
            b.borrow();
            b.borrow();
        } catch (BookNotAvailableException e) {
            System.out.println(e.getMessage());
        }
        // TODO: Member class, Shelf<T>, late fees, search
    }
}`
    },
    {
      id: "parking",
      title: "Smart Parking Lot",
      icon: "🅿️",
      color: "#00c2a8",
      brief: "Simulate a mall parking lot with bikes, cars and trucks that pay different fees, and gates that work at the same time.",
      mustUse: ["Abstract class Vehicle with subclasses", "Interface Payable", "Overriding fee()", "Threads for 2 entry gates", "Custom ParkingFullException"],
      features: ["Park and remove vehicles", "Fee by type and hours", "Show free slots", "Two gates entering cars in parallel"],
      stretch: ["Enum SlotSize", "Daily revenue report"],
      starter: `interface Payable {
    double fee(int hours);
}

abstract class Vehicle implements Payable {
    protected final String number;
    Vehicle(String number) { this.number = number; }
}

class Bike extends Vehicle {
    Bike(String number) { super(number); }
    public double fee(int hours) { return 10 * hours; }
}

class Car extends Vehicle {
    Car(String number) { super(number); }
    public double fee(int hours) { return 30 * hours; }
}

public class ParkingLot {
    public static void main(String[] args) {
        Vehicle[] slots = new Vehicle[5];
        slots[0] = new Bike("KA01AB1234");
        slots[1] = new Car("KA05MN9876");
        for (Vehicle v : slots) {
            if (v != null) System.out.println(v.number + " pays " + v.fee(3));
        }
        // TODO: Truck, ParkingFullException, two gate threads
    }
}`
    },
    {
      id: "movie",
      title: "Movie Ticket Booking",
      icon: "🎬",
      color: "#ff5c8a",
      brief: "A cinema booking system with a seat grid, ticket categories and safe booking when two people grab the same seat.",
      mustUse: ["2D array for seats", "Enum SeatType (SILVER, GOLD, RECLINER)", "Custom SeatTakenException", "Threads booking at the same time", "Overloaded book() methods"],
      features: ["Show the seat map", "Book single or multiple seats", "Price by seat type", "Cancel a booking"],
      stretch: ["Generic Pair<Integer, Integer> for seat positions", "Coupon codes with switch"],
      starter: `enum SeatType {
    SILVER(150), GOLD(250), RECLINER(450);
    final int price;
    SeatType(int price) { this.price = price; }
}

class SeatTakenException extends Exception {
    SeatTakenException(int r, int c) { super("Seat " + r + "-" + c + " is taken"); }
}

public class Cinema {
    private final boolean[][] seats = new boolean[5][8];

    synchronized void book(int r, int c) throws SeatTakenException {
        if (seats[r][c]) throw new SeatTakenException(r, c);
        seats[r][c] = true;
    }

    public static void main(String[] args) {
        Cinema hall = new Cinema();
        try {
            hall.book(2, 3);
            hall.book(2, 3);
        } catch (SeatTakenException e) {
            System.out.println(e.getMessage());
        }
        System.out.println("Gold seat costs " + SeatType.GOLD.price);
        // TODO: seat map, overloaded book(), parallel bookings
    }
}`
    },
    {
      id: "quiz",
      title: "Quiz Master Game",
      icon: "🧠",
      color: "#ffb020",
      brief: "A console quiz game with different question types, a countdown timer thread and a leaderboard.",
      mustUse: ["Abstract Question with MCQ and TrueFalse subclasses", "Interface Scorable", "Timer thread", "Enum Level (EASY, MEDIUM, HARD)", "Wrapper parsing of answers"],
      features: ["Ask 5 questions", "Score by level", "Handle bad input with exceptions", "Show final rank"],
      stretch: ["Generic Leaderboard<T>", "Random question order"],
      starter: `enum Level { EASY, MEDIUM, HARD }

abstract class Question {
    protected final String text;
    protected final Level level;

    Question(String text, Level level) {
        this.text = text;
        this.level = level;
    }

    abstract boolean check(String answer);

    int points() { return (level.ordinal() + 1) * 10; }
}

class TrueFalse extends Question {
    private final boolean correct;

    TrueFalse(String text, Level level, boolean correct) {
        super(text, level);
        this.correct = correct;
    }

    boolean check(String answer) { return Boolean.parseBoolean(answer) == correct; }
}

public class QuizMaster {
    public static void main(String[] args) {
        Question q = new TrueFalse("Java runs on the JVM", Level.EASY, true);
        int score = q.check("true") ? q.points() : 0;
        System.out.println(q.text + " -> score " + score);
        // TODO: MCQ class, Scanner input, timer thread, leaderboard
    }
}`
    },
    {
      id: "hospital",
      title: "Hospital Token Queue",
      icon: "🏥",
      color: "#3fa9ff",
      brief: "A clinic token system where patients get tokens, emergencies jump the queue and two doctors serve patients in parallel.",
      mustUse: ["Class Patient with static token counter", "Enum Priority (NORMAL, URGENT, EMERGENCY)", "Stack or array-based queue class", "Doctor threads with join", "Custom QueueEmptyException"],
      features: ["Issue tokens", "Serve by priority", "Show waiting list", "Daily summary"],
      stretch: ["Generic Queue<T>", "Average waiting time using wrappers"],
      starter: `enum Priority { NORMAL, URGENT, EMERGENCY }

class Patient {
    private static int nextToken = 1;
    final int token;
    final String name;
    final Priority priority;

    Patient(String name, Priority priority) {
        this.token = nextToken++;
        this.name = name;
        this.priority = priority;
    }

    public String toString() { return "#" + token + " " + name + " (" + priority + ")"; }
}

public class Clinic {
    public static void main(String[] args) {
        Patient[] waiting = {
            new Patient("Kiran", Priority.NORMAL),
            new Patient("Divya", Priority.EMERGENCY)
        };
        for (Patient p : waiting) System.out.println(p);
        // TODO: priority queue class, doctor threads, QueueEmptyException
    }
}`
    }
  ]
};

for (const t of course.topics) {
  const { id, ...more } = extras.find((x) => x.id === t.id) || {};
  Object.assign(t, more);
  t.cafe = cafe.find((c) => c.topic === t.id) || null;
  t.xray = xray[t.id] || null;
}
course.cafe = cafe;

export default course;
