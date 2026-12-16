// Extras for topic 7: Packages and Interfaces
export default {
  id: 7,
  analogy: {
    icon: "🏫",
    title: "A college campus of departments and roles",
    mantra: "Departments keep names apart; role cards say what to do, never how.",
    pairs: [
      ["Package", "A department building, like CSE or ECE"],
      ["import", "Calling a friend by first name once everyone knows their department"],
      ["Access modifiers", "Which campus doors your ID card can open"],
      ["Interface", "A club role card: 'the treasurer keeps accounts', not how"],
      ["implements", "A student taking that role and doing every listed duty"],
      ["Default method", "A new duty added to the role card with a ready template"],
    ],
  },
  examples: [
    {
      icon: "📐",
      title: "Resizable photo frame",
      scenario: "Instagram turns your 4:5 post into a 9:16 story. Anything Resizable must know how to change width and height.",
      visual: {
        type: "memory",
        stack: [
          { name: "story", type: "Rectangle", ref: "h1" },
          { name: "r", type: "Resizable", ref: "h1" }
        ],
        heap: [{ id: "h1", type: "Rectangle", fields: [["width", "1080"], ["height", "1920"]] }]
      },
      code: {
        file: "ResizeDemo",
        src: `public class ResizeDemo {
    public static void main(String[] args) {
        Rectangle story = new Rectangle(1080, 1350);
        story.show("Post ");
        Resizable r = story; // interface reference, same object
        r.resizeWidth(1080);
        r.resizeHeight(1920);
        story.show("Story");
        System.out.println("r is a Rectangle? " + (r instanceof Rectangle));
    }
}

interface Resizable {
    void resizeWidth(int width);
    void resizeHeight(int height);
}

class Rectangle implements Resizable {
    private int width, height;

    Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }

    public void resizeWidth(int width) { this.width = width; }
    public void resizeHeight(int height) { this.height = height; }

    void show(String label) {
        System.out.println(label + ": " + width + " x " + height + " = " + (width * height) + " px");
    }
}`,
        output: `Post : 1080 x 1350 = 1458000 px
Story: 1080 x 1920 = 2073600 px
r is a Rectangle? true`
      },
      explain: [
        "Interface methods are implicitly public abstract, so Rectangle writes public.",
        "story and r are two references to one Rectangle object.",
        "Through r you see only the Resizable methods, not show()."
      ],
      takeaway: "Interface = promise. The class keeps it with public methods."
    },
    {
      icon: "📦",
      title: "Your own package mypack",
      scenario: "A bank passbook app keeps Balance in its own mypack folder and imports it wherever statements are printed.",
      visual: {
        type: "tree",
        root: {
          i: "📁",
          t: "project",
          s: "javac -d . *.java",
          c: [
            { i: "📁", t: "mypack", s: "package folder", c: [{ i: "📄", t: "Balance.java", s: "package mypack;" }, { i: "⚙️", t: "Balance.class", s: "mypack.Balance" }] },
            { i: "📄", t: "TestBalance.java", s: "import mypack.*;" }
          ]
        }
      },
      code: {
        file: "TestBalance",
        src: `import java.util.ArrayList;
import java.util.List;

// Real project: this file also has "import mypack.Balance;"
public class TestBalance {
    public static void main(String[] args) {
        List<Balance> passbook = new ArrayList<>();
        passbook.add(new Balance("Aarav", 123.23));
        passbook.add(new Balance("Diya", 157.02));
        passbook.add(new Balance("Kabir", -12.33));
        for (Balance b : passbook) b.show();
        java.time.LocalDate day = java.time.LocalDate.of(2026, 12, 11); // full name, no import
        System.out.println("Statement on " + day);
    }
}

// Real project: mypack/Balance.java starts with "package mypack;" and "public class Balance"
class Balance {
    String name;
    double bal;

    public Balance(String name, double bal) {
        this.name = name;
        this.bal = bal;
    }

    public void show() {
        if (bal < 0) System.out.print("--> ");
        System.out.println(name + ": Rs." + bal);
    }
}`,
        output: `Aarav: Rs.123.23
Diya: Rs.157.02
--> Kabir: Rs.-12.33
Statement on 2026-12-11`
      },
      explain: [
        "package mypack; makes the full class name mypack.Balance.",
        "From another package only public members are visible: constructor, show().",
        "import is a shortcut; java.time.LocalDate works without one."
      ],
      takeaway: "Package = folder + namespace. import = short name."
    },
    {
      icon: "📱",
      title: "Two defaults, one phone",
      scenario: "Your phone is a Camera and a MusicPlayer. Both promise a default powerOn(). Which one runs?",
      visual: {
        type: "seq",
        actors: ["main", "Phone", "Camera", "MusicPlayer"],
        msgs: [
          ["main", "Phone", "powerOn()"],
          ["Phone", "Camera", "Camera.super.powerOn()"],
          ["Phone", "MusicPlayer", "MusicPlayer.super.powerOn()"],
          ["Phone", "main", "joined text"]
        ]
      },
      code: {
        file: "SmartPhone",
        src: `public class SmartPhone {
    public static void main(String[] args) {
        System.out.println(new Phone().powerOn());
        System.out.println(new OldPhone().powerOn());
        Camera c = new Phone();
        System.out.println("Via Camera ref: " + c.powerOn());
    }
}

interface Camera {
    default String powerOn() { return "Camera ready"; }
}

interface MusicPlayer {
    default String powerOn() { return "Music ready"; }
}

class Phone implements Camera, MusicPlayer {
    // Two defaults clash, so Phone must override
    public String powerOn() {
        return Camera.super.powerOn() + " + " + MusicPlayer.super.powerOn();
    }
}

class OldPhone implements Camera { }`,
        output: `Camera ready + Music ready
Camera ready
Via Camera ref: Camera ready + Music ready`
      },
      explain: [
        "Same default in two interfaces: javac forces Phone to override.",
        "Camera.super.powerOn() calls that interface's default body directly.",
        "OldPhone writes nothing and simply inherits Camera's default."
      ],
      takeaway: "Default clash? Override it and pick with X.super."
    },
    {
      icon: "🎟️",
      title: "Stacking food coupons",
      scenario: "Swiggy applies a flat Rs.100 welcome coupon, then a 20% festive discount on your Rs.450 biryani order.",
      visual: {
        type: "flow",
        steps: [
          { i: "🧾", t: "Rs.450", s: "bill" },
          { i: "🎟️", t: "flat(100)", s: "static method" },
          { i: "💸", t: "Rs.350", s: "after flat" },
          { i: "🎉", t: "percent(20)", s: "via then()" },
          { i: "✅", t: "Rs.280", s: "you pay" }
        ]
      },
      code: {
        file: "CouponDemo",
        src: `public class CouponDemo {
    public static void main(String[] args) {
        double bill = 450;
        Coupon welcome = Coupon.flat(100);
        Coupon festive = Coupon.percent(20);
        Coupon combo = welcome.then(festive);
        System.out.println("Flat 100 : Rs." + welcome.apply(bill));
        System.out.println("20% off  : Rs." + festive.apply(bill));
        System.out.println("Both     : Rs." + combo.apply(bill));
        System.out.println("Tiny bill: Rs." + welcome.apply(60));
    }
}

interface Coupon {
    double apply(double bill);

    static Coupon flat(int off) { return bill -> clamp(bill - off); }
    static Coupon percent(int pct) { return bill -> clamp(bill - bill * pct / 100); }

    default Coupon then(Coupon next) { return bill -> next.apply(apply(bill)); }

    // private helper, hidden from every class outside
    private static double clamp(double amount) { return Math.max(0, amount); }
}`,
        output: `Flat 100 : Rs.350.0
20% off  : Rs.360.0
Both     : Rs.280.0
Tiny bill: Rs.0.0`
      },
      explain: [
        "One abstract method makes Coupon functional, so lambdas implement it.",
        "static factories live on the interface: Coupon.flat(100).",
        "private static clamp() is shared by both factories, invisible outside."
      ],
      takeaway: "Interfaces can carry helpers, factories and lambdas."
    }
  ],
  interview: [
    {
      q: "What is the difference between an abstract class and an interface?",
      a: "A class can implement many interfaces but extend only one class. Interfaces have no constructors or instance fields; abstract classes can have both, plus any access level.",
      tip: "Mention Java 8 default methods: interfaces are no longer purely abstract.",
      level: "easy"
    },
    {
      q: "What access does a member get with no modifier?",
      a: "Default (package-private) access: visible to every class in the same package, invisible outside it, even to subclasses in other packages.",
      tip: "Trap: default is neither public nor protected.",
      level: "easy"
    },
    {
      q: "Two interfaces have the same default method. What happens?",
      a: "The implementing class does not compile until it overrides the method. Inside the override it can reuse one with A.super.method() or B.super.method().",
      tip: "Write the X.super.method() syntax on the board; it impresses.",
      level: "medium"
    },
    {
      q: "Can an interface have fields or constructors?",
      a: "No constructors. Fields are allowed but are implicitly public static final constants, so they must be initialised and can never change.",
      tip: "Say the words 'implicitly public static final'.",
      level: "medium"
    },
    {
      q: "Why were default methods added in Java 8?",
      a: "To evolve interfaces without breaking old code. List gained sort() and Iterable gained forEach(), yet every existing implementation still compiled unchanged.",
      tip: "Backward compatibility is the keyword they wait for.",
      level: "hard"
    },
    {
      q: "Does import load classes or slow a program down?",
      a: "No. import is compile-time only: javac swaps short names for fully qualified ones and the class file keeps no import. Classes load lazily on first use.",
      tip: "Wildcard vs single-type import: zero runtime difference.",
      level: "hard"
    }
  ],
  pitfalls: [
    {
      title: "Weaker access when implementing",
      bad: `class Rect implements Resizable {
    void resizeWidth(int w) { }
}`,
      good: `class Rect implements Resizable {
    public void resizeWidth(int w) { }
}`,
      why: "Interface methods are public; dropping public weakens access, so javac refuses to compile."
    },
    {
      title: "Changing an interface field",
      bad: `interface Limits { int MAX = 5; }
Limits.MAX = 10; // compile error`,
      good: `class Limits {
    static int max = 5;
}
Limits.max = 10;`,
      why: "Interface fields are public static final constants; assigning one is a compile error."
    },
    {
      title: "Clashing wildcard imports",
      bad: `import java.util.*;
import java.sql.*;
Date d; // ambiguous`,
      good: `import java.util.*;
import java.sql.*;
import java.util.Date;
Date d;`,
      why: "Both packages have a Date class; a single-type import breaks the tie."
    }
  ],
  quizMore: [
    {
      q: "Fields declared in an interface are implicitly...",
      options: ["private", "public static final", "protected", "package-private"],
      answer: 1,
      why: "Every interface field is a constant: public, static and final."
    },
    {
      q: "Who can use a protected member from another package?",
      options: ["Any class", "Only the same class", "Subclasses", "Nobody"],
      answer: 2,
      why: "protected = same package plus subclasses, even in other packages."
    },
    {
      q: "Inside Phone, how do you call Camera's default powerOn()?",
      options: ["super.powerOn()", "Camera.powerOn()", "this.powerOn()", "Camera.super.powerOn()"],
      answer: 3,
      why: "InterfaceName.super.method() picks one specific default body."
    }
  ],
  deep: [
    {
      title: "Member access table",
      points: [
        "Ticks read: same class, same package, subclass elsewhere, any other package.",
        "No keyword means default (package-private) access.",
        "protected = package access plus subclasses in other packages."
      ],
      visual: {
        type: "chips",
        cols: 2,
        items: [["🔒 private", "✅ ❌ ❌ ❌"], ["📦 default", "✅ ✅ ❌ ❌"], ["🛡️ protected", "✅ ✅ ✅ ❌"], ["🌍 public", "✅ ✅ ✅ ✅"]]
      }
    },
    {
      title: "Four ways to import",
      points: [
        "java.lang is imported automatically: String, Math, System.",
        "* imports one package's classes, never its sub-packages.",
        "Same class name in two packages? Write one with its full name."
      ],
      visual: {
        type: "chips",
        cols: 2,
        items: [["import p.Cls;", "one class"], ["import p.*;", "whole package"], ["import static", "Math.max -> max"], ["java.util.List", "full name, no import"]]
      }
    },
    {
      title: "Interface vs abstract class",
      points: [
        "Interface = a can-do role. Abstract class = an is-a family base.",
        "Since Java 8 and 9, interfaces add default, static, private methods.",
        "Still no instance fields or constructors inside an interface."
      ],
      visual: {
        type: "compare",
        left: { i: "🔌", t: "interface", items: ["implement many", "constants only", "public by default"] },
        right: { i: "🏛️", t: "abstract class", items: ["extend only one", "fields + constructors", "any access level"] }
      }
    }
  ],
  underTheHood: [
    {
      title: "invokeinterface vs invokevirtual",
      points: [
        "r.resizeWidth() on a Resizable reference compiles to invokeinterface.",
        "story.show() on a class reference compiles to invokevirtual (vtable slot).",
        "Interface calls search an itable; HotSpot then caches the target."
      ],
      visual: {
        type: "compare",
        left: { i: "🧭", t: "invokevirtual", items: ["class-typed ref", "fixed vtable slot", "one quick lookup"] },
        right: { i: "🔎", t: "invokeinterface", items: ["interface-typed ref", "itable search", "cached after first call"] }
      }
    },
    {
      title: "Packages live in the constant pool",
      points: [
        "Bytecode stores full names with slashes: java/util/ArrayList.",
        "import adds no bytecode; javac only expands short names.",
        "Folders must match: mypack/Balance.class on the classpath."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "✍️", t: "List", s: "you write" },
          { i: "🔍", t: "javac resolves", s: "using import" },
          { i: "🏷️", t: "java/util/List", s: "constant pool" },
          { i: "📂", t: "java/util/", s: "folder in JDK" }
        ]
      }
    },
    {
      title: "How a default method is found",
      points: [
        "Default bodies compile into the interface's own .class file.",
        "A class method always wins, then the most specific interface.",
        "Still a tie? javac demands an override, else compile error."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "🏠", t: "Class method?", s: "wins first" },
          { i: "🎯", t: "Sub-interface?", s: "more specific" },
          { i: "⚔️", t: "Tie?", s: "must override" }
        ]
      }
    }
  ]
};
