// In-depth lessons for topic 4, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "class-fundamentals",
    title: "Class fundamentals: the blueprint",
    icon: "📐",
    hook: "Campus Café has one menu card design, but every item on it (chai, samosa, roll) has its own name and price. The design is the class, each item is an object.",
    remember: "A class is a cookie cutter; objects are the cookies, each with its own toppings.",
    explain: [
      "A class is a blueprint. It says what data every object of that kind will carry (fields) and what each object can do (methods). Writing a class does not create anything yet, just like a cake recipe is not a cake.",
      "The general form is simple: class Name { fields; methods; }. Fields are variables declared inside the class but outside any method. Methods are blocks of code that work on those fields.",
      "Every object built from the class gets its own copy of the fields. chai and roll both have a price, but changing chai's price never touches roll's price. The methods are shared code, written once, run on whichever object you call them on."
    ],
    visual: {
      type: "fan",
      from: { i: "📐", t: "class MenuItem", s: "fields: name, price, veg | method: show()" },
      to: [
        { i: "☕", t: "chai object", s: "Masala Chai, 20, veg" },
        { i: "🌯", t: "roll object", s: "Chicken Roll, 90, non-veg" },
        { i: "🥟", t: "any number more", s: "each with its own data" }
      ]
    },
    code: {
      file: "CafeBlueprint",
      src: `class MenuItem {
    String name;
    int price;
    boolean veg;

    void show() {
        System.out.println(name + " - Rs " + price + (veg ? " (veg)" : ""));
    }
}

public class CafeBlueprint {
    public static void main(String[] args) {
        MenuItem chai = new MenuItem();
        chai.name = "Masala Chai";
        chai.price = 20;
        chai.veg = true;

        MenuItem roll = new MenuItem();
        roll.name = "Chicken Roll";
        roll.price = 90;

        chai.show();
        roll.show();
        System.out.println("Same blueprint, different data: " + (chai.price != roll.price));
    }
}`,
      output: `Masala Chai - Rs 20 (veg)
Chicken Roll - Rs 90
Same blueprint, different data: true`
    },
    behind: [
      ["javac", "One source file, two classes, so javac writes two files: MenuItem.class and CafeBlueprint.class. Each field is recorded in a field table with a type code: name is Ljava/lang/String;, price is I, veg is Z."],
      ["ClassLoader", "MenuItem.class is not loaded at startup. The first time main runs new MenuItem(), the class loader finds the file, checks it and prepares it. After that it is reused for every object."],
      ["Memory", "The class itself (field layout and method bytecode) is stored once in metaspace. Each object on the heap stores only a small header plus its own name, price and veg values."],
      ["JVM", "chai.show() becomes invokevirtual MenuItem.show(). The JVM passes chai as a hidden first argument, so inside show() the word name means chai's name, not roll's."]
    ],
    rules: [
      "A class describes; an object exists. You can have a class with zero objects.",
      "Fields belong to each object; method code is shared by all objects of the class.",
      "Use object.field and object.method() to reach an object's members."
    ],
    mistake: {
      bad: `MenuItem.show();`,
      good: `MenuItem chai = new MenuItem();
chai.show();`,
      why: "show() works on one particular item's name and price. Calling it on the class name gives 'non-static method cannot be referenced from a static context' because there is no item to read from."
    },
    tip: "If asked 'class vs object', say: a class is a compile-time type, loaded once into the JVM; an object is a runtime instance on the heap with its own field values. Many objects, one class.",
    check: {
      q: "A file Shop.java contains a public class Shop and a class Item. How many .class files does javac produce?",
      options: ["1", "2", "0, Java does not create class files", "It depends on the number of objects"],
      answer: 1,
      why: "javac writes one .class file per class, no matter which file it was written in. Objects are created only at runtime and have nothing to do with class files."
    }
  },
  {
    id: "declaring-objects",
    title: "Declaring objects: what new really does",
    icon: "🏗️",
    hook: "Getting a metro card is two steps: you fill a form with your name (the variable), then the counter actually hands you a physical card (new).",
    remember: "new builds the actual house; the variable is just the address slip in your pocket.",
    explain: [
      "MetroCard card; only creates a variable that can point to a card. No card exists yet. The keyword new is what actually builds an object.",
      "new does five things in order: makes sure the class is loaded, grabs fresh memory on the heap, fills every field with a default (0, false or null), runs the constructor, and finally hands back a reference, which is like the address of the new object.",
      "That is why a brand new object never contains garbage values. Numbers start at 0, booleans at false and object fields like String at null, before your own code changes them."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📦", t: "Load class", s: "only the first time" },
        { i: "🧱", t: "Allocate heap", s: "header + fields" },
        { i: "0️⃣", t: "Zero fields", s: "0, false, null" },
        { i: "🛠️", t: "Run constructor", s: "your setup code" },
        { i: "📍", t: "Return reference", s: "stored in card" }
      ]
    },
    code: {
      file: "MetroCardDemo",
      src: `class MetroCard {
    String owner;
    int balance;
    boolean active;
}

public class MetroCardDemo {
    public static void main(String[] args) {
        MetroCard card;
        card = new MetroCard();
        System.out.println("Fresh card: owner=" + card.owner + ", balance=" + card.balance + ", active=" + card.active);

        card.owner = "Riya";
        card.balance = 150;
        card.active = true;
        System.out.println("After setup: owner=" + card.owner + ", balance=" + card.balance + ", active=" + card.active);
    }
}`,
      output: `Fresh card: owner=null, balance=0, active=false
After setup: owner=Riya, balance=150, active=true`
    },
    behind: [
      ["javac", "card = new MetroCard() becomes four bytecodes: new MetroCard (allocate), dup (keep a copy of the address), invokespecial MetroCard.<init>() (run constructor), astore_1 (save the address in card)."],
      ["ClassLoader", "The first new of a class triggers loading, linking and initialising MetroCard. Later news skip this and go straight to allocation."],
      ["Memory", "HotSpot usually allocates from a small private chunk of the young generation (a TLAB), which is just bumping a pointer, so new is very fast. The object gets a header of about 12 to 16 bytes plus its fields, all zeroed."],
      ["JVM", "Inside <init>, the very first thing is a call to Object's constructor. Only after the constructor returns does the reference land in card, so other code never sees a half-built object in normal single-threaded code."]
    ],
    rules: [
      "Declaring a reference variable does not create an object; only new does.",
      "Fields get default values automatically: 0, 0.0, false, null.",
      "Local variables do NOT get defaults; you must assign them before use."
    ],
    mistake: {
      bad: `MetroCard card;
card.balance = 100;`,
      good: `MetroCard card = new MetroCard();
card.balance = 100;`,
      why: "card is a local variable with no value, so javac stops with 'variable card might not have been initialized'. There is no card object to put money on yet."
    },
    tip: "Explain new in interviews as 'allocate, zero, construct, return reference'. Mentioning that fields are zeroed before the constructor runs shows you understand why Java objects never hold garbage.",
    check: {
      q: "What does a brand new object's String field contain before you assign it?",
      options: ["An empty string \"\"", "null", "Random garbage", "The word String"],
      answer: 1,
      why: "Every reference-type field starts as null. An empty string is a real String object, and Java never shows garbage because the heap memory is zeroed first."
    }
  },
  {
    id: "reference-assignment",
    title: "Assigning object reference variables",
    icon: "🔗",
    hook: "Two roommates share one UPI-linked wallet. If one pays for Maggi, the other sees the balance drop too. Same wallet, two people holding its address.",
    remember: "A reference is a TV remote. Two remotes can control the same TV.",
    explain: [
      "A reference variable does not hold the object. It holds a reference, like an address that says where the object lives on the heap.",
      "So Wallet b = a; does not copy the wallet. It copies the address. Now a and b point to the same single object, and a change made through b is visible through a.",
      "== on references asks 'same address?', not 'same contents?'. Setting a reference to null just removes that one arrow. The object stays alive as long as some other reference still points to it."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "a", type: "Wallet", ref: "#1" },
        { name: "b", type: "Wallet", ref: "#1" },
        { name: "c", type: "Wallet", ref: "#2" }
      ],
      heap: [
        { id: "#1", type: "Wallet", fields: [["owner", "\"Hostel Room 204\""], ["rupees", "380"]] },
        { id: "#2", type: "Wallet", fields: [["owner", "\"Hostel Room 204\""], ["rupees", "380"]] }
      ]
    },
    code: {
      file: "SharedWallet",
      src: `class Wallet {
    String owner;
    int rupees;
}

public class SharedWallet {
    public static void main(String[] args) {
        Wallet a = new Wallet();
        a.owner = "Hostel Room 204";
        a.rupees = 500;

        Wallet b = a;
        b.rupees = b.rupees - 120;
        System.out.println("a sees: " + a.rupees);
        System.out.println("same object? " + (a == b));

        Wallet c = new Wallet();
        c.owner = "Hostel Room 204";
        c.rupees = 380;
        System.out.println("a == c? " + (a == c));

        b = null;
        System.out.println("after b = null, a still has: " + a.rupees);
        System.out.println("b is null? " + (b == null));
    }
}`,
      output: `a sees: 380
same object? true
a == c? false
after b = null, a still has: 380
b is null? true`
    },
    behind: [
      ["javac", "Wallet b = a; compiles to just aload_1, astore_2: load one slot, store into another. There is no new instruction, so no object is created."],
      ["Memory", "On a 64-bit JVM with a heap under about 32 GB, HotSpot stores references as compressed 4-byte values. Copying a reference is as cheap as copying an int."],
      ["JVM", "a == b compiles to if_acmpne, which compares two addresses. a and c hold equal data but live at different addresses, so a == c is false."],
      ["GC", "b = null removes one path to object #1, but a still reaches it, so the garbage collector will not touch it."]
    ],
    rules: [
      "Assigning a reference copies the arrow, never the object.",
      "== compares references (same object?), not field values.",
      "null means 'points to nothing'; using it with a dot throws NullPointerException."
    ],
    mistake: {
      bad: `Wallet backup = a;
a.rupees = 0;  // backup also shows 0`,
      good: `Wallet backup = new Wallet();
backup.owner = a.owner;
backup.rupees = a.rupees;`,
      why: "The first version gives the same wallet a second name, so emptying a also empties backup. A real copy needs a new object with the fields copied over."
    },
    tip: "If someone says 'Java has no pointers', refine it: Java has references, which work like pointers to objects, but you cannot do arithmetic on them or point into the middle of an object. That keeps memory safe.",
    check: {
      q: "Wallet x = new Wallet(); Wallet y = x; y.rupees = 50; x = new Wallet(); What is y.rupees now?",
      options: ["0", "50", "null", "Compile error"],
      answer: 1,
      why: "y still points to the first wallet, where rupees was set to 50. Pointing x at a new wallet changes only x's arrow."
    }
  },
  {
    id: "methods-return",
    title: "Introducing methods and returning a value",
    icon: "↩️",
    hook: "You ask the café counter 'how much?' and they tell you a number. A method with a return value does exactly that: you ask, it answers.",
    remember: "A method that returns a value is a vending machine: press a button, something comes out.",
    explain: [
      "A method is a named block of code inside a class. Its header says what it gives back: int total() promises an int, void means it gives nothing back.",
      "return value; ends the method immediately and sends that value to whoever called it. The caller can store it, print it or use it inside a bigger expression.",
      "Methods should calculate from the object's current fields instead of storing copies. Here total() always reflects the latest cups count, so the bill can never go stale."
    ],
    visual: {
      type: "seq",
      actors: ["main", "Order o"],
      msgs: [
        ["main", "Order o", "o.total()"],
        ["Order o", "Order o", "cups * pricePerCup"],
        ["Order o", "main", "return 60"],
        ["main", "Order o", "o.freeSamosa()"],
        ["Order o", "Order o", "calls total() >= 100"],
        ["Order o", "main", "return false"]
      ]
    },
    code: {
      file: "ChaiBill",
      src: `class Order {
    int cups;
    int pricePerCup;

    int total() {
        return cups * pricePerCup;
    }

    boolean freeSamosa() {
        return total() >= 100;
    }
}

public class ChaiBill {
    public static void main(String[] args) {
        Order o = new Order();
        o.cups = 4;
        o.pricePerCup = 15;
        int bill = o.total();
        System.out.println("Bill: Rs " + bill);
        System.out.println("Free samosa? " + o.freeSamosa());

        o.cups = 7;
        System.out.println("Bill now: Rs " + o.total());
        System.out.println("Free samosa? " + o.freeSamosa());
    }
}`,
      output: `Bill: Rs 60
Free samosa? false
Bill now: Rs 105
Free samosa? true`
    },
    behind: [
      ["javac", "Checks that every path through total() ends in a return with an int. The return type is written into the method's descriptor ()I, and freeSamosa becomes ()Z."],
      ["JVM", "o.total() pushes a new stack frame. Inside, getfield cups and getfield pricePerCup load the fields, imul multiplies, and ireturn hands the int back."],
      ["Memory", "When ireturn runs, total's frame is popped and the result lands on main's operand stack, ready to be stored in bill. The method's temporary space is gone instantly."],
      ["Runtime", "Small hot methods like total() get inlined by the JIT compiler, so after warm-up calling a tiny method costs almost nothing. Clean methods do not slow you down."]
    ],
    rules: [
      "The return type is written before the method name; void means nothing is returned.",
      "Every possible path in a non-void method must return a value.",
      "A method can call other methods of the same object directly, like total() inside freeSamosa()."
    ],
    mistake: {
      bad: `int total() {
    if (cups > 0) return cups * pricePerCup;
}`,
      good: `int total() {
    if (cups > 0) return cups * pricePerCup;
    return 0;
}`,
      why: "When cups is 0 the first version reaches the end without returning anything, so javac reports 'missing return statement'. Every path must produce an int."
    },
    tip: "Interviewers like 'can a method return two values?'. Answer: not directly, but it can return one object (or a record) that holds both. This shows you think in objects.",
    check: {
      q: "What happens with: void greet() { return \"hi\"; }",
      options: ["Prints hi", "Returns hi silently", "Compile error", "Runtime exception"],
      answer: 2,
      why: "A void method cannot return a value. javac reports 'incompatible types: unexpected return value'. A plain return; with no value is allowed."
    }
  },
  {
    id: "method-parameters",
    title: "Methods that take parameters",
    icon: "📥",
    hook: "A UPI app's pay button is useless without two inputs: who to pay and how much. Parameters are those inputs.",
    remember: "Parameters are the blanks on a chai order: sugar and size, filled per call.",
    explain: [
      "Parameters make a method flexible. Instead of a method that always adds ₹100, addMoney(int amount) can add whatever the caller asks for.",
      "Two words people mix up: the parameter is the variable in the method header (amount). The argument is the actual value passed in the call (200). Arguments fill parameters, in order, matching types.",
      "Methods can also check their inputs and refuse bad ones. Here a negative recharge is rejected, which keeps the wallet's balance always sensible. That is the first step towards protecting an object's data."
    ],
    visual: {
      type: "compare",
      left: { i: "📝", t: "Parameter", items: ["variable in the method header", "amount in addMoney(int amount)", "lives in the method's own frame", "created fresh on every call"] },
      right: { i: "🎁", t: "Argument", items: ["actual value in the call", "200 in w.addMoney(200)", "evaluated before the call starts", "copied into the parameter"] }
    },
    code: {
      file: "RechargeDemo",
      src: `class UpiWallet {
    int balance;

    void addMoney(int amount) {
        if (amount <= 0) {
            System.out.println("Rejected: " + amount);
            return;
        }
        balance += amount;
        System.out.println("Added " + amount + ", balance " + balance);
    }

    boolean pay(String shop, int amount) {
        if (amount > balance) {
            System.out.println(shop + ": insufficient balance");
            return false;
        }
        balance -= amount;
        System.out.println("Paid " + amount + " to " + shop + ", balance " + balance);
        return true;
    }
}

public class RechargeDemo {
    public static void main(String[] args) {
        UpiWallet w = new UpiWallet();
        w.addMoney(200);
        w.addMoney(-50);
        w.pay("Campus Cafe", 45);
        int ticket = 180;
        boolean ok = w.pay("Metro", ticket);
        System.out.println("Metro paid? " + ok);
    }
}`,
      output: `Added 200, balance 200
Rejected: -50
Paid 45 to Campus Cafe, balance 155
Metro: insufficient balance
Metro paid? false`
    },
    behind: [
      ["javac", "Matches each argument to a parameter by position and type. pay gets the descriptor (Ljava/lang/String;I)Z: a String and an int in, a boolean out."],
      ["JVM", "The caller pushes w, then \"Metro\", then the value of ticket onto its operand stack. invokevirtual moves them into the new frame's local slots: 0 is this, 1 is shop, 2 is amount."],
      ["Memory", "Parameters are just local variables that start with a value. When pay returns, its frame is popped and shop and amount disappear. The field balance lives on in the object."],
      ["Runtime", "The early return; in addMoney pops the frame right there, so the lines below it never run for a bad amount."]
    ],
    rules: [
      "Each parameter needs its own type: (String shop, int amount).",
      "Arguments must match parameters in number, order and compatible type.",
      "Validate parameters at the top of the method and return early on bad input."
    ],
    mistake: {
      bad: `boolean pay(String shop, amount) { ... }`,
      good: `boolean pay(String shop, int amount) { ... }`,
      why: "Unlike some languages, Java does not carry a type across commas in a parameter list. Every parameter must declare its own type or javac reports '<identifier> expected'."
    },
    tip: "Use the words precisely: 'parameter' in the declaration, 'argument' at the call site. Interviewers notice, and it makes your explanation of pass-by-value later much cleaner.",
    check: {
      q: "In w.pay(\"Metro\", ticket), what is ticket?",
      options: ["A parameter", "An argument", "A field", "A return value"],
      answer: 1,
      why: "ticket appears in the call, so it is an argument. Its value is copied into the parameter amount inside pay."
    }
  },
  {
    id: "constructors",
    title: "Constructors and the default constructor",
    icon: "🛠️",
    hook: "When a new hostel room is allotted, the warden sets it up before you walk in: bed, key, room number. A constructor is that setup step for every new object.",
    remember: "A constructor is the factory setup: every new phone leaves already charged and configured.",
    explain: [
      "A constructor is special code that runs automatically when new creates an object. It has exactly the same name as the class and no return type at all, not even void.",
      "Its job is to put the object into a sensible starting state. Without it you would have to remember to set every field by hand after each new, and one day you would forget.",
      "If you write no constructor at all, javac quietly adds an empty one for you, called the default constructor. The moment you write any constructor yourself, javac stops adding it."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["Same name as class", "Token() for class Token"],
        ["No return type", "not even void"],
        ["Runs on every new", "exactly once per object"],
        ["Default constructor", "added by javac only if you write none"]
      ]
    },
    code: {
      file: "TokenMachine",
      src: `class Token {
    int number;
    String status;

    Token() {
        number = 1;
        status = "WAITING";
        System.out.println("Constructor ran");
    }
}

class Plate {
    String item;
}

public class TokenMachine {
    public static void main(String[] args) {
        Token t = new Token();
        System.out.println("Token " + t.number + " is " + t.status);

        Plate p = new Plate();
        System.out.println("Plate item: " + p.item);
    }
}`,
      output: `Constructor ran
Token 1 is WAITING
Plate item: null`
    },
    behind: [
      ["javac", "Plate has no constructor, so javac generates Plate() { super(); } with the same access as the class. Run javap Plate and you will see it, even though you never wrote it."],
      ["Bytes", "In the class file every constructor is a method with the special name <init> and return type V. That name cannot be called like a normal method from Java code."],
      ["JVM", "After new allocates memory, invokespecial Token.<init>() runs. Its first instructions are aload_0 and invokespecial Object.<init>(), so the parent part is set up before your lines run."],
      ["Memory", "By the time the constructor body starts, number is already 0 and status already null. The constructor simply overwrites those defaults with 1 and WAITING."]
    ],
    rules: [
      "Constructor name equals the class name exactly; no return type.",
      "javac adds a no-argument default constructor only when the class has none.",
      "A constructor runs once per object, right after memory is allocated."
    ],
    mistake: {
      bad: `void Token() {
    number = 1;
}`,
      good: `Token() {
    number = 1;
}`,
      why: "Adding void turns it into an ordinary method that happens to share the class name. new Token() then uses the default constructor and number stays 0."
    },
    tip: "If asked 'is a constructor a method?', say: it looks like one, but it has no return type, is not inherited, and is compiled to the special <init> method that only new or this/super calls can run.",
    check: {
      q: "Which class gets a default constructor from javac?",
      options: ["Every class", "Only classes with no constructor written", "Only public classes", "Only classes with fields"],
      answer: 1,
      why: "javac adds the no-argument constructor only when you have written none. Write one constructor with parameters and the free one disappears."
    }
  },
  {
    id: "parameterized-constructors",
    title: "Parameterized constructors",
    icon: "🏏",
    hook: "A scorecard entry is useless without a name, runs and balls. A parameterized constructor makes it impossible to create a player without them.",
    remember: "A parameterized constructor is a hall ticket form: no name and roll number, no ticket issued.",
    explain: [
      "A constructor can take parameters just like a method. new Player(\"Aarav\", 48, 32) passes the starting data in one go, so the object is complete from its very first moment.",
      "This is safer than creating an empty object and then setting fields one by one. With the long way, someone could forget balls, and strikeRate() would then divide by zero.",
      "Once you write a constructor with parameters, javac no longer gives you the free no-argument one. That is deliberate: you have told Java that a Player without data makes no sense."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "p1", type: "Player", ref: "#1" },
        { name: "p2", type: "Player", ref: "#2" }
      ],
      heap: [
        { id: "#1", type: "Player", fields: [["name", "\"Aarav\""], ["runs", "48"], ["balls", "32"]] },
        { id: "#2", type: "Player", fields: [["name", "\"Meera\""], ["runs", "75"], ["balls", "60"]] }
      ]
    },
    code: {
      file: "CricketSquad",
      src: `class Player {
    String name;
    int runs;
    int balls;

    Player(String n, int r, int b) {
        name = n;
        runs = r;
        balls = b;
    }

    double strikeRate() {
        return runs * 100.0 / balls;
    }
}

public class CricketSquad {
    public static void main(String[] args) {
        Player p1 = new Player("Aarav", 48, 32);
        Player p2 = new Player("Meera", 75, 60);
        System.out.printf("%s: %d off %d, SR %.1f%n", p1.name, p1.runs, p1.balls, p1.strikeRate());
        System.out.printf("%s: %d off %d, SR %.1f%n", p2.name, p2.runs, p2.balls, p2.strikeRate());
    }
}`,
      output: `Aarav: 48 off 32, SR 150.0
Meera: 75 off 60, SR 125.0`
    },
    behind: [
      ["javac", "The constructor is compiled to <init> with descriptor (Ljava/lang/String;II)V. At new Player(...) javac checks the three arguments match and picks this exact constructor."],
      ["JVM", "The call becomes new Player, dup, ldc \"Aarav\", bipush 48, bipush 32, invokespecial Player.<init>. The arguments land in local slots 1, 2 and 3; slot 0 is the new object."],
      ["Memory", "\"Aarav\" is a string literal, kept once in the string pool. The name field stores a reference to it, while runs and balls store their numbers directly inside the object."],
      ["Runtime", "runs * 100.0 / balls uses 100.0 so the maths happens in double. With 100 the int division would chop 125.0 to 125 before it ever became a double."]
    ],
    rules: [
      "Pass required data through the constructor so objects are never half-filled.",
      "Writing any constructor removes the automatic no-argument one.",
      "Arguments to new must match a constructor's parameter list in order and type."
    ],
    mistake: {
      bad: `Player p = new Player();
p.name = "Kiran";`,
      good: `Player p = new Player("Kiran", 0, 0);`,
      why: "Player only has the three-parameter constructor, so new Player() fails with 'constructor Player in class Player cannot be applied to given types'."
    },
    tip: "Say 'a constructor should leave the object in a valid state'. That one sentence explains why we prefer constructors over setters for required data, and it leads naturally to immutable objects.",
    check: {
      q: "A class has only Player(String n, int r, int b). What does new Player() do?",
      options: ["Creates a player with defaults", "Compile error", "Runtime NullPointerException", "Calls the constructor with nulls"],
      answer: 1,
      why: "Because you wrote a constructor, javac does not add a no-argument one. There is no matching constructor, so compilation fails."
    }
  },
  {
    id: "this-keyword",
    title: "The this keyword",
    icon: "👉",
    hook: "In a group chat, 'me' always means whoever is typing. In a method, this always means whichever object the method was called on.",
    remember: "this is the word 'my' on a form: it means whoever is filling it.",
    explain: [
      "Inside any instance method or constructor, this is a reference to the current object, the one before the dot in the call. For s.shiftTo(215), this is s.",
      "Its most common use is this.room = room;. The parameter room and the field room share a name, so this.room clearly means 'the field of this object' and plain room means the parameter.",
      "You can also pass this to another method, so the current object can hand itself over, and return this, so calls can be chained like s.shiftTo(215).registerWith(w)."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "s (main)", type: "Student", ref: "#1" },
        { name: "this (shiftTo)", type: "Student", ref: "#1" },
        { name: "room (param)", type: "int", val: "215" }
      ],
      heap: [
        { id: "#1", type: "Student", fields: [["name", "\"Kabir\""], ["room", "215"]] }
      ]
    },
    code: {
      file: "HostelRoom",
      src: `class Student {
    String name;
    int room;

    Student(String name, int room) {
        this.name = name;
        this.room = room;
    }

    Student shiftTo(int room) {
        this.room = room;
        return this;
    }

    void registerWith(Warden w) {
        w.note(this);
    }
}

class Warden {
    void note(Student s) {
        System.out.println("Warden noted " + s.name + " in room " + s.room);
    }
}

public class HostelRoom {
    public static void main(String[] args) {
        Student s = new Student("Kabir", 112);
        s.registerWith(new Warden());
        s.shiftTo(215).registerWith(new Warden());
        System.out.println("this and s same object? " + (s.shiftTo(301) == s));
        System.out.println("Final room: " + s.room);
    }
}`,
      output: `Warden noted Kabir in room 112
Warden noted Kabir in room 215
this and s same object? true
Final room: 301`
    },
    behind: [
      ["javac", "Every instance method and constructor gets a hidden first parameter: this, in local slot 0. this.room = room compiles to aload_0, iload_1, putfield room."],
      ["JVM", "invokevirtual takes the object before the dot and puts its reference in slot 0 of the new frame. That is all this is: a copy of the caller's reference."],
      ["Memory", "this is not stored inside the object. It lives only in the method's frame, so it costs nothing extra per object."],
      ["Runtime", "Static methods have no slot 0 this, because they run without any object. That is why writing this inside main is a compile error."]
    ],
    rules: [
      "this means the object the current method was called on.",
      "Use this.field when a parameter has the same name as a field.",
      "this cannot be used inside static methods."
    ],
    mistake: {
      bad: `Student(String name, int room) {
    name = name;
    room = room;
}`,
      good: `Student(String name, int room) {
    this.name = name;
    this.room = room;
}`,
      why: "Without this, both sides refer to the parameter, so the parameter is assigned to itself. The fields stay null and 0 and javac does not complain."
    },
    tip: "Explain this as 'the implicit first argument of every instance method'. Adding that static methods do not get it is the clean answer to why you cannot use this in main.",
    check: {
      q: "What happens if you write System.out.println(this); inside public static void main?",
      options: ["Prints the main class", "Prints null", "Compile error", "Prints the first object created"],
      answer: 2,
      why: "main is static, so there is no current object. javac reports 'non-static variable this cannot be referenced from a static context'."
    }
  },
  {
    id: "variable-hiding",
    title: "Instance variable hiding",
    icon: "🙈",
    hook: "Your class has two students named Rahul. If the teacher just says 'Rahul', the one sitting closest answers. Java resolves names the same way.",
    remember: "A local with the field's name is a sticker over a label; this.name peels it back.",
    explain: [
      "When a local variable or parameter has the same name as a field, the local one wins inside that method. This is called hiding or shadowing: the field is still there, just hidden behind the nearer name.",
      "This causes silent bugs. A method can change a parameter thinking it is changing the field, and the object's data never updates.",
      "The fix is this.name, which always skips locals and goes straight to the field. Many teams use this. on every field assignment in constructors and setters for exactly this reason."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "1️⃣", t: "Inner block", s: "nearest local first" },
        { i: "2️⃣", t: "Method locals and params", s: "marks = 95 wins here" },
        { i: "3️⃣", t: "Fields of the class", s: "reach with this.marks" },
        { i: "❓", t: "Still not found", s: "compile error" }
      ]
    },
    code: {
      file: "ExamScore",
      src: `class Exam {
    int marks = 40;

    void showShadow() {
        int marks = 95;
        System.out.println("local marks = " + marks);
        System.out.println("field marks = " + this.marks);
    }

    void badUpdate(int marks) {
        marks = marks + 10;
    }

    void goodUpdate(int marks) {
        this.marks = marks + 10;
    }
}

public class ExamScore {
    public static void main(String[] args) {
        Exam e = new Exam();
        e.showShadow();
        e.badUpdate(70);
        System.out.println("after badUpdate: " + e.marks);
        e.goodUpdate(70);
        System.out.println("after goodUpdate: " + e.marks);
    }
}`,
      output: `local marks = 95
field marks = 40
after badUpdate: 40
after goodUpdate: 80`
    },
    behind: [
      ["javac", "Name lookup happens entirely at compile time. Plain marks inside showShadow binds to the local in slot 1 and compiles to iload_1. this.marks compiles to aload_0, getfield marks."],
      ["Bytes", "Local variable names do not exist at runtime, only slot numbers (unless you compile with -g for debugging). So shadowing has zero runtime cost; it is purely a naming choice."],
      ["JVM", "badUpdate does iload_1, bipush 10, iadd, istore_1: it updates its own slot and then the frame is thrown away. Nothing ever touches the heap object."],
      ["Memory", "The field lives in the object on the heap; the local lives in the frame on the stack. Same name, two completely different memory locations."]
    ],
    rules: [
      "A local variable or parameter can hide a field of the same name.",
      "this.field always refers to the field, never the local.",
      "Two locals in the same method cannot share a name in overlapping scopes; only fields can be hidden."
    ],
    mistake: {
      bad: `void setMarks(int marks) {
    marks = marks;
}`,
      good: `void setMarks(int marks) {
    this.marks = marks;
}`,
      why: "The bad setter copies the parameter into itself. It compiles fine and does nothing, which makes it one of the hardest bugs to spot in a review."
    },
    tip: "If an interviewer shows a setter that 'does not work', look for a missing this. first. Then mention that IDEs flag 'assignment to itself' warnings for exactly this pattern.",
    check: {
      q: "A field count is 5. In a method, int count = 9; count++; What is the field count afterwards?",
      options: ["5", "6", "10", "Compile error"],
      answer: 0,
      why: "The local count hides the field, so count++ changes the local to 10. The field is never touched and stays 5."
    }
  },
  {
    id: "garbage-collection",
    title: "Garbage collection",
    icon: "🧹",
    hook: "Hostel cleaners clear the tables nobody is sitting at. Java's garbage collector clears objects nobody can reach any more.",
    remember: "GC is a lost-and-found clearance: objects no reference can reach get cleared away.",
    explain: [
      "In Java you create objects with new but you never delete them yourself. A background helper called the garbage collector (GC) finds objects that are no longer reachable and reuses their memory.",
      "Reachable means: starting from live roots such as local variables on thread stacks and static fields, you can follow references and arrive at the object. If no path exists, the object is garbage, even if it still points to other objects.",
      "You can make an object unreachable by setting its last reference to null, pointing the reference elsewhere, or letting a local variable go out of scope. System.gc() is only a polite request; the JVM may ignore it. Java has no destructors, and the old finalize() method is deprecated and should not be used."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "a", type: "Cup", val: "null" },
        { name: "b", type: "Cup", ref: "#3" },
        { name: "c", type: "Cup", val: "null" }
      ],
      heap: [
        { id: "#1", type: "Cup (unreachable)", fields: [["label", "\"cup-1\""]] },
        { id: "#2", type: "Cup (unreachable)", fields: [["label", "\"cup-2\""]] },
        { id: "#3", type: "Cup (live)", fields: [["label", "\"cup-3\""]] }
      ]
    },
    code: {
      file: "CupCollector",
      src: `class Cup {
    String label;

    Cup(String label) {
        this.label = label;
    }
}

public class CupCollector {
    public static void main(String[] args) {
        Cup a = new Cup("cup-1");
        Cup b = new Cup("cup-2");
        Cup c = a;

        a = null;
        System.out.println("cup-1 still reachable via c: " + c.label);

        c = null;
        System.out.println("cup-1 has no references now, eligible for GC");

        b = new Cup("cup-3");
        System.out.println("cup-2 replaced, eligible for GC; b holds " + b.label);

        for (int i = 0; i < 3; i++) {
            Cup temp = new Cup("temp-" + i);
            temp.label = temp.label.toUpperCase();
        }
        System.out.println("each loop temp is unreachable after its round");

        System.gc();
        System.out.println("System.gc() is only a request; the JVM decides");
    }
}`,
      output: `cup-1 still reachable via c: cup-1
cup-1 has no references now, eligible for GC
cup-2 replaced, eligible for GC; b holds cup-3
each loop temp is unreachable after its round
System.gc() is only a request; the JVM decides`
    },
    behind: [
      ["GC", "The collector starts from GC roots (locals in every thread's frames, static fields, a few JVM internals), marks everything it can reach, and treats the rest as free space. Cycles of objects that only point to each other are still collected."],
      ["Memory", "Most objects die young, like the loop temps. Java 21's default collector, G1, splits the heap into regions; new objects go to young regions, and survivors are copied out, so the dead ones cost nothing to remove."],
      ["Runtime", "System.gc() only suggests a collection. The JVM may run one, delay it, or ignore it entirely when started with -XX:+DisableExplicitGC."],
      ["JVM", "There are no destructors. finalize() is deprecated for removal because it ran late, unpredictably, or never. Files and connections should be closed with try-with-resources instead."]
    ],
    rules: [
      "An object becomes eligible for GC when no live reference chain reaches it.",
      "Eligible does not mean collected right now; timing is up to the JVM.",
      "Never rely on GC to close files or sockets; close them yourself."
    ],
    mistake: {
      bad: `for (Order o : orders) {
    process(o);
    System.gc();
}`,
      good: `for (Order o : orders) {
    process(o);
}`,
      why: "Calling System.gc() in a loop can trigger slow full collections again and again. The JVM already knows when memory is tight; let it decide."
    },
    tip: "When asked 'how do you force garbage collection?', the strong answer is 'you cannot force it, System.gc() is only a hint'. Then explain reachability from GC roots, which is what the interviewer really wants to hear.",
    check: {
      q: "Two objects reference each other, but no variable or static field points to either of them. What happens?",
      options: ["They live forever because they reference each other", "Both are eligible for GC", "Only one is collected", "The JVM throws an error"],
      answer: 1,
      why: "Java's GC uses reachability from roots, not reference counting. A cycle that no root can reach is garbage, so both can be collected."
    }
  },
  {
    id: "stack-class",
    title: "Putting it together: a Stack class",
    icon: "🍽️",
    hook: "At the hostel mess, the last plate washed goes on top of the pile and is the first one picked up. That pile is a stack.",
    remember: "A stack is bangles on a wrist: the last bangle on is the first one off.",
    explain: [
      "A stack is last in, first out (LIFO). push puts an item on top, pop takes the top item off. It is used everywhere: undo buttons, browser back, and the JVM's own method calls.",
      "This class combines everything in this topic: fields (an array and a top index), a parameterized constructor that sets the capacity, and methods that return values and check their inputs.",
      "The array and top are private, so outside code can only use push and pop. Nobody can secretly write into the middle of the array or set top to a nonsense value. Hiding data behind methods like this is called encapsulation."
    ],
    visual: {
      type: "cells",
      label: "TrayStack items",
      values: ["101", "201", "103"],
      hi: 1
    },
    code: {
      file: "TrayStackDemo",
      src: `class TrayStack {
    private int[] items;
    private int top = -1;

    TrayStack(int capacity) {
        items = new int[capacity];
    }

    boolean push(int value) {
        if (top == items.length - 1) {
            System.out.println("Stack full, cannot push " + value);
            return false;
        }
        items[++top] = value;
        return true;
    }

    int pop() {
        if (top < 0) {
            System.out.println("Stack empty");
            return -1;
        }
        return items[top--];
    }

    int size() {
        return top + 1;
    }
}

public class TrayStackDemo {
    public static void main(String[] args) {
        TrayStack trays = new TrayStack(3);
        trays.push(101);
        trays.push(102);
        trays.push(103);
        trays.push(104);
        System.out.println("Size: " + trays.size());
        System.out.println("Popped " + trays.pop());
        System.out.println("Popped " + trays.pop());
        trays.push(201);
        System.out.println("Popped " + trays.pop());
        System.out.println("Popped " + trays.pop());
        System.out.println("Popped " + trays.pop());
    }
}`,
      output: `Stack full, cannot push 104
Size: 3
Popped 103
Popped 102
Popped 201
Popped 101
Stack empty
Popped -1`
    },
    behind: [
      ["Memory", "trays points to a TrayStack object holding top and a reference to a separate int[] object. The array has its own header that stores length = 3, followed by three 4-byte ints."],
      ["javac", "private fields get the ACC_PRIVATE flag. Code in TrayStackDemo that writes trays.items is rejected at compile time with 'items has private access in TrayStack'."],
      ["JVM", "items[++top] = value loads the field with getfield, bumps top, and stores with iastore. Every iastore and iaload checks the index against length, so a bug here throws instead of corrupting memory."],
      ["Runtime", "pop does not erase the old value; it only moves top down. That is why 103 is still physically in slot 2 in the picture, but no method will ever return it again."]
    ],
    rules: [
      "Keep the internal array and index private; expose only meaningful operations.",
      "Check for full and empty before touching the array.",
      "items[++top] increments first then stores; items[top--] reads first then decrements."
    ],
    mistake: {
      bad: `class TrayStack {
    int[] items = new int[3];
    int top = -1;
}
trays.top = 7;`,
      good: `class TrayStack {
    private int[] items = new int[3];
    private int top = -1;
}`,
      why: "With default-access fields any code in the package can set top to 7, and the next push crashes. private makes push and pop the only way in, so the stack can never reach a broken state."
    },
    tip: "Interviewers love 'implement a stack'. Mention the overflow and underflow checks, say push and pop are O(1), and note that in real code you would use ArrayDeque, not the old Stack class.",
    check: {
      q: "Starting empty: push(1), push(2), pop(), push(3), pop(). What does the last pop() return?",
      options: ["1", "2", "3", "-1"],
      answer: 2,
      why: "After push 1, push 2, pop removes 2. push 3 puts 3 on top of 1, so the next pop returns 3."
    }
  }
];
