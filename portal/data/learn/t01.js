// In-depth lessons for topic 1, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "two-paradigms",
    title: "Two ways to think: steps vs objects",
    icon: "🧭",
    hook: "You can run the Campus Café from a single to-do list on the wall, or you can give each counter its own staff who look after their own stock. Same café, two very different ways to organise it.",
    remember: "Procedural is one long recipe card; OOP is a kitchen team, each cook owning their station.",
    explain: [
      "Process-oriented (procedural) code is a recipe: do step 1, then step 2, then step 3. Data sits in one place and separate functions reach in and change it. For a tiny program that is perfectly fine.",
      "Object-oriented code is a team: each object holds its own data and the actions that are allowed on it. You do not change the stock directly, you ask the counter to serve and the counter updates its own stock.",
      "Why does Java push you towards objects? As programs grow to thousands of lines, a shared list of data that every function can touch becomes a nightmare to debug. With objects, when the north counter's stock is wrong, you only look inside the Counter class."
    ],
    visual: {
      type: "compare",
      left: { i: "📝", t: "Process-oriented", items: ["Program = list of steps", "Data and functions live apart", "Any function can change any data", "Great for small scripts"] },
      right: { i: "🧑‍🤝‍🧑", t: "Object-oriented", items: ["Program = cooperating objects", "Each object owns its data and actions", "Others must ask, not grab", "Scales to big, changing systems"] }
    },
    code: {
      file: "CafeRun",
      src: `public class CafeRun {
    static int chaiStock = 5;

    static void brew(int cups) {
        chaiStock = chaiStock - cups;
        System.out.println("[steps] brewed " + cups + ", stock left " + chaiStock);
    }

    static class Counter {
        private int stock;

        Counter(int stock) {
            this.stock = stock;
        }

        void serve(String student, int cups) {
            stock = stock - cups;
            System.out.println("[objects] " + student + " got " + cups + ", stock left " + stock);
        }
    }

    public static void main(String[] args) {
        brew(2);
        brew(1);

        Counter north = new Counter(5);
        Counter south = new Counter(8);
        north.serve("Asha", 2);
        south.serve("Ravi", 3);
        north.serve("Imran", 1);
    }
}`,
      output: `[steps] brewed 2, stock left 3
[steps] brewed 1, stock left 2
[objects] Asha got 2, stock left 3
[objects] Ravi got 3, stock left 5
[objects] Imran got 1, stock left 2`
    },
    behind: [
      ["javac", "One source file gives two class files: CafeRun.class and CafeRun$Counter.class. brew(2) compiles to invokestatic (no object needed), north.serve(...) compiles to invokevirtual (an object must exist)."],
      ["Memory", "chaiStock is a single static field stored once with the CafeRun class. north and south are two references in main's stack frame, each pointing to its own Counter object on the heap with its own stock field."],
      ["JVM", "new Counter(5) runs three instructions: new (grab heap space, fields zeroed), dup, then invokespecial Counter.<init> which sets stock to 5."],
      ["Bytes", "Each Counter object is tiny: about 12 bytes of header (which class am I, lock and GC bits) plus 4 bytes for the int stock, rounded to 16 bytes."]
    ],
    rules: [
      "Procedural thinking asks 'what steps happen?'; object thinking asks 'which things exist and what can each do?'.",
      "In Java every line of code lives inside a class, even when you write procedural style.",
      "Two objects of the same class share the code but never the instance data."
    ],
    mistake: {
      bad: `static int northStock = 5;
static int southStock = 8;
static void serveNorth(int c) { northStock -= c; }
static void serveSouth(int c) { southStock -= c; }`,
      good: `Counter north = new Counter(5);
Counter south = new Counter(8);
north.serve("Asha", 2);`,
      why: "Copy-pasting variables and functions for every counter does not scale. A class is the template, and each new counter is just one more object."
    },
    tip: "If asked 'procedural vs OOP', do not just say OOP is better. Say procedural organises code around actions, OOP organises it around things that own data and actions, and OOP wins as code grows because a change stays inside one class.",
    check: {
      q: "In the object-oriented version, where does each counter's stock live?",
      options: ["In one global variable shared by all counters", "Inside each Counter object, next to the methods that change it", "Only inside the main method", "In the .java file, not in memory"],
      answer: 1,
      why: "Each new Counter(...) creates a separate object on the heap with its own stock field. serve() changes only the stock of the object it is called on."
    }
  },
  {
    id: "abstraction",
    title: "Abstraction: use it without knowing its insides",
    icon: "☕",
    hook: "You press 'Cappuccino' on the café machine every day, but you have never once thought about the pump pressure or the boiler temperature. That is abstraction.",
    remember: "Abstraction is a car's steering wheel: you turn it without knowing the gearbox inside.",
    explain: [
      "Abstraction means showing only what something does and hiding how it does it. The coffee machine shows buttons; the grinder, boiler and pump stay inside the box.",
      "We handle complexity in layers. The café is made of counters, a counter has a coffee machine, the machine has a grinder and a boiler. At each level you think only about that level. This is hierarchical abstraction.",
      "In Java, an interface or a public method is the button panel. Callers depend only on that panel, so the insides can be changed, repaired or upgraded without breaking anyone who uses it."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🏪", t: "Campus Café", s: "you think: order and pay",
        c: [
          { i: "🧾", t: "Billing counter", s: "takes orders", c: [{ i: "📱", t: "UPI scanner", s: "just shows a QR" }] },
          { i: "☕", t: "Coffee machine", s: "brew(drink)", c: [
            { i: "⚙️", t: "Grinder", s: "hidden" },
            { i: "🔥", t: "Boiler", s: "hidden" },
            { i: "💧", t: "Pump", s: "hidden" }
          ] }
        ]
      }
    },
    code: {
      file: "CoffeeButton",
      src: `public class CoffeeButton {
    interface CoffeeMachine {
        String brew(String drink);
    }

    static class CafeMachine implements CoffeeMachine {
        public String brew(String drink) {
            grind();
            heatWater(92);
            return drink + " ready";
        }

        private void grind() {
            System.out.println("  grinding beans");
        }

        private void heatWater(int celsius) {
            System.out.println("  heating water to " + celsius + " C");
        }
    }

    public static void main(String[] args) {
        CoffeeMachine machine = new CafeMachine();
        System.out.println("Press: Cappuccino");
        System.out.println(machine.brew("Cappuccino"));
        System.out.println("Press: Filter coffee");
        System.out.println(machine.brew("Filter coffee"));
    }
}`,
      output: `Press: Cappuccino
  grinding beans
  heating water to 92 C
Cappuccino ready
Press: Filter coffee
  grinding beans
  heating water to 92 C
Filter coffee ready`
    },
    behind: [
      ["javac", "main only knows the type CoffeeMachine, so machine.brew(...) compiles to invokeinterface CoffeeMachine.brew. javac never checks which class will actually do the work, and grind() is not even visible from main."],
      ["ClassLoader", "CoffeeButton$CoffeeMachine.class is loaded as an interface (ACC_INTERFACE flag). CoffeeButton$CafeMachine.class records that it implements it, so the JVM can check the promise at link time."],
      ["JVM", "At run time the JVM looks at the real object (CafeMachine) and finds its brew through an interface table. Inside brew, grind() and heatWater() are private, so they can never be overridden and the JVM binds those calls directly with no table lookup."],
      ["Memory", "machine is one 4-byte compressed reference in main's frame. The CafeMachine object has no fields at all, only its header: the hidden parts are code, not data."]
    ],
    rules: [
      "Abstraction = expose what, hide how.",
      "Depend on the interface type (CoffeeMachine), not the concrete class (CafeMachine), wherever you can.",
      "Good abstractions have few, clearly named operations."
    ],
    mistake: {
      bad: `CafeMachine m = new CafeMachine();
m.grind();
m.heatWater(92);
System.out.println("Cappuccino ready");`,
      good: `CoffeeMachine m = new CafeMachine();
System.out.println(m.brew("Cappuccino"));`,
      why: "When callers run the internal steps themselves, every caller must change when the machine changes. One brew() call keeps the steps in one place."
    },
    tip: "Expect 'abstraction vs encapsulation'. Say abstraction is the design idea of showing only what matters (interfaces, abstract classes), while encapsulation is the mechanism that hides data (private plus methods). One line: abstraction hides complexity, encapsulation hides data.",
    check: {
      q: "Which statement best describes abstraction?",
      options: ["Making every field private", "Showing what an object can do while hiding how it does it", "A class getting fields from its parent", "Writing two methods with the same name"],
      answer: 1,
      why: "Abstraction is about the outside view: callers see brew(), not the grinder and boiler. Private fields are encapsulation, parent fields are inheritance, same names are overloading."
    }
  },
  {
    id: "encapsulation",
    title: "Encapsulation: methods are the only door",
    icon: "🔐",
    hook: "Nobody at the Campus Café can reach into the till and take out notes. You hand money to the cashier, and the cashier decides what goes in and out.",
    remember: "Encapsulation is a bank locker: only the locker key, the method, opens it.",
    explain: [
      "Encapsulation means bundling data with the methods that work on it, and locking the data so the outside world can only use those methods.",
      "In Java you lock a field with private. Other classes cannot read or write it. They must call public methods like topUp() or pay(), and those methods can check the request first.",
      "The real payoff is safety. If balance could be set directly, someone could write balance = -500 and break the wallet. With encapsulation, the Wallet class alone guarantees the balance never goes negative."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "args", type: "String[]", ref: "#0" },
        { name: "w", type: "Wallet", ref: "#1" }
      ],
      heap: [
        { id: "#0", type: "String[0]", fields: [["length", "0"]] },
        { id: "#1", type: "Wallet", fields: [["private owner", "->#2"], ["private balancePaise", "18500"]] },
        { id: "#2", type: "String", fields: [["value", "Meera"]] }
      ]
    },
    code: {
      file: "UpiWallet",
      src: `public class UpiWallet {
    public static void main(String[] args) {
        Wallet w = new Wallet("Meera");
        w.topUp(200);
        w.topUp(-50);
        System.out.println("Paid for samosa: " + w.pay(15));
        System.out.println("Paid for headphones: " + w.pay(999));
        System.out.println("Balance: Rs " + w.balance());
    }
}

class Wallet {
    private final String owner;
    private long balancePaise;

    Wallet(String owner) {
        this.owner = owner;
    }

    void topUp(int rupees) {
        if (rupees <= 0) {
            System.out.println("Rejected top-up of " + rupees);
            return;
        }
        balancePaise += rupees * 100L;
        System.out.println(owner + " added Rs " + rupees);
    }

    boolean pay(int rupees) {
        long cost = rupees * 100L;
        if (cost > balancePaise) {
            return false;
        }
        balancePaise -= cost;
        return true;
    }

    long balance() {
        return balancePaise / 100;
    }
}`,
      output: `Meera added Rs 200
Rejected top-up of -50
Paid for samosa: true
Paid for headphones: false
Balance: Rs 185`
    },
    behind: [
      ["javac", "private sets the ACC_PRIVATE flag (0x0002) on the field in Wallet.class. If UpiWallet wrote w.balancePaise = 0, javac would stop with 'balancePaise has private access in Wallet'."],
      ["JVM", "Access is checked again when the JVM links a getfield or putfield instruction. Even hand-edited bytecode that tries to touch the private field fails with IllegalAccessError."],
      ["Memory", "The Wallet object on the heap holds a 12-byte header, a 4-byte reference to the String \"Meera\" and an 8-byte long: 24 bytes. Money is kept as paise in a long, so there are no decimal rounding errors."],
      ["Runtime", "Tiny methods like balance() are inlined by the JIT compiler, so calling a method instead of reading the field directly costs nothing once the code is hot."]
    ],
    rules: [
      "Make fields private by default; open them up only through methods.",
      "Every method that changes state should protect the object's rules (no negative balance, no empty name).",
      "final on a field means it is set once, in the constructor, and never changed."
    ],
    mistake: {
      bad: `class Wallet {
    public long balancePaise;
}
w.balancePaise = -50000;`,
      good: `class Wallet {
    private long balancePaise;
    boolean pay(int rupees) { /* checks first */ return false; }
}`,
      why: "A public field lets any line in the program put the object into an impossible state. A private field plus a checking method keeps the rule in one place."
    },
    tip: "Do not define encapsulation as 'private fields with getters and setters'. A setter that accepts anything protects nothing. Say: the object guards its own rules, and the only way in is through methods that check.",
    check: {
      q: "balancePaise is private in Wallet. What happens if UpiWallet writes w.balancePaise = 0; ?",
      options: ["It works but prints a warning", "Compile error: balancePaise has private access in Wallet", "It compiles, then throws an exception", "It silently changes a copy"],
      answer: 1,
      why: "private is enforced by javac first. The class will not even compile, so the bad write can never run."
    }
  },
  {
    id: "inheritance",
    title: "Inheritance: the is-a family tree",
    icon: "🌳",
    hook: "Masala chai is a drink, and every drink is a menu item. You never re-explain what a menu item is each time you add a new drink.",
    remember: "Inheritance is a train family: every AC coach is a coach, it just adds air conditioning.",
    explain: [
      "Inheritance lets a new class reuse an existing class and add to it. Drink extends MenuItem means every Drink automatically has name, price and describe(), and then adds its own ml and pour().",
      "The test is the word 'is-a'. Chai is a Drink, a Drink is a MenuItem, so the tree makes sense. A Samosa is not a Drink, so it hangs on a different branch.",
      "Why bother? Common code is written once, at the top. Fix a bug in describe() and every chai, coffee and lassi gets the fix. Each child only writes what is truly new about it."
    ],
    visual: {
      type: "tree",
      root: {
        i: "📋", t: "MenuItem", s: "name, price, describe()",
        c: [
          { i: "🥤", t: "Drink", s: "+ ml, pour()", c: [
            { i: "🍵", t: "Chai", s: "+ addGinger()" },
            { i: "☕", t: "Coffee", s: "+ addShot()" }
          ] },
          { i: "🥟", t: "Snack", s: "+ spicy", c: [{ i: "🔺", t: "Samosa", s: "+ chutney" }] }
        ]
      }
    },
    code: {
      file: "MenuFamily",
      src: `public class MenuFamily {
    public static void main(String[] args) {
        Chai chai = new Chai();
        chai.describe();
        chai.pour();
        chai.addGinger();
        System.out.println("Chai is a Drink? " + (chai instanceof Drink));
        System.out.println("Chai is a MenuItem? " + (chai instanceof MenuItem));
        System.out.println("Parent of Chai: " + Chai.class.getSuperclass().getSimpleName());
        System.out.println("Parent of MenuItem: " + MenuItem.class.getSuperclass().getSimpleName());
    }
}

class MenuItem {
    String name;
    int price;

    void describe() {
        System.out.println(name + " costs Rs " + price);
    }
}

class Drink extends MenuItem {
    int ml;

    void pour() {
        System.out.println("Pouring " + ml + " ml of " + name);
    }
}

class Chai extends Drink {
    Chai() {
        name = "Masala chai";
        price = 20;
        ml = 150;
    }

    void addGinger() {
        System.out.println("Adding ginger to " + name);
    }
}`,
      output: `Masala chai costs Rs 20
Pouring 150 ml of Masala chai
Adding ginger to Masala chai
Chai is a Drink? true
Chai is a MenuItem? true
Parent of Chai: Drink
Parent of MenuItem: Object`
    },
    behind: [
      ["javac", "Each class gets its own .class file. Chai.class stores its parent's name, Drink, in the super_class entry of its constant pool. javac also inserts a hidden super() call as the first instruction of the Chai constructor."],
      ["ClassLoader", "Before Chai can be used, the JVM must load Drink, and before Drink, MenuItem, and before that java.lang.Object. Parents are always loaded and initialised first."],
      ["Memory", "new Chai() makes exactly one object on the heap. Its layout is parent fields first: name and price (from MenuItem), then ml (from Drink). There are no separate Drink or MenuItem objects."],
      ["JVM", "chai.describe() becomes invokevirtual Chai.describe. The JVM finds describe in Chai's method table, where the slot was copied from MenuItem, so the call is one table lookup, not a search up the tree."]
    ],
    rules: [
      "Use inheritance only for a true is-a relationship.",
      "A Java class can extend only one class; every class ultimately extends Object.",
      "The child gets the parent's fields and methods, but private members stay hidden even from the child."
    ],
    mistake: {
      bad: `class Counter extends Wallet { }`,
      good: `class Counter {
    private Wallet till = new Wallet("Cafe");
}`,
      why: "A counter is not a wallet, it has a wallet. Extending just to reuse code exposes all of Wallet's methods on Counter. Use a field (composition) for has-a."
    },
    tip: "Say 'is-a' for inheritance and 'has-a' for composition. Then add that Java allows only single inheritance of classes to avoid the diamond problem, but a class can implement many interfaces.",
    check: {
      q: "How many objects are created on the heap by new Chai()?",
      options: ["Three: Chai, Drink and MenuItem", "One Chai object that carries all the inherited fields", "Two: Chai and Object", "Zero, constructors do not allocate"],
      answer: 1,
      why: "The constructors of Drink and MenuItem run, but they all initialise the same single object. Inheritance shapes one object's layout, it does not create extra objects."
    }
  },
  {
    id: "polymorphism",
    title: "Polymorphism: one button, many behaviours",
    icon: "🎭",
    hook: "The café's 'Pay' button works whether you choose UPI, card or cash. Same button, three completely different things happen behind it.",
    remember: "Polymorphism is the play button: a song, video or reel each plays its own way.",
    explain: [
      "Polymorphism means 'many forms'. One interface, Payment, with one method, pay(), and many classes that each fill in pay() their own way.",
      "The caller writes p.pay(bill) once. It does not need an if-else for every payment type. The object itself decides what pay() means for it.",
      "The big win: add a new option tomorrow, say a metro card wallet, by writing one new class. The loop that takes payments does not change at all."
    ],
    visual: {
      type: "fan",
      from: { i: "🔘", t: "p.pay(35)" },
      to: [
        { i: "📱", t: "Upi", s: "scan QR, instant" },
        { i: "💳", t: "Card", s: "tap, bank approves" },
        { i: "💵", t: "Cash", s: "take note, give change" }
      ]
    },
    code: {
      file: "PayCounter",
      src: `public class PayCounter {
    interface Payment {
        String pay(int rupees);
    }

    static class Upi implements Payment {
        public String pay(int rupees) {
            return "UPI: QR scanned, Rs " + rupees + " sent instantly";
        }
    }

    static class Card implements Payment {
        public String pay(int rupees) {
            return "Card: tapped, Rs " + rupees + " approved by bank";
        }
    }

    static class Cash implements Payment {
        public String pay(int rupees) {
            return "Cash: got a Rs 50 note, returned Rs " + (50 - rupees);
        }
    }

    static int total(int a, int b) {
        return a + b;
    }

    static double total(double a, double b) {
        return a + b;
    }

    public static void main(String[] args) {
        Payment[] queue = { new Upi(), new Card(), new Cash() };
        for (Payment p : queue) {
            System.out.println(p.pay(35));
        }
        System.out.println("int total: " + total(20, 15));
        System.out.println("double total: " + total(20.5, 15.25));
    }
}`,
      output: `UPI: QR scanned, Rs 35 sent instantly
Card: tapped, Rs 35 approved by bank
Cash: got a Rs 50 note, returned Rs 15
int total: 35
double total: 35.75`
    },
    behind: [
      ["javac", "p.pay(35) is compiled exactly once, as invokeinterface Payment.pay:(I)Ljava/lang/String;. The two total calls are decided by javac from the argument types: one invokestatic total:(II)I and one total:(DD)D."],
      ["JVM", "Each time the loop runs, the JVM reads the object's header to find its real class (Upi, Card or Cash) and picks that class's pay from its interface table. This is dynamic method dispatch."],
      ["Memory", "queue is one array object on the heap with three reference slots, each pointing at an object of a different class. The array's element type is Payment, so all three fit."],
      ["Runtime", "The JIT watches each call site. If it only ever sees one class it inlines that pay directly. Here it sees three, so it keeps a fast table lookup."]
    ],
    rules: [
      "Runtime polymorphism = overriding: the object's real class picks the method.",
      "Compile-time polymorphism = overloading: javac picks the method from argument types.",
      "Program to the interface type (Payment p), so new classes plug in without changing callers."
    ],
    mistake: {
      bad: `if (type.equals("upi")) payUpi(35);
else if (type.equals("card")) payCard(35);
else if (type.equals("cash")) payCash(35);`,
      good: `Payment p = chooseMethod();
System.out.println(p.pay(35));`,
      why: "Every new payment type forces you to edit the if-else chain everywhere it appears. With polymorphism you only add a new class."
    },
    tip: "Name both kinds: compile-time (overloading, chosen by javac) and runtime (overriding, chosen by the JVM using the object's real class). Use the term 'dynamic method dispatch' for the runtime kind.",
    check: {
      q: "Payment p = new Card(); p.pay(10); Whose pay() runs?",
      options: ["Payment's, because p is declared as Payment", "Card's, because the object is really a Card", "The first class that implements Payment", "None, it is a compile error"],
      answer: 1,
      why: "The variable type decides what you are allowed to call. The object type decides which version actually runs. The object is a Card."
    }
  },
  {
    id: "how-java-runs",
    title: "How Java runs: javac, bytecode and the JVM",
    icon: "⚙️",
    hook: "A metro card works at every station gate in the city because every gate speaks the same card language. Bytecode is Java's metro card and every JVM is a gate.",
    remember: "javac writes one common script; every JVM is a local interpreter reading it on its machine.",
    explain: [
      "You write Hello.java. The compiler javac turns it into Hello.class, which holds bytecode: compact instructions for an imaginary machine, not for your real CPU.",
      "The JVM (Java Virtual Machine) is that imaginary machine, built for each real platform. Its class loader brings the .class in, the verifier checks it is safe, the interpreter runs it, and the JIT compiler turns hot code into fast native machine code.",
      "That is why the same .class runs on Windows, macOS and Linux: write once, run anywhere. The JDK is what developers install (JVM + libraries + tools like javac); the JRE was the older run-only bundle (JVM + libraries)."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📝", t: "Hello.java", s: "you write source" },
        { i: "⚙️", t: "javac", s: "checks and compiles" },
        { i: "📦", t: "Hello.class", s: "bytecode, any OS" },
        { i: "📥", t: "Class loader", s: "finds and loads" },
        { i: "🛡️", t: "Verifier", s: "checks safety" },
        { i: "🚀", t: "Interpreter + JIT", s: "runs, hot code to native" }
      ]
    },
    code: {
      file: "HowJavaRuns",
      src: `import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;

public class HowJavaRuns {
    public static void main(String[] args) throws IOException {
        try (InputStream raw = HowJavaRuns.class.getResourceAsStream("HowJavaRuns.class");
             DataInputStream in = new DataInputStream(raw)) {
            int magic = in.readInt();
            int minor = in.readUnsignedShort();
            int major = in.readUnsignedShort();
            System.out.println("magic number : " + Integer.toHexString(magic).toUpperCase());
            System.out.println("class version: " + major + "." + minor + " (Java " + (major - 44) + ")");
        }
        ClassLoader mine = HowJavaRuns.class.getClassLoader();
        System.out.println("my loader    : " + mine.getName());
        System.out.println("its parent   : " + mine.getParent().getName());
        System.out.println("String loader: " + String.class.getClassLoader());
    }
}`,
      output: `magic number : CAFEBABE
class version: 65.0 (Java 21)
my loader    : app
its parent   : platform
String loader: null`
    },
    behind: [
      ["javac", "Parses the source, checks types, then writes HowJavaRuns.class: the magic bytes CA FE BA BE, version 65.0, a constant pool (all names, strings and numbers), and each method's bytecode with its max stack size and number of local slots."],
      ["ClassLoader", "Three loaders work in a chain. The bootstrap loader (shown as null) loads core classes like String, the platform loader loads other JDK modules, and the app loader loads your classes from the classpath. Each asks its parent first."],
      ["JVM", "Before running, the verifier proves the bytecode is safe: no jumping outside the method, no using an int as a reference, no stack overflow inside a frame. Then the interpreter runs it one instruction at a time."],
      ["Runtime", "The JVM counts how often each method runs. Hot methods are compiled by the JIT (C1 quickly, then C2 with heavy optimisation) into real machine code for your CPU, which is why Java gets faster after warming up."]
    ],
    rules: [
      "javac compiles .java to .class (bytecode); java starts a JVM that runs the .class.",
      "Bytecode is platform-independent; the JVM itself is platform-specific.",
      "JDK = JVM + core libraries + developer tools. You need the JDK to compile."
    ],
    mistake: {
      bad: `java HowJavaRuns.class`,
      good: `javac HowJavaRuns.java
java HowJavaRuns`,
      why: "The java command takes a class name, not a file name. With .class on the end it looks for a class literally called 'class' inside a package named HowJavaRuns and fails."
    },
    tip: "Asked 'is Java compiled or interpreted?' say both: javac compiles source to bytecode ahead of time, then the JVM interprets that bytecode and JIT-compiles hot parts to native code at run time. Then mention that the JVM is platform-specific while bytecode is not.",
    check: {
      q: "What does the JIT compiler do?",
      options: ["Turns .java into .class", "Turns frequently run bytecode into native machine code while the program runs", "Checks bytecode for illegal jumps", "Removes unused objects from the heap"],
      answer: 1,
      why: "javac does .java to .class, the verifier checks safety, the garbage collector frees memory. The JIT speeds up hot code by compiling it to the real CPU's instructions."
    }
  },
  {
    id: "first-program",
    title: "Your first program, word by word",
    icon: "👋",
    hook: "Every cricketer's first match feels full of strange rules. Your first Java program is the same: nine words before 'Hello', and each one has a reason.",
    remember: "main is the front door of your program: the JVM always walks in there first.",
    explain: [
      "public class FirstProgram declares a class that anyone can use, and its name must match the file name FirstProgram.java. Everything in Java lives inside a class.",
      "public static void main(String[] args) is the exact entry point the JVM looks for. public so the launcher can call it from outside, static so it can be called before any object exists, void because it returns nothing, and String[] args holds any words typed after the class name on the command line.",
      "System.out.println(...) means: in the System class, take the static field out (a PrintStream connected to your console) and call its println method, which prints the text and then moves to a new line. print does the same without the new line."
    ],
    visual: {
      type: "seq",
      actors: ["You", "javac", "JVM", "main()", "System.out"],
      msgs: [
        ["You", "javac", "javac FirstProgram.java"],
        ["javac", "You", "FirstProgram.class"],
        ["You", "JVM", "java FirstProgram"],
        ["JVM", "JVM", "load, verify, link"],
        ["JVM", "main()", "main(new String[0])"],
        ["main()", "System.out", "println(text)"],
        ["System.out", "You", "text on console"]
      ]
    },
    code: {
      file: "FirstProgram",
      src: `public class FirstProgram {
    public static void main(String[] args) {
        System.out.println("Hello, Campus Cafe!");
        System.out.println("Arguments received: " + args.length);
        System.out.print("Chai ");
        System.out.print("is ");
        System.out.println("ready.");
    }
}`,
      output: `Hello, Campus Cafe!
Arguments received: 0
Chai is ready.`
    },
    behind: [
      ["javac", "The first println compiles to three instructions: getstatic System.out, ldc \"Hello, Campus Cafe!\" (from the constant pool) and invokevirtual PrintStream.println. The + on line 4 becomes a single invokedynamic string concatenation."],
      ["JVM", "The launcher looks for a method named main with the exact descriptor ([Ljava/lang/String;)V that is public and static. If the signature differs even slightly, it refuses to start."],
      ["Memory", "main gets one stack frame. Local slot 0 holds args, a reference to an empty String array on the heap (length 0, since we passed no arguments). The string literal lives once in the string pool."],
      ["Runtime", "System.out wraps the process's standard output. println encodes the characters to bytes and adds the line separator; the shell shows those bytes as text."]
    ],
    rules: [
      "File name must equal the public class name, including capital letters.",
      "The entry point is public static void main(String[] args); args can have any name, the rest is fixed.",
      "Every statement ends with a semicolon."
    ],
    mistake: {
      bad: `public class firstprogram {
    public static void Main(String args) { }
}`,
      good: `public class FirstProgram {
    public static void main(String[] args) { }
}`,
      why: "Java is case-sensitive: Main is not main, firstprogram does not match FirstProgram.java, and String is not String[]. The JVM will report that it cannot find a main method."
    },
    tip: "Why is main static? Because the JVM must call it before any object exists. Why public? The launcher calls it from outside the class. Why void? The exit code is sent with System.exit, not returned. Answering all three in one breath sounds confident.",
    check: {
      q: "If main is written as public void main(String[] args) (no static) in Java 21 with no preview flags, what happens?",
      options: ["Compile error", "It compiles, but the java launcher refuses to run it", "It runs normally", "It runs main twice"],
      answer: 1,
      why: "A non-static method named main is legal Java, so javac is happy. The launcher, however, needs a static main and stops with 'Main method is not static'."
    }
  },
  {
    id: "blocks",
    title: "Blocks of code and scope",
    icon: "🧱",
    hook: "In a hostel, what is in your room stays in your room. What is in the common hall is shared by every room. Curly braces build those rooms in Java.",
    remember: "A block is a car with tinted windows: inside sees out, outside cannot see in.",
    explain: [
      "A block is a group of statements inside { and }. Java treats the whole block as one unit, so an if or a for can control many statements at once.",
      "Blocks also create scope. A variable declared inside a block exists only from its declaration to the closing brace. Inner blocks can see the outer variables, but the outer code cannot see inside.",
      "Why is this useful? Short-lived variables like a loop counter cannot accidentally leak out and be misused later, and the same name can be safely reused in a different block."
    ],
    visual: {
      type: "stack",
      label: "Nested scopes in main (inner on top)",
      frames: ["class Blocks { ... }", "main body: args, cups", "for header: i", "for body: bill (new each round)"]
    },
    code: {
      file: "Blocks",
      src: `public class Blocks {
    public static void main(String[] args) {
        int cups = 3;
        {
            int sugar = 2;
            System.out.println("Inner block sees cups=" + cups + ", sugar=" + sugar);
        }
        if (cups > 2) {
            String note = "Group order";
            System.out.println(note + " of " + cups);
        }
        for (int i = 1; i <= cups; i++) {
            int bill = i * 15;
            System.out.println("Cup " + i + " -> bill Rs " + bill);
        }
        int sugar = 0;
        System.out.println("Outer sugar=" + sugar);
    }
}`,
      output: `Inner block sees cups=3, sugar=2
Group order of 3
Cup 1 -> bill Rs 15
Cup 2 -> bill Rs 30
Cup 3 -> bill Rs 45
Outer sugar=0`
    },
    behind: [
      ["javac", "Scope is checked entirely at compile time. The last int sugar is legal because the first sugar's block has already closed. Declaring it while the inner sugar is still in scope would be an error."],
      ["Bytes", "Blocks leave no instructions behind: there is no 'enter block' bytecode. javac only records, in the LocalVariableTable, which bytecode range each name is valid for."],
      ["Memory", "main's frame has just 4 local slots. args is slot 0, cups slot 1, and slot 2 is reused by sugar, then note, then i, then the outer sugar, because their scopes never overlap. bill uses slot 3."],
      ["JVM", "The frame's size is fixed when main starts (max_locals = 4). Leaving a block does not free anything; the slot is simply overwritten by the next variable."]
    ],
    rules: [
      "A variable lives from its declaration to the end of its enclosing block.",
      "An inner block may not redeclare a local variable that is still in scope.",
      "Always use braces after if, for and while, even for one statement."
    ],
    mistake: {
      bad: `if (stock > 0)
    serve();
    stock--;`,
      good: `if (stock > 0) {
    serve();
    stock--;
}`,
      why: "Without braces only the first statement belongs to the if. The indentation lies: stock-- runs every time, even when stock is 0."
    },
    tip: "Separate scope from lifetime: scope is a compile-time rule about where a name is visible, lifetime is how long the value exists at run time. Mentioning that javac reuses stack slots after a block ends shows real depth.",
    check: {
      q: "What happens with: { int x = 5; } System.out.println(x);",
      options: ["Prints 5", "Prints 0", "Compile error: cannot find symbol x", "Runtime error"],
      answer: 2,
      why: "x's scope ended at the closing brace, so at the println the name x does not exist. javac rejects the code before it can run."
    }
  },
  {
    id: "whitespace-separators",
    title: "Whitespace and separators",
    icon: "🔣",
    hook: "In a cricket scorecard, the dots, slashes and brackets carry meaning, but the extra spaces between columns do not. Java reads code the same way.",
    remember: "Extra spaces are blank lines in a notebook: harmless. Semicolons are full stops ending statements.",
    explain: [
      "Java is free-form: spaces, tabs and new lines only separate words. You could write a whole program on one line, or spread one statement across five lines, and javac would not care.",
      "Separators are the punctuation that does carry meaning. ( ) wraps method arguments and conditions, { } makes blocks, [ ] is for arrays, ; ends a statement, , separates items, . reaches inside a class or object, and :: refers to a method without calling it.",
      "So why indent at all? For humans. Good layout makes the structure visible at a glance, and a wrong or missing separator is one of the most common first compile errors."
    ],
    visual: {
      type: "chips",
      cols: 3,
      items: [
        ["( )", "method calls, conditions, casts"],
        ["{ }", "blocks, class bodies, array values"],
        ["[ ]", "declare arrays and pick an index"],
        [";", "ends a statement"],
        [",", "separates items in a list"],
        [".", "member access: System.out"],
        ["::", "method reference: System.out::println"],
        ["...", "varargs: any number of arguments"],
        ["@", "starts an annotation: @Override"]
      ]
    },
    code: {
      file: "Separators",
      src: `import java.util.List;

public class Separators {
    public static void main(String[] args) {
        int[] prices = {20, 35, 15};
        int total = 0;
        for (int p : prices) total += p;
        System.out.println("Total: " + total + ", second item: " + prices[1]);

        List<String> menu = List.of("chai", "samosa", "vada pav");
        menu.forEach(System.out::println);

        int   spaced   =   10   *   2 ;
        int squeezed=10*2;
        System.out.println("Same value? " + (spaced == squeezed));
    }
}`,
      output: `Total: 70, second item: 35
chai
samosa
vada pav
Same value? true`
    },
    behind: [
      ["javac", "The first phase, the scanner, turns characters into tokens: keywords, identifiers, literals, operators and separators. Whitespace and comments are thrown away at this point, so spaced and squeezed produce the same tokens."],
      ["Bytes", "10 * 2 is a constant expression, so javac folds it at compile time: both lines become bipush 20 then istore. The .class file holds no spaces at all, only a LineNumberTable that maps bytecode back to your lines."],
      ["JVM", "System.out::println compiles to an invokedynamic instruction. On first use the JVM builds a small Consumer object that calls println, then reuses it."],
      ["Memory", "{20, 35, 15} creates an int array on the heap: header, a length of 3, then three 4-byte values. prices[1] is read with iaload at index 1."]
    ],
    rules: [
      "Whitespace never changes meaning except inside string and char literals.",
      "One statement per line and four-space indentation are conventions, not rules.",
      "Watch for a stray ; right after if or for: it becomes an empty statement."
    ],
    mistake: {
      bad: `if (cups > 5);
{
    System.out.println("Bulk order");
}`,
      good: `if (cups > 5) {
    System.out.println("Bulk order");
}`,
      why: "The ; ends the if with an empty statement. The block below is no longer controlled by the if and always runs, even for 2 cups."
    },
    tip: "If asked what a token is, say: the smallest meaningful unit javac sees, one of keyword, identifier, literal, operator or separator. Whitespace and comments only separate tokens and never reach the bytecode.",
    check: {
      q: "int cups = 2; if (cups > 5); System.out.println(\"Bulk\"); What is printed?",
      options: ["Nothing", "Bulk", "Compile error", "It loops forever"],
      answer: 1,
      why: "The semicolon right after the condition is an empty statement that the if controls. The println is a separate statement that always runs."
    }
  },
  {
    id: "identifiers",
    title: "Identifiers: naming things",
    icon: "🏷️",
    hook: "Every student has a roll number and a name, and two students called Riya and riya would confuse the teacher. Java has the same naming problem, and strict rules for it.",
    remember: "Identifiers are hostel name tags: start with a letter, _ or $, no spaces, case counts.",
    explain: [
      "An identifier is a name you choose: for a class, a method, a variable or a constant. It must start with a letter, _ or $, and the rest can be letters, digits, _ or $. No spaces, no hyphens, and it cannot be a keyword.",
      "Java is case-sensitive, so cupCount and CupCount are two different variables. That is legal but a recipe for bugs, so never do it on purpose.",
      "Conventions make code readable to every Java developer on earth: PascalCase for classes (CampusCafe), camelCase for variables and methods (cupCount, takeOrder), and UPPER_SNAKE_CASE for constants (MAX_CUPS)."
    ],
    visual: {
      type: "compare",
      left: { i: "✅", t: "Legal", items: ["cupCount, chai2Go", "_token, $price", "MAX_CUPS", "CampusCafe"] },
      right: { i: "❌", t: "Illegal", items: ["2ndCup (starts with a digit)", "cup-count (hyphen is minus)", "my cup (space)", "class, _ (keywords)"] }
    },
    code: {
      file: "NameRules",
      src: `public class NameRules {
    static final int MAX_CUPS = 50;

    public static void main(String[] args) {
        int cupCount = 12;
        int CupCount = 99;
        String _token = "T7";
        double $price = 25.5;
        String chai2Go = "yes";

        System.out.println("cupCount=" + cupCount + ", CupCount=" + CupCount);
        System.out.println(_token + " " + $price + " " + chai2Go + " max " + MAX_CUPS);
        System.out.println("Can start with 9? " + Character.isJavaIdentifierStart('9'));
        System.out.println("Can start with _? " + Character.isJavaIdentifierStart('_'));
        System.out.println("Can contain - ? " + Character.isJavaIdentifierPart('-'));
        System.out.println("Can contain 9 ? " + Character.isJavaIdentifierPart('9'));
    }
}`,
      output: `cupCount=12, CupCount=99
T7 25.5 yes max 50
Can start with 9? false
Can start with _? true
Can contain - ? false
Can contain 9 ? true`
    },
    behind: [
      ["javac", "The scanner reads letters, digits, _ and $ greedily into one identifier token, then checks it against the keyword list. Names go into a symbol table per scope, compared exactly, so case matters."],
      ["Bytes", "Class, method and field names are stored as UTF-8 strings in the constant pool. MAX_CUPS is static final with a constant value, so every use is replaced by bipush 50 and the name is not even looked up at run time."],
      ["Memory", "Local variable names do not exist at run time. The bytecode only knows slot numbers (cupCount is slot 1); names survive only in the optional debug table that javac writes with -g."],
      ["ClassLoader", "Class names map to file names: CampusCafe must live in CampusCafe.class. On case-insensitive disks (default macOS and Windows) classes named Cafe and cafe would overwrite each other's file."]
    ],
    rules: [
      "Start with a letter, _ or $; continue with letters, digits, _ or $.",
      "No keywords, no spaces, no symbols like - or #. A single _ is a keyword since Java 9.",
      "Follow conventions: PascalCase classes, camelCase methods and variables, UPPER_SNAKE_CASE constants."
    ],
    mistake: {
      bad: `int 2ndCup = 1;
int cup-count = 3;`,
      good: `int secondCup = 1;
int cupCount = 3;`,
      why: "2ndCup starts with a digit, so the scanner reads it as the number 2 followed by a name. cup-count is read as cup minus count."
    },
    tip: "State the rule in one line: start with a letter, _ or $, then letters, digits, _ or $, not a keyword, case-sensitive, no length limit. Bonus: $ is legal but by convention left for compiler-generated names like Outer$Inner.",
    check: {
      q: "Which of these is a legal Java identifier?",
      options: ["2fast", "my-cup", "_count2", "int"],
      answer: 2,
      why: "_count2 starts with _ and continues with letters and a digit. 2fast starts with a digit, my-cup contains a minus sign, and int is a keyword."
    }
  },
  {
    id: "literals",
    title: "Literals: values written in code",
    icon: "🔤",
    hook: "₹42 on a café board, 'A' grade on your mark sheet, 'Open' on the door: values you can read directly. In Java, these fixed values typed into code are called literals.",
    remember: "A literal is the amount typed on the UPI screen: the exact value, not a name.",
    explain: [
      "A literal is a value written straight into the source. 42 is an int literal, 42L a long, 4.5 a double, 4.5f a float, 'A' a char, \"chai\" a String, and true or false a boolean.",
      "Whole numbers can be written in four bases: decimal 42, hex 0x2A, binary 0b101010 and octal 052 (a leading zero). All four mean exactly the same number. Underscores like 1_00_000 just help your eyes.",
      "Every literal has a type, and that type matters. 3000000000 alone is an error because an int literal cannot be that big, even if you assign it to a long. Text blocks, written between triple quotes, let you type multi-line strings without any escape characters."
    ],
    visual: { type: "bits", label: "42 = 0x2A = 0b0010_1010 = 052", value: 42, width: 8 },
    code: {
      file: "Literals",
      src: `public class Literals {
    public static void main(String[] args) {
        int dec = 42;
        int hex = 0x2A;
        int bin = 0b0010_1010;
        int oct = 052;
        System.out.println("Same number 4 ways: " + dec + " " + hex + " " + bin + " " + oct);

        long upiPerYear = 131_000_000_000L;
        double price = 49.5;
        float rating = 4.7f;
        double big = 2.5e6;
        System.out.println(upiPerYear + " | " + price + " | " + rating + " | " + big);

        char grade = 'A';
        char nextGrade = (char) (grade + 1);
        boolean open = true;
        System.out.println(grade + " then " + nextGrade + ", code " + (int) grade + ", open=" + open);

        String menu = """
                Chai     20
                Samosa   15""";
        System.out.println(menu);
    }
}`,
      output: `Same number 4 ways: 42 42 42 42
131000000000 | 49.5 | 4.7 | 2500000.0
A then B, code 65, open=true
Chai     20
Samosa   15`
    },
    behind: [
      ["javac", "All four ways of writing 42 become the same instruction, bipush 42. The base and the underscores exist only in the source; the class file never knows how you wrote it."],
      ["Bytes", "Small ints fit inside the instruction itself. Bigger values go into the constant pool: 131_000_000_000L as a CONSTANT_Long loaded with ldc2_w, 4.7f as a CONSTANT_Float loaded with ldc."],
      ["Memory", "'A' is stored as the 16-bit number 65 (0x0041), which is why grade + 1 gives 66, the code for 'B'. true is just iconst_1 in a slot; there is no separate boolean instruction set."],
      ["JVM", "The text block is processed entirely by javac: common indentation is stripped and lines are joined with newline characters. At run time it is an ordinary String constant, interned in the string pool."]
    ],
    rules: [
      "Integer literals are int unless they end with L; decimal literals are double unless they end with f.",
      "0x is hex, 0b is binary, a leading 0 is octal.",
      "char uses single quotes 'A', String uses double quotes \"A\"; they are different types."
    ],
    mistake: {
      bad: `int pin = 0123;
System.out.println(pin);`,
      good: `String pin = "0123";
System.out.println(pin);`,
      why: "The leading zero makes 0123 an octal literal, so it prints 83. Codes with leading zeros, like PINs and phone numbers, are text, not numbers."
    },
    tip: "Explain why long x = 3000000000; fails: the literal is an int and is too big before assignment even happens. Adding L fixes it. Same idea for float f = 1.5; needing 1.5f. It shows you know literals have types.",
    check: {
      q: "What does System.out.println(0x10 + 010 + 0b10); print?",
      options: ["30", "26", "101010", "Compile error"],
      answer: 1,
      why: "0x10 is hex 16, 010 is octal 8, 0b10 is binary 2. 16 + 8 + 2 = 26."
    }
  },
  {
    id: "comments",
    title: "Comments: notes for humans",
    icon: "💬",
    hook: "Your exam notes have margin scribbles like 'important for viva' that are for you, not the examiner. Comments are margin notes inside code.",
    remember: "Comments are sticky notes on code: humans read them, the compiler peels them off and ignores.",
    explain: [
      "Java has three kinds. // starts a single-line comment that runs to the end of the line. /* ... */ is a block comment that can cover many lines. /** ... */ is a documentation comment.",
      "The compiler ignores all comments completely, so they cost nothing at run time. Use them to explain why the code does something, not to repeat what the code already says.",
      "Doc comments are special because the javadoc tool reads them. Put one just before a class, method or field, add tags like @param and @return, and javadoc builds a neat HTML reference, like the official Java API pages."
    ],
    visual: {
      type: "chips",
      cols: 3,
      items: [
        ["// note", "single-line, till end of line"],
        ["/* note */", "block, can span lines, cannot nest"],
        ["/** note */", "doc comment, read by javadoc"],
        ["@param", "describes one parameter"],
        ["@return", "describes the return value"],
        ["@throws", "describes an exception"]
      ]
    },
    code: {
      file: "Comments",
      src: `/** Prints the day's special at the Campus Cafe. */
public class Comments {
    /** Price of the special in rupees. */
    static final int PRICE = 30;

    /** Returns the price after a discount. @param off rupees off @return final price */
    static int priceAfter(int off) {
        return PRICE - off;
    }

    public static void main(String[] args) {
        // single-line comment: ignored till the end of the line
        String special = "Paneer roll";
        /* block comment: can also be stretched over many lines */
        int discount = /* inline */ 5;
        System.out.println("Today: " + special);
        System.out.println("Price after discount: " + priceAfter(discount));
        // System.out.println("This line is switched off");
        System.out.println("Comments printed nothing");
    }
}`,
      output: `Today: Paneer roll
Price after discount: 25
Comments printed nothing`
    },
    behind: [
      ["javac", "The scanner treats every comment as whitespace and drops it before parsing begins. That is why a comment can even sit in the middle of an expression, like int discount = /* inline */ 5."],
      ["Bytes", "Comments add zero bytes to the .class file. Compile this program with or without its comments and the bytecode is identical; only line numbers shift if lines are added or removed."],
      ["Runtime", "Because comments are gone after compiling, reflection cannot read them. If you need information at run time, you use annotations such as @Deprecated, which do get stored in the class file."],
      ["JVM", "The javadoc tool runs the same front end as javac but keeps /** */ comments attached to the class, field or method that follows, then writes HTML pages. The JVM never sees any of it."]
    ],
    rules: [
      "// for short notes, /* */ for longer notes, /** */ for documentation of public classes and methods.",
      "Block comments do not nest: the first */ ends the comment.",
      "Comment the why, keep the what obvious through good names."
    ],
    mistake: {
      bad: `/* old code: /* tax is 5% */ int tax = 5; */`,
      good: `// old code: tax is 5%
// int tax = 5;`,
      why: "The first */ closes the outer comment, so int tax = 5; */ is read as real code followed by a stray */, which is a compile error."
    },
    tip: "A famous trick: Unicode escapes like \\u000a are converted before comments are recognised, so \\u000a inside a // comment becomes a real line break and the text after it runs as code. Knowing this shows you understand the order of compiler phases.",
    check: {
      q: "How many bytes do comments add to the compiled .class file?",
      options: ["One byte per character", "Zero, javac throws them away", "Only doc comments are kept", "It depends on the JVM"],
      answer: 1,
      why: "Comments are discarded by the scanner in javac's first phase. Doc comments are read by the separate javadoc tool from the source, not from the .class."
    }
  },
  {
    id: "keywords",
    title: "Keywords: words Java keeps for itself",
    icon: "🔑",
    hook: "At a cricket ground, words like 'out', 'wide' and 'no-ball' have fixed meanings and nobody can rename them. Java's keywords work the same way.",
    remember: "Keywords are reserved seats in a bus: no variable or class name can take them.",
    explain: [
      "Keywords are words with a fixed meaning in the language, like class, if, for, int, public, return and new. You cannot use them as names for variables, methods or classes.",
      "Java 21 reserves 51 of them, counting the single underscore _. Two, goto and const, are reserved but do nothing, kept back so C and C++ programmers do not misuse them. true, false and null look like keywords but are actually literals, yet they are just as off-limits as names.",
      "Newer words such as var, record, yield, sealed, permits and when are contextual keywords. They act as keywords only in certain positions, so old code that used them as names still compiles. That is how Java grows without breaking anyone."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["Types", "byte short int long float double char boolean void"],
        ["Flow", "if else switch case default for while do break continue return"],
        ["Classes", "class interface enum extends implements new this super"],
        ["Modifiers", "public private protected static final abstract"],
        ["Errors", "try catch finally throw throws assert"],
        ["Reserved, unused", "goto const"],
        ["Literals, not keywords", "true false null"],
        ["Contextual", "var record yield sealed permits when"]
      ]
    },
    code: {
      file: "Keywords",
      src: `public class Keywords {
    record Order(String item, int qty) {}

    public static void main(String[] args) {
        var order = new Order("chai", 3);
        String size = switch (order.qty()) {
            case 1 -> "single";
            case 2, 3 -> {
                String label = "small group";
                yield label;
            }
            default -> "bulk";
        };
        System.out.println(order + " is a " + size + " order");

        int var = 7;
        String record = "still a legal name";
        System.out.println("var = " + var + ", record = " + record);

        Object nothing = null;
        System.out.println("literals: " + nothing + ", " + true + ", " + false);
    }
}`,
      output: `Order[item=chai, qty=3] is a small group order
var = 7, record = still a legal name
literals: null, true, false`
    },
    behind: [
      ["javac", "Reserved keywords are recognised by the scanner, so int class = 1 fails before parsing. Contextual words like var and record are plain identifiers to the scanner; the parser decides from position whether they act as keywords."],
      ["Bytes", "var leaves no trace: javac infers Order and the class file stores the real type. The record becomes a final class extending java.lang.Record, with private final fields, accessor methods, and toString generated through invokedynamic."],
      ["JVM", "The switch on qty compiles to a tableswitch, a jump table indexed by the value, so picking a case is one lookup. yield just leaves the value on the operand stack and jumps to the end of the switch."],
      ["Memory", "null is the reference with no object behind it, stored as zero in the slot. true and false are stored as 1 and 0 in an int-sized slot."]
    ],
    rules: [
      "Keywords are all lowercase; Class or Int are not keywords (but avoid them as names).",
      "goto and const are reserved and unused; true, false and null are literals.",
      "Contextual keywords (var, record, yield, sealed, permits, when) are special only in certain places."
    ],
    mistake: {
      bad: `String class = "Batch A";
int new = 5;`,
      good: `String className = "Batch A";
int newCount = 5;`,
      why: "class and new are reserved keywords, so they can never be identifiers. Add a word to make a meaningful, legal name."
    },
    tip: "Say Java 21 has 51 reserved keywords counting _, with goto and const unused, plus contextual keywords like var, record and yield that are keywords only in certain positions. Then add that true, false and null are literals. Interviewers love that distinction.",
    check: {
      q: "Which of these is NOT a Java keyword?",
      options: ["goto", "null", "const", "strictfp"],
      answer: 1,
      why: "null is the null literal. goto and const are reserved (unused) keywords, and strictfp is a real keyword even though it has no effect since Java 17."
    }
  }
];
