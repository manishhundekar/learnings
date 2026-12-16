// Topic 4 extras: Classes and Objects
export default {
  id: 4,
  analogy: {
    icon: "🍪",
    title: "A cookie cutter, cookies, remotes and a cleaner",
    mantra: "One cutter, many cookies; hold them by remote, unused ones get swept.",
    pairs: [
      ["Class", "The cookie cutter shape"],
      ["Object", "Each cookie pressed out with new, with its own toppings"],
      ["Constructor", "Decorating each cookie the moment it is cut"],
      ["Method", "Something a cookie can do when you ask it"],
      ["Reference variable", "A remote control pointing at one cookie; two remotes can share it"],
      ["Garbage collection", "The cleaner sweeping away cookies no remote points at"]
    ]
  },

  examples: [
    {
      icon: "🎓",
      title: "Student table from objects",
      scenario: "Class rep needs a neat contact sheet of N students: USN, name, branch and phone.",
      visual: {
        type: "memory",
        stack: [{ name: "list", type: "Student[]", ref: "h1" }],
        heap: [
          { id: "h1", type: "Student[]", fields: [["[0]", "->h2"], ["[1]", "->h3"], ["[2]", "->h4"]] },
          { id: "h2", type: "Student", fields: [["usn", "\"1JQ24CS001\""], ["name", "\"Aarav\""]] },
          { id: "h3", type: "Student", fields: [["usn", "\"1JQ24EC014\""], ["name", "\"Diya\""]] },
          { id: "h4", type: "Student", fields: [["usn", "\"1JQ24ME027\""], ["name", "\"Kabir\""]] }
        ]
      },
      code: {
        file: "StudentTable",
        src: `public class StudentTable {
    public static void main(String[] args) {
        Student[] list = {
            new Student("1JQ24CS001", "Aarav", "CSE", "9876543210"),
            new Student("1JQ24EC014", "Diya", "ECE", "9123456780"),
            new Student("1JQ24ME027", "Kabir", "MECH", "9988776655")
        };
        int n = list.length;
        String line = "+------------+--------+--------+------------+";
        System.out.println("Students: " + n);
        System.out.println(line);
        System.out.printf("| %-10s | %-6s | %-6s | %-10s |%n", "USN", "Name", "Branch", "Phone");
        System.out.println(line);
        for (Student s : list) {
            System.out.printf("| %-10s | %-6s | %-6s | %-10s |%n", s.usn, s.name, s.branch, s.phone);
        }
        System.out.println(line);
    }
}

class Student {
    String usn, name, branch, phone; // phone as text: no maths on it

    Student(String usn, String name, String branch, String phone) {
        this.usn = usn;
        this.name = name;
        this.branch = branch;
        this.phone = phone;
    }
}`,
        output: `Students: 3
+------------+--------+--------+------------+
| USN        | Name   | Branch | Phone      |
+------------+--------+--------+------------+
| 1JQ24CS001 | Aarav  | CSE    | 9876543210 |
| 1JQ24EC014 | Diya   | ECE    | 9123456780 |
| 1JQ24ME027 | Kabir  | MECH   | 9988776655 |
+------------+--------+--------+------------+`
      },
      explain: [
        "Each new Student(...) builds one object on the heap.",
        "The array holds only references to those three objects.",
        "%-10s left-aligns text in a 10 character column."
      ],
      takeaway: "One class, N objects, one loop prints them all."
    },
    {
      icon: "🍱",
      title: "Two constructors, one order",
      scenario: "A food app offers a quick default thali order or a custom order with dish, quantity and price.",
      visual: {
        type: "seq",
        actors: ["main", "FoodOrder()", "FoodOrder(d,q,p)"],
        msgs: [
          ["main", "FoodOrder()", "new FoodOrder()"],
          ["FoodOrder()", "FoodOrder(d,q,p)", "this(\"Veg Thali\", 1, 120)"],
          ["FoodOrder(d,q,p)", "FoodOrder()", "fields set"],
          ["FoodOrder()", "main", "reference returned"]
        ]
      },
      code: {
        file: "FoodOrder",
        src: `public class FoodOrder {
    String dish;
    int qty;
    double price;

    FoodOrder() {
        this("Veg Thali", 1, 120); // reuse the other constructor
        System.out.println("Default order created");
    }

    FoodOrder(String dish, int qty, double price) {
        this.dish = dish;
        this.qty = qty;
        this.price = price;
    }

    double total() { return qty * price; }

    public static void main(String[] args) {
        FoodOrder a = new FoodOrder();
        FoodOrder b = new FoodOrder("Paneer Tikka", 2, 180);
        System.out.println(a.dish + " Rs." + a.total());
        System.out.println(b.dish + " Rs." + b.total());
    }
}`,
        output: `Default order created
Veg Thali Rs.120.0
Paneer Tikka Rs.360.0`
      },
      explain: [
        "this(...) must be the first line; it chains to the other constructor.",
        "this.dish means the field; plain dish means the parameter.",
        "qty * price promotes int to double, so .0 appears."
      ],
      takeaway: "Chain constructors with this(...) to avoid repeating setup."
    },
    {
      icon: "🏏",
      title: "Two remotes, one scoreboard",
      scenario: "TV and the cricket app show the same live score. Then the app switches to another match.",
      visual: {
        type: "memory",
        stack: [
          { name: "tv", type: "Scoreboard", ref: "h1" },
          { name: "app", type: "Scoreboard", ref: "h2" },
          { name: "copy", type: "Scoreboard", ref: "h3" }
        ],
        heap: [
          { id: "h1", type: "Scoreboard", fields: [["team", "\"India\""], ["runs", "6"]] },
          { id: "h2", type: "Scoreboard", fields: [["team", "\"Australia\""], ["runs", "4"]] },
          { id: "h3", type: "Scoreboard", fields: [["team", "\"India\""], ["runs", "6"]] }
        ]
      },
      code: {
        file: "Scoreboard",
        src: `public class Scoreboard {
    String team;
    int runs;

    Scoreboard(String team) { this.team = team; }

    public static void main(String[] args) {
        Scoreboard tv = new Scoreboard("India");
        Scoreboard app = tv; // copies the reference, not the object
        app.runs += 6;
        System.out.println(tv.team + " " + tv.runs);

        app = new Scoreboard("Australia"); // app now points elsewhere
        app.runs = 4;
        System.out.println(tv.team + " " + tv.runs + " | " + app.team + " " + app.runs);
        System.out.println(tv == app);

        Scoreboard copy = new Scoreboard("India");
        copy.runs = 6;
        System.out.println(tv == copy);
    }
}`,
        output: `India 6
India 6 | Australia 4
false
false`
      },
      explain: [
        "app = tv copies an address; both arrows hit one object.",
        "Re-pointing app never changes tv or the India object.",
        "== compares addresses, so equal-looking objects are still false."
      ],
      takeaway: "Assigning a reference shares the object; new makes another."
    },
    {
      icon: "📸",
      title: "Methods and garbage posts",
      scenario: "An Instagram post gets likes through method calls, while a deleted draft becomes garbage.",
      visual: {
        type: "memory",
        stack: [
          { name: "p", type: "InstaPost", ref: "h1" },
          { name: "draft", type: "InstaPost", val: "null" }
        ],
        heap: [
          { id: "h1", type: "InstaPost", fields: [["caption", "->h2"], ["likes", "3"]] },
          { id: "h2", type: "String", fields: [["value", "\"Sunset at Marine Drive\""]] },
          { id: "h3", type: "InstaPost", fields: [["caption", "\"Blurry selfie\""], ["likes", "0"]] }
        ]
      },
      code: {
        file: "InstaPost",
        src: `public class InstaPost {
    String caption;
    int likes;

    InstaPost(String caption) { this.caption = caption; }

    InstaPost like() {
        likes++;
        return this; // hand back the same object
    }

    String show() { return caption + ": " + likes + " likes"; }

    public static void main(String[] args) {
        InstaPost p = new InstaPost("Sunset at Marine Drive");
        p.like().like().like();
        System.out.println(p.show());

        InstaPost draft = new InstaPost("Blurry selfie");
        draft = null; // nothing points to the selfie now
        new InstaPost("Temp").like(); // never stored, garbage at once
        System.out.println("Reachable posts: 1");
    }
}`,
        output: `Sunset at Marine Drive: 3 likes
Reachable posts: 1`
      },
      explain: [
        "Returning this lets calls chain on the same object.",
        "After draft = null, no reference reaches the selfie object.",
        "The garbage collector may reclaim it later; you never free memory."
      ],
      takeaway: "No reference, no future: unreachable objects become garbage."
    }
  ],

  interview: [
    {
      q: "What is the difference between a class and an object?",
      a: "A class is a blueprint describing fields and methods; it is loaded once. An object is a real instance created with new, with its own copy of the fields, living on the heap.",
      tip: "Use a quick analogy: house plan vs actual houses.",
      level: "easy"
    },
    {
      q: "What happens if you do not write any constructor?",
      a: "javac adds a default no-argument constructor that calls super(). The moment you write any constructor yourself, that free default disappears.",
      tip: "The second sentence is what they are fishing for.",
      level: "easy"
    },
    {
      q: "What is the difference between == and equals()?",
      a: "== checks if two references point to the same object. equals() checks logical equality when the class overrides it, like String does. Object's default equals() is just ==.",
      tip: "Show the String example: new String(\"hi\") == \"hi\" is false.",
      level: "medium"
    },
    {
      q: "Can a constructor be private? Why would you do that?",
      a: "Yes. It stops other classes from calling new. Used for singletons, factory methods like List.of(), and utility classes such as Math that should never be instantiated.",
      tip: "Name at least one real use: singleton or Math.",
      level: "medium"
    },
    {
      q: "Can you force garbage collection in Java?",
      a: "No. System.gc() is only a request the JVM may ignore. You can only make objects unreachable. finalize() is deprecated for removal; use try-with-resources for cleanup.",
      tip: "Saying System.gc() forces GC is the trap.",
      level: "hard"
    },
    {
      q: "Where do objects, references and local variables live?",
      a: "Objects live on the heap. Local variables, including references, live in the method's stack frame. Fields live inside their object on the heap; static fields live with the class.",
      tip: "Draw stack arrows into the heap while answering.",
      level: "hard"
    }
  ],

  pitfalls: [
    {
      title: "Array of objects left empty",
      bad: `Student[] s = new Student[3];
s[0].name = "Aarav";`,
      good: `Student[] s = new Student[3];
s[0] = new Student();
s[0].name = "Aarav";`,
      why: "new Student[3] makes 3 null slots, not 3 students, so this throws NullPointerException."
    },
    {
      title: "Parameter hides the field",
      bad: `Student(String name) {
    name = name;
}`,
      good: `Student(String name) {
    this.name = name;
}`,
      why: "Without this, the parameter is assigned to itself and the field stays null."
    },
    {
      title: "Constructor with a return type",
      bad: `void Student() { }`,
      good: `Student() { }`,
      why: "Adding void turns it into an ordinary method, so new never runs it."
    }
  ],

  quizMore: [
    {
      q: "Student[] s = new Student[5]; How many Student objects exist?",
      options: ["5", "0", "1", "6"],
      answer: 1,
      why: "Only the array object is created. Its 5 slots hold null."
    },
    {
      q: "Inside a method, what does this refer to?",
      options: ["The class itself", "The parent object", "The current object", "The main method"],
      answer: 2,
      why: "this is the reference to the object on which the method was called."
    },
    {
      q: "When does an object become eligible for garbage collection?",
      options: ["After 60 seconds", "When System.gc() is called", "When its constructor ends", "When no live reference can reach it"],
      answer: 3,
      why: "Reachability from GC roots decides. Time and System.gc() do not."
    }
  ],

  deep: [
    {
      title: "Default constructor rules",
      points: [
        "Write no constructor and javac adds an empty no-arg one.",
        "Write any constructor and the free one is gone.",
        "this(...) or super(...) must be the very first statement."
      ],
      visual: {
        type: "compare",
        left: { i: "🤖", t: "You write none", items: ["javac adds X()", "new X() works"] },
        right: { i: "✍️", t: "You write X(int)", items: ["no free X()", "new X() fails"] }
      }
    },
    {
      title: "Fields vs local variables",
      points: [
        "Fields live inside the object on the heap and get defaults.",
        "Locals live in the method's stack frame and need assignment.",
        "Locals vanish when the method returns; objects may outlive them."
      ],
      visual: {
        type: "memory",
        stack: [
          { name: "p", type: "InstaPost", ref: "h1" },
          { name: "count", type: "int", val: "0" }
        ],
        heap: [{ id: "h1", type: "InstaPost", fields: [["caption", "null"], ["likes", "0"]] }]
      }
    },
    {
      title: "Arrays of objects hold references",
      points: [
        "new Student[3] creates one array object with 3 null slots.",
        "Each slot needs its own new Student(...).",
        "Loop over the array to create and fill every object."
      ],
      visual: { type: "cells", label: "Student[] list = new Student[3]", values: ["null", "null", "null"], hi: 0 }
    }
  ],

  underTheHood: [
    {
      title: "new in bytecode",
      points: [
        "new allocates zeroed memory; dup keeps a copy of the reference.",
        "invokespecial calls the constructor, named <init> in bytecode.",
        "astore saves the ready reference into a local variable slot."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "🆕", t: "new #2", s: "zeroed object" },
          { i: "👯", t: "dup", s: "copy reference" },
          { i: "📥", t: "ldc", s: "push arguments" },
          { i: "🏗️", t: "invokespecial", s: "<init> runs" },
          { i: "💾", t: "astore_1", s: "save in local" }
        ]
      }
    },
    {
      title: "Object header on HotSpot",
      points: [
        "Mark word (8 bytes): hash code, lock state, GC age.",
        "Class pointer (4 bytes compressed) tells which class it is.",
        "Scoreboard: 12 header + 4 + 4 = 20, padded to 24 bytes."
      ],
      visual: {
        type: "bars",
        unit: "bits",
        rows: [
          ["mark word", 64, "hash, lock, age"],
          ["class pointer", 32, "compressed"],
          ["int runs", 32, "field"],
          ["String team", 32, "compressed ref"]
        ]
      }
    },
    {
      title: "GC roots and reachability",
      points: [
        "Roots: locals in live stack frames, static fields, JNI handles.",
        "GC marks everything reachable from roots; the rest is reclaimed.",
        "Java 21 uses the G1 collector by default on servers."
      ],
      visual: {
        type: "compare",
        left: { i: "🌱", t: "Reachable", items: ["p -> Sunset post", "its caption String", "objects in static fields"] },
        right: { i: "🗑️", t: "Unreachable", items: ["Blurry selfie", "Temp post", "freed by GC later"] }
      }
    }
  ]
};
