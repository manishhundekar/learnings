// Topic 6 extras: Inheritance and Polymorphism
export default {
  id: 6,
  analogy: {
    icon: "🍲",
    title: "A family passing recipes down generations",
    mantra: "Kids inherit recipes, cook them their way; the real cook decides the taste.",
    pairs: [
      ["extends", "A child born into the family, getting every recipe"],
      ["super()", "Grandma's base gravy made first, before you add your twist"],
      ["Method overriding", "Your own version of the family dal, still called dal"],
      ["Dynamic dispatch", "Whoever is actually cooking tonight decides how the dal tastes"],
      ["Abstract class", "A recipe outline that says 'add your spice' but never names it"],
      ["final", "Grandma's secret recipe that nobody is allowed to change"],
    ],
  },

  examples: [
    {
      icon: "🎨",
      title: "Shapes that draw themselves",
      scenario: "A drawing app toolbar: tap any shape and the app simply calls draw() and erase().",
      visual: {
        type: "tree",
        root: {
          i: "🔷", t: "Shape", s: "draw() erase()",
          c: [
            { i: "⚪", t: "Circle", s: "own draw/erase" },
            { i: "🔺", t: "Triangle", s: "own draw/erase" },
            { i: "🟥", t: "Square", s: "own draw/erase" }
          ]
        }
      },
      code: {
        file: "ShapeDemo",
        src: `public class ShapeDemo {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(), new Triangle(), new Square() };
        for (Shape s : shapes) {
            s.draw();  // decided at runtime
            s.erase();
        }
    }
}

class Shape {
    void draw() { System.out.println("Drawing a shape"); }
    void erase() { System.out.println("Erasing a shape"); }
}

class Circle extends Shape {
    @Override void draw() { System.out.println("Drawing Circle ( )"); }
    @Override void erase() { System.out.println("Erasing Circle"); }
}

class Triangle extends Shape {
    @Override void draw() { System.out.println("Drawing Triangle /\\\\"); }
    @Override void erase() { System.out.println("Erasing Triangle"); }
}

class Square extends Shape {
    @Override void draw() { System.out.println("Drawing Square [ ]"); }
    @Override void erase() { System.out.println("Erasing Square"); }
}`,
        output: `Drawing Circle ( )
Erasing Circle
Drawing Triangle /\\
Erasing Triangle
Drawing Square [ ]
Erasing Square`
      },
      explain: [
        "The array type is Shape, but each slot holds a child object.",
        "s.draw() compiles once; the JVM picks the child's version.",
        "@Override makes javac check the signature really matches."
      ],
      takeaway: "One call, many shapes. That is runtime polymorphism."
    },
    {
      icon: "📱",
      title: "Who gets built first?",
      scenario: "A phone factory builds SmartPhones on a Device, Mobile, SmartPhone line. Watch the build order twice.",
      visual: {
        type: "seq",
        actors: ["main", "SmartPhone", "Mobile", "Device", "Object"],
        msgs: [
          ["main", "SmartPhone", "new SmartPhone()"],
          ["SmartPhone", "Mobile", "super()"],
          ["Mobile", "Device", "super()"],
          ["Device", "Object", "super()"],
          ["Device", "Mobile", "Device body done"],
          ["Mobile", "SmartPhone", "Mobile body done"]
        ]
      },
      code: {
        file: "BuildOrder",
        src: `public class BuildOrder {
    public static void main(String[] args) {
        new SmartPhone();
        System.out.println("--");
        new SmartPhone();
    }
}

class Device {
    static { System.out.println("Device class loaded"); }
    Device() { System.out.println("Device()"); }
}

class Mobile extends Device {
    static { System.out.println("Mobile class loaded"); }
    Mobile() { System.out.println("Mobile()"); }
}

class SmartPhone extends Mobile {
    static { System.out.println("SmartPhone class loaded"); }
    SmartPhone() {
        super(); // javac adds this even if you skip it
        System.out.println("SmartPhone()");
    }
}`,
        output: `Device class loaded
Mobile class loaded
SmartPhone class loaded
Device()
Mobile()
SmartPhone()
--
Device()
Mobile()
SmartPhone()`
      },
      explain: [
        "Static blocks run once, parent class first, on first use.",
        "Each constructor first calls super(), so bodies finish top-down.",
        "The second object skips class loading; only constructors run."
      ],
      takeaway: "Parents are built first, every single time."
    },
    {
      icon: "🎫",
      title: "Object methods on tickets",
      scenario: "Two IRCTC tickets with the same PNR must count as the same booking, even as separate objects.",
      visual: {
        type: "memory",
        stack: [
          { name: "a", type: "Ticket", ref: "h1" },
          { name: "b", type: "Ticket", ref: "h2" }
        ],
        heap: [
          { id: "h1", type: "Ticket", fields: [["pnr", "\"4521367890\""], ["name", "\"Kabir\""]] },
          { id: "h2", type: "Ticket", fields: [["pnr", "\"4521367890\""], ["name", "\"Kabir\""]] }
        ]
      },
      code: {
        file: "Ticket",
        src: `import java.util.Objects;

public class Ticket {
    private final String pnr, name;

    Ticket(String pnr, String name) {
        this.pnr = pnr;
        this.name = name;
    }

    @Override public String toString() { return "Ticket[" + pnr + ", " + name + "]"; }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Ticket t)) return false;
        return pnr.equals(t.pnr);
    }

    @Override public int hashCode() { return Objects.hash(pnr); }

    public static void main(String[] args) {
        Ticket a = new Ticket("4521367890", "Kabir");
        Ticket b = new Ticket("4521367890", "Kabir");
        System.out.println(a);
        System.out.println((a == b) + " " + a.equals(b) + " " + (a.hashCode() == b.hashCode()));
        Object o = a;
        System.out.println(o.getClass().getSimpleName() + " " + o.toString().length());
    }
}`,
        output: `Ticket[4521367890, Kabir]
false true true
Ticket 25`
      },
      explain: [
        "== compares the two addresses: different objects, so false.",
        "Overridden equals compares PNRs; hashCode agrees, as the contract demands.",
        "getClass() reports the real runtime class even through an Object reference."
      ],
      takeaway: "Override equals and hashCode together, always."
    },
    {
      icon: "💳",
      title: "Dispatch, abstract, final, var",
      scenario: "Checkout lets you pay Rs.500 by UPI (no fee) or Card (1 percent fee). Same receipt code for both.",
      visual: {
        type: "flow",
        steps: [
          { i: "🧾", t: "p.receipt(500)", s: "final in PayMode" },
          { i: "🎯", t: "fee(500)", s: "virtual call" },
          { i: "💳", t: "CardPay.fee", s: "returns 5" },
          { i: "✅", t: "Rs.505", s: "printed" }
        ]
      },
      code: {
        file: "Payments",
        src: `public class Payments {
    public static void main(String[] args) {
        PayMode p = new UpiPay(); // parent reference, child object
        System.out.println(p.receipt(500));
        p = new CardPay();         // same reference, new form
        System.out.println(p.receipt(500));
        var c = new CardPay();     // var infers CardPay, not PayMode
        System.out.println(c.cashback() + " " + (p instanceof CardPay));
    }
}

abstract class PayMode {
    abstract int fee(int amount);

    final String receipt(int amount) { // children cannot override this
        return getClass().getSimpleName() + ": Rs." + (amount + fee(amount));
    }
}

class UpiPay extends PayMode {
    int fee(int amount) { return 0; }
}

class CardPay extends PayMode {
    int fee(int amount) { return amount / 100; }

    String cashback() { return "Cashback Rs.10"; }
}`,
        output: `UpiPay: Rs.500
CardPay: Rs.505
Cashback Rs.10 true`
      },
      explain: [
        "new PayMode() is illegal; abstract classes only build through children.",
        "receipt is final, yet its fee() call still dispatches dynamically.",
        "c is typed CardPay, so cashback() compiles; p.cashback() would not."
      ],
      takeaway: "Parent type for flexibility, child type for extras."
    }
  ],

  interview: [
    {
      q: "What is the difference between overloading and overriding?",
      a: "Overloading: same name, different parameters, in one class, chosen at compile time. Overriding: same signature in a subclass, replacing the parent version, chosen at runtime.",
      tip: "Say compile time vs runtime polymorphism.",
      level: "easy"
    },
    {
      q: "Does Java support multiple inheritance?",
      a: "Not for classes: a class extends only one parent, avoiding the diamond problem of two conflicting method bodies. A class can implement many interfaces.",
      tip: "Name the diamond problem and the interface escape hatch.",
      level: "easy"
    },
    {
      q: "Can we override static or private methods?",
      a: "No. Private methods are not inherited, so a child method with that name is brand new. Static methods are hidden, not overridden: the reference type decides which runs.",
      tip: "Use the word hiding for static methods.",
      level: "medium"
    },
    {
      q: "Why must hashCode be overridden when equals is?",
      a: "HashMap and HashSet find buckets by hashCode first. Equal objects with different hash codes land in different buckets, so lookups fail and duplicates sneak into sets.",
      tip: "Contract: equal objects must give equal hash codes.",
      level: "medium"
    },
    {
      q: "What is the danger of calling an overridable method from a constructor?",
      a: "The parent constructor runs before child fields are initialised. If it calls an overridden method, the child version runs and sees null or 0 in its own fields.",
      tip: "Senior level trap. Mention constructor order to explain it.",
      level: "hard"
    },
    {
      q: "Parent p = new Child(); p.x reads whose field if both declare x?",
      a: "The Parent's x. Fields are not polymorphic; they are resolved by the reference type at compile time. Only instance methods are dispatched by the runtime object type.",
      tip: "Fields hide, methods override. They love this trick question.",
      level: "hard"
    }
  ],

  pitfalls: [
    {
      title: "Overloading equals by mistake",
      bad: `public boolean equals(Ticket t) {
    return pnr.equals(t.pnr);
}`,
      good: `@Override public boolean equals(Object o) {
    return o instanceof Ticket t && pnr.equals(t.pnr);
}`,
      why: "Ticket parameter creates an overload; collections still call Object's equals and miss it."
    },
    {
      title: "var locks the type",
      bad: `var p = new UpiPay();
p = new CardPay(); // error`,
      good: `PayMode p = new UpiPay();
p = new CardPay();`,
      why: "var infers the exact child type, so a sibling class cannot be assigned later."
    },
    {
      title: "Missing super() argument",
      bad: `class Car extends Vehicle {
    Car() { } // Vehicle(String) only
}`,
      good: `class Car extends Vehicle {
    Car() { super("Car"); }
}`,
      why: "javac inserts super() with no arguments; if the parent lacks one, compile error."
    }
  ],

  quizMore: [
    {
      q: "Parent p = new Child(); p.show(); Both define show(). Which runs?",
      options: ["Parent's show()", "Child's show()", "Compile error", "Both, parent first"],
      answer: 1,
      why: "Dynamic method dispatch uses the real object type at runtime: Child."
    },
    {
      q: "What is the first statement of every constructor, written or implicit?",
      options: ["return;", "this.x = x;", "super(...) or this(...)", "System.out.println()"],
      answer: 2,
      why: "If you write neither, javac inserts super() automatically."
    },
    {
      q: "Which method does NOT come from the Object class?",
      options: ["toString()", "hashCode()", "getClass()", "compareTo()"],
      answer: 3,
      why: "compareTo() comes from the Comparable interface, not from Object."
    }
  ],

  deep: [
    {
      title: "Overriding rules",
      points: [
        "Same name and parameters; return type same or a subtype.",
        "Access can widen (protected to public), never narrow.",
        "Cannot throw new broader checked exceptions than the parent."
      ],
      visual: {
        type: "chips",
        cols: 2,
        items: [
          ["Same signature", "name + parameters"],
          ["Covariant return", "Shape -> Circle ok"],
          ["Access", "can only widen"],
          ["static method", "hidden, not overridden"],
          ["private method", "not inherited"],
          ["final method", "cannot override"]
        ]
      }
    },
    {
      title: "var meets inheritance",
      points: [
        "var takes the exact type of the right side, never the parent.",
        "Great for extras like c.cashback(), bad for swapping types later.",
        "Declare the parent type when the variable must hold siblings."
      ],
      visual: {
        type: "compare",
        left: { i: "🪄", t: "var c = new CardPay()", items: ["type is CardPay", "cashback() ok", "UpiPay not allowed"] },
        right: { i: "🧩", t: "PayMode p = ...", items: ["type is PayMode", "any child fits", "cashback() hidden"] }
      }
    },
    {
      title: "equals and hashCode contract",
      points: [
        "equals must be reflexive, symmetric, transitive and consistent.",
        "Equal objects must return equal hash codes.",
        "Use the same fields in both methods."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "#️⃣", t: "hashCode()", s: "pick a bucket" },
          { i: "🪣", t: "bucket", s: "few candidates" },
          { i: "🟰", t: "equals()", s: "exact match?" },
          { i: "✅", t: "found", s: "fast lookup" }
        ]
      }
    }
  ],

  underTheHood: [
    {
      title: "vtable: dispatch by table",
      points: [
        "Each class has a method table; overridden slots point to child code.",
        "invokevirtual reads the object's class pointer, then that table slot.",
        "One indexed lookup, so polymorphism is cheap; JIT often inlines it."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "📞", t: "s.draw()", s: "invokevirtual" },
          { i: "🧭", t: "class pointer", s: "from header" },
          { i: "📋", t: "Circle vtable", s: "method table" },
          { i: "🎯", t: "draw slot", s: "Circle.draw()" }
        ]
      }
    },
    {
      title: "super.x() skips the lookup",
      points: [
        "super.honk() compiles to invokespecial: no runtime table lookup.",
        "Constructor calls like super(...) also compile to invokespecial <init>.",
        "Normal instance calls use invokevirtual and respect overriding."
      ],
      visual: {
        type: "compare",
        left: { i: "🎯", t: "invokevirtual", items: ["v.honk()", "runtime type decides", "overrides respected"] },
        right: { i: "📌", t: "invokespecial", items: ["super.honk()", "exact parent method", "also <init>"] }
      }
    },
    {
      title: "Constructor chain in bytecode",
      points: [
        "Every <init> starts with aload_0 then invokespecial of the parent <init>.",
        "The chain climbs to Object.<init>, the root of every class.",
        "Child field initialisers run only after the parent returns."
      ],
      visual: {
        type: "stack",
        label: "new SmartPhone() frames",
        frames: ["Object.<init>", "Device.<init>", "Mobile.<init>", "SmartPhone.<init>", "main"]
      }
    }
  ]
};
