// In-depth lessons for topic 6, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "inheritance-basics",
    title: "Inheritance basics: extends and is-a",
    icon: "🧬",
    hook: "A Masala Chai is still a menu item: it has a name and a price like everything else at Campus Café, plus its own spice mix.",
    remember: "Use extends only if 'is-a' sounds right: a Mango Lassi is a Drink, never a Glass.",
    explain: [
      "Inheritance lets one class build on another. You write class Chai extends MenuItem and Chai automatically gets every field and method of MenuItem, then adds its own. MenuItem is the superclass (parent), Chai is the subclass (child).",
      "The test for using it is the word is-a. A Chai is a MenuItem, so extends makes sense. An Order is not a Customer, it has a customer, so that should be a field, not inheritance.",
      "Why bother? Common code lives in one place. Fix a bug in MenuItem.show() and every kind of item gets the fix. A Java class can extend only one class, which keeps the family tree simple and avoids confusion about whose code wins."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🍽️", t: "MenuItem", s: "name, price, show()",
        c: [
          { i: "☕", t: "Chai", s: "+ spice, brew()" },
          { i: "🥞", t: "Dosa", s: "+ filling, fold()" },
          { i: "🥤", t: "Shake", s: "+ size, blend()" }
        ]
      }
    },
    code: {
      file: "ChaiCounter",
      src: `class MenuItem {
    String name;
    int price;

    void show() {
        System.out.println(name + " - Rs." + price);
    }
}

class Chai extends MenuItem {
    String spice;

    void brew() {
        System.out.println("Brewing " + name + " with " + spice);
    }
}

public class ChaiCounter {
    public static void main(String[] args) {
        Chai c = new Chai();
        c.name = "Masala Chai";
        c.price = 20;
        c.spice = "ginger and cardamom";

        c.show();
        c.brew();
        System.out.println("Is a MenuItem? " + (c instanceof MenuItem));
        System.out.println("Parent class: " + Chai.class.getSuperclass().getSimpleName());
    }
}`,
      output: `Masala Chai - Rs.20
Brewing Masala Chai with ginger and cardamom
Is a MenuItem? true
Parent class: MenuItem`
    },
    behind: [
      ["javac", "Chai.class stores only what Chai declares (spice and brew) plus one entry saying its super_class is MenuItem. The inherited code is not copied, it is reused from MenuItem.class."],
      ["ClassLoader", "Before Chai can be used, the JVM must load and link its parent MenuItem (and MenuItem's parent Object). A class is never ready before its superclass."],
      ["Memory", "new Chai() makes ONE heap object. Its header points to class Chai, then come the fields: name and price from MenuItem first, spice from Chai after them."],
      ["JVM", "c.show() becomes invokevirtual Chai.show. Chai has no show of its own, so the lookup walks up to MenuItem and runs that code with this = the Chai object."]
    ],
    rules: [
      "A class extends at most one class. No extends means it quietly extends Object.",
      "Fields and methods are inherited; constructors are not.",
      "Use inheritance only when 'child is-a parent' sounds true out loud."
    ],
    mistake: {
      bad: `class Order extends Customer {
    int token;
}`,
      good: `class Order {
    Customer customer;
    int token;
}`,
      why: "An order is not a customer, it has one. Inheriting just to reuse fields drags in every Customer method too. Use a field (composition) for has-a relationships."
    },
    tip: "If asked 'inheritance vs composition', say: inheritance models is-a and shares code through a fixed parent; composition models has-a and is more flexible because you can swap the part. Mention 'prefer composition unless it is truly is-a' and you sound senior.",
    check: {
      q: "Which of these does a subclass NOT inherit from its superclass?",
      options: ["Public methods", "Protected fields", "Constructors", "Default-access methods (same package)"],
      answer: 2,
      why: "Constructors belong to one class only. A subclass gets the parent's fields and methods, but must write its own constructors (and can call the parent's with super)."
    }
  },
  {
    id: "member-access",
    title: "Member access and inheritance",
    icon: "🔐",
    hook: "Your metro card has a balance inside it, but you cannot scratch the card and edit the number. You can only tap in or top up.",
    remember: "Private fields pass down like a sealed locker: it exists, but only parent methods open it.",
    explain: [
      "A subclass inherits private fields too, in the sense that they physically exist inside the object. What it cannot do is touch them by name. private means 'only code written inside this class'.",
      "So the child uses the parent's public or default methods, like spend() and getBalance(), to work with that hidden data. The parent stays in charge of its own rules.",
      "Why is this good? The parent can promise 'balance never goes negative' and no subclass can break that promise by mistake. Encapsulation survives inheritance."
    ],
    visual: {
      type: "memory",
      stack: [{ name: "card", type: "MetroCard", ref: "#1" }],
      heap: [
        { id: "#1", type: "MetroCard", fields: [["balance (Wallet, private)", "20"], ["owner (Wallet)", "Priya"], ["rides (MetroCard)", "1"]] }
      ]
    },
    code: {
      file: "MetroGate",
      src: `class Wallet {
    private int balance;
    String owner;

    void topUp(int amount) {
        if (amount > 0) balance += amount;
    }

    boolean spend(int amount) {
        if (amount > balance) return false;
        balance -= amount;
        return true;
    }

    int getBalance() {
        return balance;
    }
}

class MetroCard extends Wallet {
    int rides;

    void tapIn(int fare) {
        // balance -= fare; would not compile: balance is private to Wallet
        if (spend(fare)) {
            rides++;
            System.out.println(owner + " tapped in, fare " + fare + ", left " + getBalance());
        } else {
            System.out.println(owner + " blocked, balance only " + getBalance());
        }
    }
}

public class MetroGate {
    public static void main(String[] args) {
        MetroCard card = new MetroCard();
        card.owner = "Priya";
        card.topUp(50);
        card.tapIn(30);
        card.tapIn(30);
        card.topUp(-100);
        System.out.println("Rides: " + card.rides + ", balance: " + card.getBalance());
    }
}`,
      output: `Priya tapped in, fare 30, left 20
Priya blocked, balance only 20
Rides: 1, balance: 20`
    },
    behind: [
      ["javac", "Writing balance inside MetroCard fails with 'balance has private access in Wallet'. The check is done against the ACC_PRIVATE flag on the field in Wallet.class."],
      ["Memory", "The MetroCard object still has 4 bytes reserved for balance, laid out with Wallet's fields before rides. Private hides the name, not the storage."],
      ["JVM", "spend() runs as Wallet code with this pointing to the MetroCard object, so its getfield/putfield on balance is legal. The access rule is about which class's code is running."],
      ["Runtime", "Even if someone hand-crafted bytecode that reads balance from MetroCard, linking would throw IllegalAccessError. The JVM enforces privacy, not just the compiler."]
    ],
    rules: [
      "private members exist in the child object but are only reachable through the parent's methods.",
      "Default (no keyword) members are visible to subclasses in the same package; protected adds subclasses in other packages.",
      "Keep fields private and expose behaviour, even in a class hierarchy."
    ],
    mistake: {
      bad: `class MetroCard extends Wallet {
    void tapIn(int fare) {
        balance -= fare;
    }
}`,
      good: `class MetroCard extends Wallet {
    void tapIn(int fare) {
        if (spend(fare)) rides++;
    }
}`,
      why: "balance is private to Wallet, so the first version does not compile. The fix goes through spend(), which also keeps the 'no negative balance' rule in one place."
    },
    tip: "A common trick question: 'Are private members inherited?' Answer carefully: they are part of the subclass object in memory, but not accessible by name in the subclass, so in the language sense they are not inherited. That nuance impresses interviewers.",
    check: {
      q: "Wallet has private int balance. Which line inside MetroCard compiles?",
      options: ["balance = 0;", "this.balance += 10;", "super.balance = 5;", "int b = getBalance();"],
      answer: 3,
      why: "All direct uses of balance, even with this or super, are blocked. Calling the inherited non-private method getBalance() is the allowed way in."
    }
  },
  {
    id: "superclass-reference",
    title: "A superclass reference to a subclass object",
    icon: "🏏",
    hook: "The team sheet lists Rohit as a Player. He is also the Captain, but the sheet only lets you do Player things with that line.",
    remember: "The variable's type is the remote: a basic remote cannot reach the smart TV's extra features.",
    explain: [
      "Because a Captain is a Player, Java lets you store a Captain object in a Player variable: Player p = cap; Nothing is copied or converted. Both variables point to the same object.",
      "But the compiler only knows the declared type of the variable. Through p you may call only what Player declares. The object can still set the field, yet p.setField() does not compile.",
      "This is what lets you write one method that accepts any Player, captain or not. When you really need the Captain abilities back, check with instanceof and use a Captain variable."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "cap", type: "Captain", ref: "#1" },
        { name: "p", type: "Player", ref: "#1" }
      ],
      heap: [{ id: "#1", type: "Captain", fields: [["name", "Rohit"], ["runs", "45"]] }]
    },
    code: {
      file: "TeamSheet",
      src: `class Player {
    String name;
    int runs;

    void bat(int r) {
        runs += r;
    }
}

class Captain extends Player {
    void setField() {
        System.out.println(name + " moves the slip fielder");
    }
}

public class TeamSheet {
    public static void main(String[] args) {
        Captain cap = new Captain();
        cap.name = "Rohit";
        Player p = cap;
        p.bat(45);
        System.out.println(p.name + " scored " + p.runs);
        // p.setField(); would not compile: Player has no setField()
        cap.setField();
        System.out.println("Same object? " + (p == cap));
        System.out.println("Real class: " + p.getClass().getSimpleName());
        if (p instanceof Captain c) {
            c.setField();
        }
    }
}`,
      output: `Rohit scored 45
Rohit moves the slip fielder
Same object? true
Real class: Captain
Rohit moves the slip fielder`
    },
    behind: [
      ["javac", "Player p = cap is a widening reference conversion. It is always safe, so javac emits no check at all, just aload and astore of the same address."],
      ["javac", "For p.setField() javac searches class Player only, finds nothing and reports 'cannot find symbol'. The member list comes from the declared type, never the object."],
      ["Memory", "Both stack slots hold the same address. The object's header still points to class Captain, which is why getClass() answers Captain."],
      ["JVM", "The pattern p instanceof Captain c compiles to instanceof plus checkcast. A plain cast (Captain) p on a non-captain would throw ClassCastException at runtime."]
    ],
    rules: [
      "Parent p = new Child(); is always allowed (upcasting).",
      "The declared type decides WHICH members you may use; the object decides what it really is.",
      "Downcast only after an instanceof check, ideally with a pattern variable."
    ],
    mistake: {
      bad: `Player p = new Player();
Captain c = (Captain) p;
c.setField();`,
      good: `Player p = new Player();
if (p instanceof Captain c) {
    c.setField();
}`,
      why: "The cast compiles because a Player variable could hold a Captain, but this object is a plain Player, so the JVM throws ClassCastException. Check first."
    },
    tip: "Say it in one line: 'the reference type decides what you can call, the object type decides which code runs'. The second half is dynamic dispatch, which you will see soon.",
    check: {
      q: "Given Player p = new Captain(); which line compiles?",
      options: ["p.setField();", "p.bat(10);", "Captain c = p;", "p = new Object();"],
      answer: 1,
      why: "bat is declared in Player, so it is visible through p. setField is Captain-only, Captain c = p needs a cast, and an Object is not a Player."
    }
  },
  {
    id: "super-constructor",
    title: "super() calls the superclass constructor",
    icon: "🏗️",
    hook: "Opening a UPI account: the bank first creates your basic account, only then links a UPI ID to it.",
    remember: "super(args) hands the parent its part of the form first; it must be line one.",
    explain: [
      "A subclass object contains the parent's fields, so the parent's constructor should set them up. super(args) inside the child constructor calls the matching parent constructor and hands it the values it needs.",
      "super(...) must be the very first statement. The parent part has to be ready before the child part builds on top of it, just like the base account before the UPI link.",
      "This keeps each class responsible for its own fields. UpiAccount does not need to know how Account validates a holder name; it just passes the name up."
    ],
    visual: {
      type: "seq",
      actors: ["main", "UpiAccount()", "Account()"],
      msgs: [
        ["main", "UpiAccount()", "new UpiAccount(...)"],
        ["UpiAccount()", "Account()", "super(holder, balance)"],
        ["Account()", "Account()", "set holder, balance"],
        ["Account()", "UpiAccount()", "parent part ready"],
        ["UpiAccount()", "UpiAccount()", "set upiId"],
        ["UpiAccount()", "main", "object ready"]
      ]
    },
    code: {
      file: "UpiSetup",
      src: `class Account {
    String holder;
    int balance;

    Account(String holder, int balance) {
        this.holder = holder;
        this.balance = balance;
        System.out.println("Account ready for " + holder);
    }
}

class UpiAccount extends Account {
    String upiId;

    UpiAccount(String holder, int balance, String upiId) {
        super(holder, balance);
        this.upiId = upiId;
        System.out.println("UPI linked: " + upiId);
    }
}

public class UpiSetup {
    public static void main(String[] args) {
        UpiAccount a = new UpiAccount("Kabir", 500, "kabir@okbank");
        System.out.println(a.holder + " | Rs." + a.balance + " | " + a.upiId);
    }
}`,
      output: `Account ready for Kabir
UPI linked: kabir@okbank
Kabir | Rs.500 | kabir@okbank`
    },
    behind: [
      ["JVM", "new UpiAccount first allocates the whole object (holder, balance and upiId) with default values null, 0, null. Only then are the constructors called to fill it."],
      ["javac", "super(holder, balance) compiles to aload_0, the two arguments, then invokespecial Account.<init>(Ljava/lang/String;I)V. invokespecial means 'call exactly this method, no dispatch'."],
      ["javac", "javac rejects any statement before super(...) in Java 21 with 'call to super must be first statement in constructor', so the parent part is never skipped."],
      ["Memory", "Both constructors work on the same object: this in Account() and this in UpiAccount() are the same address."]
    ],
    rules: [
      "super(...) must be the first statement of a constructor.",
      "A constructor has either super(...) or this(...) first, never both.",
      "If you write neither, javac inserts super() with no arguments."
    ],
    mistake: {
      bad: `UpiAccount(String holder, int balance, String upiId) {
    this.upiId = upiId;
}`,
      good: `UpiAccount(String holder, int balance, String upiId) {
    super(holder, balance);
    this.upiId = upiId;
}`,
      why: "Without super(...), javac inserts super() but Account has no no-argument constructor, so you get 'constructor Account cannot be applied to given types'."
    },
    tip: "Interviewers like 'can a constructor call both this() and super()?' No: both must be first and there is only one first line. this() chains within the class and eventually some constructor calls super().",
    check: {
      q: "Where must super(holder, balance) appear in a constructor?",
      options: ["Anywhere before the closing brace", "As the first statement", "As the last statement", "Only inside main"],
      answer: 1,
      why: "The parent part of the object must be initialised before the child touches it, so Java requires super(...) to be the first statement."
    }
  },
  {
    id: "super-member",
    title: "super.member: reaching the parent's version",
    icon: "🥟",
    hook: "The samosa stall improves the old menu line instead of rewriting it: 'Snack at Rs.30' plus '(2 pieces, with chutney)'.",
    remember: "super.show() is quoting your parent's speech, then adding your own lines.",
    explain: [
      "When a child overrides a method, the parent's version is still there. super.describe() calls it, so the child can add to the old behaviour instead of copy-pasting it.",
      "If a child declares a field with the same name as a parent field, the parent's field is hidden, not replaced. The object now has two label fields. super.label reaches the parent one.",
      "Field hiding is legal but confusing, so avoid it in real code. Method reuse through super.method() is the useful part and you will use it all the time."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "s", type: "Samosa", ref: "#1" },
        { name: "asSnack", type: "Snack", ref: "#1" }
      ],
      heap: [{ id: "#1", type: "Samosa", fields: [["label (Snack)", "Snack"], ["price (Snack)", "30"], ["label (Samosa)", "Samosa"]] }]
    },
    code: {
      file: "SnackShelf",
      src: `class Snack {
    String label = "Snack";
    int price = 30;

    String describe() {
        return label + " at Rs." + price;
    }
}

class Samosa extends Snack {
    String label = "Samosa";

    @Override
    String describe() {
        return super.describe() + " (2 pieces, with chutney)";
    }

    void labels() {
        System.out.println("this.label  = " + this.label);
        System.out.println("super.label = " + super.label);
    }
}

public class SnackShelf {
    public static void main(String[] args) {
        Samosa s = new Samosa();
        s.labels();
        System.out.println(s.describe());
        Snack asSnack = s;
        System.out.println("Field via Snack ref: " + asSnack.label);
    }
}`,
      output: `this.label  = Samosa
super.label = Snack
Snack at Rs.30 (2 pieces, with chutney)
Field via Snack ref: Snack`
    },
    behind: [
      ["javac", "super.describe() compiles to invokespecial Snack.describe. Unlike a normal call there is no runtime lookup, so it always runs the parent's code, never loops back to the child."],
      ["javac", "Fields are picked at compile time from the declared type: super.label is getfield Snack.label, this.label is getfield Samosa.label. That is why asSnack.label prints Snack."],
      ["Memory", "One object, two separate slots that both happen to be called label. Snack's describe() reads its own slot, which is why the description says Snack."],
      ["JVM", "Only methods are dispatched by the object's class. Fields never are, so hiding a field does not behave like overriding a method."]
    ],
    rules: [
      "super.method() calls the immediate parent's version, chosen at compile time.",
      "Fields are hidden, not overridden: the declared type picks which one you get.",
      "There is no super.super; you can reach only one level up."
    ],
    mistake: {
      bad: `@Override
String describe() {
    return describe() + " (2 pieces)";
}`,
      good: `@Override
String describe() {
    return super.describe() + " (2 pieces)";
}`,
      why: "Without super the method calls itself forever and the program dies with StackOverflowError. super. points the call at the parent's version."
    },
    tip: "If asked 'are fields polymorphic?', say no: methods are resolved by the object at runtime, fields by the reference type at compile time. Then show Snack x = new Samosa(); x.label printing Snack. Clear and concrete.",
    check: {
      q: "Snack x = new Samosa(); System.out.println(x.label); prints?",
      options: ["Samosa", "null", "Compile error", "Snack"],
      answer: 3,
      why: "Field access uses the declared type Snack, so it reads Snack's label slot, which holds \"Snack\"."
    }
  },
  {
    id: "multilevel",
    title: "Multilevel hierarchy",
    icon: "🪜",
    hook: "You are a person, then a student, then a hostel student. Each level adds something: a roll number, then a room number.",
    remember: "Multilevel inheritance is grandparent to parent to child: the child inherits from every level above.",
    explain: [
      "Inheritance can stack: HostelStudent extends Student, which extends Person, which extends Object. The bottom class gets everything from every level above it.",
      "Each class talks only to its direct parent. HostelStudent's constructor calls super(name, roll) on Student, and Student in turn calls super(name) on Person. Every level adds its own piece.",
      "Keep hierarchies shallow, two or three levels. Deep chains are hard to follow because a single method call might be answered by any level."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🌐", t: "Object", s: "toString, equals ...",
        c: [{
          i: "🧑", t: "Person", s: "name, intro()",
          c: [{
            i: "🎓", t: "Student", s: "+ roll",
            c: [
              { i: "🛏️", t: "HostelStudent", s: "+ room" },
              { i: "🚌", t: "DayScholar", s: "+ busRoute" }
            ]
          }]
        }]
      }
    },
    code: {
      file: "HostelRoll",
      src: `class Person {
    String name;

    Person(String name) {
        this.name = name;
    }

    String intro() {
        return "I am " + name;
    }
}

class Student extends Person {
    String roll;

    Student(String name, String roll) {
        super(name);
        this.roll = roll;
    }

    @Override
    String intro() {
        return super.intro() + ", roll " + roll;
    }
}

class HostelStudent extends Student {
    int room;

    HostelStudent(String name, String roll, int room) {
        super(name, roll);
        this.room = room;
    }

    @Override
    String intro() {
        return super.intro() + ", room " + room;
    }
}

public class HostelRoll {
    public static void main(String[] args) {
        HostelStudent h = new HostelStudent("Ananya", "CS21", 214);
        System.out.println(h.intro());
        Person p = h;
        System.out.println(p.name + " is a Person? " + (p instanceof Person));

        Class<?> k = h.getClass();
        StringBuilder chain = new StringBuilder(k.getSimpleName());
        while ((k = k.getSuperclass()) != null) {
            chain.append(" -> ").append(k.getSimpleName());
        }
        System.out.println(chain);
    }
}`,
      output: `I am Ananya, roll CS21, room 214
Ananya is a Person? true
HostelStudent -> Student -> Person -> Object`
    },
    behind: [
      ["ClassLoader", "Using HostelStudent loads Student, which needs Person, which needs Object. Loading walks up the chain so every parent is ready before the child."],
      ["Memory", "Still just one object: header, then name (Person), roll (Student), room (HostelStudent). Parent fields come first, so a Person reference can find name at the same offset."],
      ["javac", "Each super.intro() is an invokespecial to the direct parent: HostelStudent calls Student.intro, which calls Person.intro. The answer grows on the way back down."],
      ["JVM", "getSuperclass() just follows the parent pointer stored in each class's metadata, ending at Object whose parent is null."]
    ],
    rules: [
      "super always means the immediate parent.",
      "Every chain ends at Object.",
      "Prefer shallow hierarchies; move shared behaviour up only when every child truly needs it."
    ],
    mistake: {
      bad: `@Override
String intro() {
    return super.super.intro() + ", room " + room;
}`,
      good: `@Override
String intro() {
    return super.intro() + ", room " + room;
}`,
      why: "Java has no super.super. Skipping a level would let a class bypass its parent's rules, so you can only build on your direct parent."
    },
    tip: "Know the names: single, multilevel and hierarchical inheritance are allowed for classes; multiple inheritance of classes is not, but a class can implement many interfaces. That one-liner answers a very common question.",
    check: {
      q: "How many objects does new HostelStudent(\"Ananya\", \"CS21\", 214) create on the heap?",
      options: ["1", "3, one per class", "4, including Object", "2"],
      answer: 0,
      why: "Only one object is created. It contains the fields of all levels, and all three constructors run on that single object."
    }
  },
  {
    id: "constructor-order",
    title: "When constructors execute",
    icon: "🧱",
    hook: "Nobody paints the girls' hostel walls before the foundation is poured. Java builds objects in the same order: parent first.",
    remember: "Constructors run like stacking a tiffin: bottom box (Object) first, your class's box goes on last.",
    explain: [
      "When you write new GirlsHostel(), the GirlsHostel constructor is entered first, but its very first job is to call super(). That call climbs all the way up to Object before any body runs.",
      "So the bodies finish top-down: Building, then Hostel's field initialisers and body, then GirlsHostel. By the time a child's body runs, every parent part is ready to use.",
      "If you write no super(...) call, javac quietly adds super() for you. If the parent has no no-argument constructor, that hidden call fails, which surprises many beginners."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "🆕", t: "new GirlsHostel()", s: "memory zeroed" },
        { i: "⬆️", t: "GirlsHostel()", s: "first: super()" },
        { i: "⬆️", t: "Hostel()", s: "first: super()" },
        { i: "🧱", t: "Building() body", s: "runs first" },
        { i: "🛏️", t: "Hostel fields + body", s: "runs second" },
        { i: "🔑", t: "GirlsHostel body", s: "runs last" }
      ]
    },
    code: {
      file: "BuildOrder",
      src: `class Building {
    Building() {
        System.out.println("1. Building: foundation laid");
    }
}

class Hostel extends Building {
    int beds = report("2. Hostel field: beds counted", 120);

    Hostel() {
        System.out.println("3. Hostel: rooms numbered");
    }

    static int report(String msg, int value) {
        System.out.println(msg);
        return value;
    }
}

class GirlsHostel extends Hostel {
    GirlsHostel() {
        System.out.println("4. GirlsHostel: warden assigned");
    }
}

public class BuildOrder {
    public static void main(String[] args) {
        System.out.println("Creating hostel...");
        GirlsHostel g = new GirlsHostel();
        System.out.println("Done, beds = " + g.beds);
    }
}`,
      output: `Creating hostel...
1. Building: foundation laid
2. Hostel field: beds counted
3. Hostel: rooms numbered
4. GirlsHostel: warden assigned
Done, beds = 120`
    },
    behind: [
      ["javac", "None of these constructors mention super(), so javac inserts aload_0 + invokespecial Parent.<init>()V as the first instructions of each one."],
      ["javac", "Field initialisers like beds = report(...) are copied into every Hostel constructor right after the super() call and before the body. That is why line 2 prints between 1 and 3."],
      ["JVM", "The calls go bottom-up (GirlsHostel.<init> enters first) but each one immediately jumps to its parent, so the bodies complete top-down. Five frames deep at the moment Object() runs."],
      ["Memory", "The object exists with beds = 0 from the start. If Building() called an overridden method that read beds, it would see 0, because Hostel's initialiser has not run yet."]
    ],
    rules: [
      "Constructor bodies run from the top of the hierarchy down.",
      "No explicit super(...) or this(...) means javac adds super().",
      "Field initialisers run after super() returns and before the rest of the body."
    ],
    mistake: {
      bad: `class Building {
    Building(int floors) { }
}
class Hostel extends Building {
    Hostel() { }
}`,
      good: `class Building {
    Building(int floors) { }
}
class Hostel extends Building {
    Hostel() { super(3); }
}`,
      why: "Hostel() gets a hidden super(), but Building only has Building(int), so compilation fails. Call the parent constructor that actually exists."
    },
    tip: "Asked 'in what order do constructors run?', answer 'parent first, top-down', then add the detail most people miss: field initialisers of a class run after its super() and before its own constructor body.",
    check: {
      q: "If a class has no constructor at all, what does javac add?",
      options: ["Nothing", "A constructor that copies all parent fields", "A static block", "A public no-argument constructor that calls super()"],
      answer: 3,
      why: "This is the default constructor. It has the class's access level and contains only super(), which is why the parent needs a no-argument constructor."
    }
  },
  {
    id: "overriding",
    title: "Method overriding and its rules",
    icon: "🎫",
    hook: "A metro ticket costs Rs.40, a student ticket Rs.20. Same question, 'what is the fare?', but the student pass has its own answer.",
    remember: "Overriding rewrites the family recipe: same dish name and ingredients list, access never more restricted.",
    explain: [
      "Overriding means a subclass gives its own body for a method it inherited, keeping the same name and parameter list. When that method is called on a child object, the child's version runs.",
      "The rules protect anyone using a parent reference. The return type may be the same or a subclass (covariant). Access may stay the same or get wider, never narrower. You cannot throw new, broader checked exceptions.",
      "Put @Override on every override. It costs nothing, and if you misspell the name or change a parameter type the compiler tells you instead of silently creating a new method."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["Same name + parameters", "fare() matches fare() exactly"],
        ["Covariant return", "copy() may return StudentTicket instead of Ticket"],
        ["Access same or wider", "protected to public is fine, public to protected is not"],
        ["No broader checked exceptions", "callers of the parent must still be safe"],
        ["@Override", "compiler confirms you really override"],
        ["Cannot override", "private, static and final methods"]
      ]
    },
    code: {
      file: "FareRules",
      src: `class Ticket {
    int fare() {
        return 40;
    }

    Ticket copy() {
        return new Ticket();
    }

    protected String type() {
        return "Regular";
    }
}

class StudentTicket extends Ticket {
    @Override
    int fare() {
        return 20;
    }

    @Override
    StudentTicket copy() {
        return new StudentTicket();
    }

    @Override
    public String type() {
        return "Student";
    }

    int fare(int rides) {
        return fare() * rides;
    }
}

public class FareRules {
    public static void main(String[] args) {
        Ticket t = new StudentTicket();
        System.out.println(t.type() + " fare: " + t.fare());
        StudentTicket s = new StudentTicket().copy();
        System.out.println("Copy is " + s.type() + ", 5 rides cost " + s.fare(5));
        Ticket plain = new Ticket();
        System.out.println(plain.type() + " fare: " + plain.fare());
    }
}`,
      output: `Student fare: 20
Copy is Student, 5 rides cost 100
Regular fare: 40`
    },
    behind: [
      ["javac", "@Override makes javac search the parents for a method with the same signature. No match means a compile error, so typos are caught early."],
      ["javac", "The JVM matches methods by name AND full descriptor, including return type. For the covariant copy(), javac adds a hidden bridge method 'Ticket copy()' (flags ACC_BRIDGE, ACC_SYNTHETIC) that simply calls 'StudentTicket copy()'."],
      ["JVM", "StudentTicket's method table starts as a copy of Ticket's, then the slots for fare, copy and type are overwritten with StudentTicket's code."],
      ["javac", "fare(int) has a different parameter list, so it is an overload: a brand new method with its own slot, not a replacement."]
    ],
    rules: [
      "Same name and parameter types; return type same or a subtype.",
      "Access cannot be reduced; checked exceptions cannot be widened.",
      "private, static and final methods are never overridden."
    ],
    mistake: {
      bad: `class StudentTicket extends Ticket {
    String type() { return "Student"; }
}`,
      good: `class StudentTicket extends Ticket {
    @Override
    public String type() { return "Student"; }
}`,
      why: "Ticket.type() is protected and no modifier means package access, which is narrower. javac says 'attempting to assign weaker access privileges'."
    },
    tip: "Overloading vs overriding: overloading is same name, different parameters, chosen at compile time; overriding is same signature in a subclass, chosen at runtime. Mention the covariant return bridge method and you stand out.",
    check: {
      q: "Which is a valid override of protected Ticket copy() in a subclass?",
      options: ["Ticket copy(int n)", "private Ticket copy()", "static Ticket copy()", "public StudentTicket copy()"],
      answer: 3,
      why: "Same name and parameters, wider access and a covariant return type. The others change parameters (overload), shrink access, or make it static."
    }
  },
  {
    id: "dynamic-dispatch",
    title: "Dynamic method dispatch",
    icon: "🎯",
    hook: "At the café counter the cashier just says 'pay Rs.200'. Whether that means UPI, card plus fee or cash is decided by what you hand over at that moment.",
    remember: "Dynamic dispatch: runtime asks who is really at the crease, not whose name the scoreboard shows.",
    explain: [
      "When you call p.pay(200) and p is declared as Payment, the compiler only checks that Payment has a pay method. It does not decide which body runs.",
      "At runtime the JVM looks at the actual object p points to, finds its class and runs that class's version. The same line of code runs CardPayment.pay one time and UpiPayment.pay the next.",
      "This late decision is called dynamic dispatch, and it is the engine behind runtime polymorphism. The choice can depend on user input, a file or a network reply, things the compiler can never know."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📞", t: "p.pay(200)", s: "invokevirtual Payment.pay" },
        { i: "🔎", t: "Read object header", s: "class = CardPayment" },
        { i: "📋", t: "Method table", s: "slot for pay" },
        { i: "💳", t: "CardPayment.pay runs", s: "adds Rs.5 fee" }
      ]
    },
    code: {
      file: "PayDispatch",
      src: `class Payment {
    String pay(int amount) {
        return "Paid Rs." + amount;
    }
}

class UpiPayment extends Payment {
    @Override
    String pay(int amount) {
        return "UPI: Rs." + amount + ", no fee";
    }
}

class CardPayment extends Payment {
    @Override
    String pay(int amount) {
        return "Card: Rs." + (amount + 5) + " incl. Rs.5 fee";
    }
}

public class PayDispatch {
    public static void main(String[] args) {
        String[] choices = {"card", "upi", "cash"};
        for (String choice : choices) {
            Payment p;
            if (choice.equals("upi")) p = new UpiPayment();
            else if (choice.equals("card")) p = new CardPayment();
            else p = new Payment();
            System.out.println(choice + " -> " + p.pay(200));
        }
    }
}`,
      output: `card -> Card: Rs.205 incl. Rs.5 fee
upi -> UPI: Rs.200, no fee
cash -> Paid Rs.200`
    },
    behind: [
      ["javac", "The call compiles to a single instruction, invokevirtual Payment.pay:(I)Ljava/lang/String;. javac knows only the declared type Payment, the same bytecode serves all three loop rounds."],
      ["JVM", "Every class has a method table (vtable). pay sits at the same slot number in Payment, UpiPayment and CardPayment; each child's slot points at its own code."],
      ["Runtime", "invokevirtual reads the class pointer in the object's header, goes to that class's vtable, jumps to the pay slot. A couple of memory reads, so dispatch is cheap."],
      ["Runtime", "The JIT watches call sites. If one site only ever sees CardPayment it inlines that body behind a quick type check, making the virtual call as fast as a direct one."]
    ],
    rules: [
      "Which overridden method runs is decided by the object's class at runtime.",
      "Fields, static methods and private methods are bound at compile time.",
      "The declared type must still have the method, or it will not compile."
    ],
    mistake: {
      bad: `class Payment { static String mode() { return "Payment"; } }
class UpiPayment extends Payment { static String mode() { return "UPI"; } }
Payment p = new UpiPayment();
System.out.println(p.mode());`,
      good: `class Payment { String mode() { return "Payment"; } }
class UpiPayment extends Payment { @Override String mode() { return "UPI"; } }
Payment p = new UpiPayment();
System.out.println(p.mode());`,
      why: "Static methods are hidden, not overridden. The first prints Payment because invokestatic is fixed at compile time. Instance methods give the expected UPI."
    },
    tip: "If asked 'how does Java implement runtime polymorphism?', mention invokevirtual and the per-class method table (vtable), then say the JIT can inline monomorphic calls. Most candidates stop at 'it is decided at runtime'.",
    check: {
      q: "Payment p = new CardPayment(); p.pay(100); Which pay runs and when is that decided?",
      options: ["Payment.pay, at compile time", "CardPayment.pay, at compile time", "CardPayment.pay, at runtime", "Payment.pay, at runtime"],
      answer: 2,
      why: "javac only checks that Payment has pay. The JVM picks the body from the object's real class, CardPayment, when the call executes."
    }
  },
  {
    id: "why-overriding",
    title: "Why overriding: polymorphism in practice",
    icon: "🧾",
    hook: "One bill, many kinds of items: a dosa, a medium coffee, a large shake, a combo. The billing loop should not care which is which.",
    remember: "Polymorphism is one 'play' button: song, podcast or video, each plays in its own way.",
    explain: [
      "The power of overriding shows up when many different objects sit in one array of the parent type. The loop calls item.price() and each object answers in its own way.",
      "Beverage adds a size surcharge, Combo adds up its parts and takes 10 percent off, a plain item returns its base price. The loop has no if-else on types at all.",
      "Tomorrow you add a Dessert class with its own price(). The billing loop does not change, not even one line. Code that is open to new types but closed to edits is the real goal of polymorphism."
    ],
    visual: {
      type: "fan",
      from: { i: "🧾", t: "item.price()" },
      to: [
        { i: "🥞", t: "CafeItem", s: "base price" },
        { i: "☕", t: "Beverage", s: "base + size (S 0, M 10, L 20)" },
        { i: "🍱", t: "Combo", s: "sum of parts - 10%" }
      ]
    },
    code: {
      file: "CafeBill",
      src: `class CafeItem {
    String name;
    int base;

    CafeItem(String name, int base) {
        this.name = name;
        this.base = base;
    }

    double price() {
        return base;
    }
}

class Beverage extends CafeItem {
    char size;

    Beverage(String name, int base, char size) {
        super(name, base);
        this.size = size;
    }

    @Override
    double price() {
        int extra = size == 'L' ? 20 : size == 'M' ? 10 : 0;
        return base + extra;
    }
}

class Combo extends CafeItem {
    CafeItem[] parts;

    Combo(String name, CafeItem... parts) {
        super(name, 0);
        this.parts = parts;
    }

    @Override
    double price() {
        double sum = 0;
        for (CafeItem p : parts) sum += p.price();
        return sum * 0.9;
    }
}

public class CafeBill {
    public static void main(String[] args) {
        CafeItem dosa = new CafeItem("Masala Dosa", 60);
        CafeItem coffee = new Beverage("Filter Coffee", 25, 'M');
        CafeItem[] order = {
            dosa,
            coffee,
            new Beverage("Mango Shake", 70, 'L'),
            new Combo("Breakfast Combo", dosa, coffee)
        };
        double total = 0;
        for (CafeItem item : order) {
            System.out.printf("%-16s Rs.%.2f%n", item.name, item.price());
            total += item.price();
        }
        System.out.printf("%-16s Rs.%.2f%n", "TOTAL", total);
    }
}`,
      output: `Masala Dosa      Rs.60.00
Filter Coffee    Rs.35.00
Mango Shake      Rs.90.00
Breakfast Combo  Rs.85.50
TOTAL            Rs.270.50`
    },
    behind: [
      ["javac", "The loop body compiles to one invokevirtual CafeItem.price()D. Adding new subclasses later never changes this bytecode."],
      ["Memory", "order is a CafeItem[] holding four references. The array type is fixed, but each element points to an object whose header names a different class."],
      ["Runtime", "Combo.price() itself calls p.price() on its parts, so dispatch happens inside dispatch. Each part answers with its own rule: dosa 60, medium coffee 35."],
      ["Runtime", "This call site sees three receiver classes, so the JIT treats it as megamorphic and uses the vtable lookup instead of inlining one body."]
    ],
    rules: [
      "Store objects by their parent type and let each class answer for itself.",
      "Push type-specific logic into an overridden method, not an if-else chain.",
      "A new subtype should need zero edits in the code that uses the parent type."
    ],
    mistake: {
      bad: `for (CafeItem item : order) {
    if (item instanceof Beverage b) total += b.base + extra(b.size);
    else if (item instanceof Combo c) total += comboPrice(c);
    else total += item.base;
}`,
      good: `for (CafeItem item : order) {
    total += item.price();
}`,
      why: "The if-chain must be edited for every new item type and is easy to forget somewhere. With overriding, each class carries its own price rule."
    },
    tip: "When asked for a real example of polymorphism, do not just say 'Shape.draw()'. Describe a billing loop or payment modes, then say the magic words 'open for extension, closed for modification'.",
    check: {
      q: "You add class Dessert extends CafeItem with its own price(). What must change in the billing loop?",
      options: ["Add an instanceof check for Dessert", "Cast each item to Dessert", "Nothing, the loop already calls item.price()", "Make price() static"],
      answer: 2,
      why: "Dynamic dispatch will find Dessert.price() automatically for Dessert objects. That is exactly why overriding is worth it."
    }
  },
  {
    id: "abstract-classes",
    title: "Abstract classes",
    icon: "📐",
    hook: "'Shape' alone cannot have an area. Only a real round table or a rectangular one can, but every shape must be able to tell you its area.",
    remember: "An abstract class is 'vehicle': nobody buys just a vehicle, only a scooter or bus.",
    explain: [
      "Some parent classes are ideas, not real things. Mark them abstract. You can never write new Shape(), but you can have Shape variables pointing to circles and rectangles.",
      "An abstract method has no body, only a promise: every concrete child must provide area(). The parent can still have normal fields, constructors and fully written methods like print() that use area().",
      "Why not leave area() returning 0? Because then a child that forgets to override it would silently give wrong answers. abstract turns 'forgot' into a compile error."
    ],
    visual: {
      type: "tree",
      root: {
        i: "📐", t: "abstract Shape", s: "name, print(), abstract area()",
        c: [
          { i: "⭕", t: "Circle", s: "area = PI x r x r" },
          { i: "▭", t: "Rect", s: "area = w x h" }
        ]
      }
    },
    code: {
      file: "ShapeArea",
      src: `abstract class Shape {
    String name;

    Shape(String name) {
        this.name = name;
        System.out.println("Shape constructor for " + name);
    }

    abstract double area();

    void print() {
        System.out.printf("%s area = %.2f%n", name, area());
    }
}

class Circle extends Shape {
    double r;

    Circle(double r) {
        super("Circle");
        this.r = r;
    }

    @Override
    double area() {
        return Math.PI * r * r;
    }
}

class Rect extends Shape {
    double w, h;

    Rect(double w, double h) {
        super("Rectangle");
        this.w = w;
        this.h = h;
    }

    @Override
    double area() {
        return w * h;
    }
}

public class ShapeArea {
    public static void main(String[] args) {
        Shape[] tables = { new Circle(7), new Rect(4, 2.5) };
        for (Shape s : tables) s.print();
        // new Shape("blob"); would not compile: Shape is abstract
    }
}`,
      output: `Shape constructor for Circle
Shape constructor for Rectangle
Circle area = 153.94
Rectangle area = 10.00`
    },
    behind: [
      ["javac", "Shape.class gets the ACC_ABSTRACT flag. area() is stored with ACC_ABSTRACT and no Code attribute at all, there is literally no body in the file."],
      ["javac", "javac refuses new Shape(...) and refuses any non-abstract child that does not implement area(), listing exactly which method is missing."],
      ["JVM", "Shape still has a real <init> constructor. new Circle(7) calls it through invokespecial, which is how name gets set. Abstract does not mean 'no constructor'."],
      ["Runtime", "print() calls area() with invokevirtual. The vtable slot for area in Circle points at Circle's code; in Shape the slot is empty, which is fine because no pure Shape object can exist."]
    ],
    rules: [
      "An abstract class cannot be instantiated, but can have constructors, fields and concrete methods.",
      "Any class with an abstract method must itself be abstract.",
      "A concrete subclass must implement every inherited abstract method."
    ],
    mistake: {
      bad: `class Square extends Shape {
    Square() { super("Square"); }
}`,
      good: `class Square extends Shape {
    double side = 3;
    Square() { super("Square"); }
    @Override double area() { return side * side; }
}`,
      why: "Square is not abstract and does not override area(), so javac rejects it. Either implement area() or declare Square abstract too."
    },
    tip: "'Why have a constructor in a class you cannot instantiate?' Answer: it initialises the shared fields of every subclass object, and it runs through super(). Then mention the template method pattern: print() is fixed, area() is the step children fill in.",
    check: {
      q: "Can an abstract class have a constructor?",
      options: ["Yes, it runs when a subclass object is created", "No, it can never be instantiated", "Only a private one", "Only if all its methods are abstract"],
      answer: 0,
      why: "The constructor runs as part of building every subclass object, via super(...). It just cannot be used with new directly."
    }
  },
  {
    id: "final-inheritance",
    title: "final with inheritance",
    icon: "🔒",
    hook: "The exam is always out of 100. No department gets to quietly change that to 1000, so the rule is locked.",
    remember: "final class: a sealed recipe, no spin-offs. final method: a step no child can change.",
    explain: [
      "final on a method means no subclass may override it. Use it when the behaviour is a promise, like maxMarks() or a security check, that must stay the same for every child.",
      "final on a class means nobody may extend it at all. String, Integer and other wrapper classes are final, so no one can create a fake String that changes its characters after being checked.",
      "There is a safety bonus too. A constructor that calls an overridable method can run child code before the child is ready. Making such methods final (or private) closes that hole."
    ],
    visual: {
      type: "compare",
      left: { i: "🔏", t: "final method", items: ["cannot be overridden", "class can still be extended", "safe to call from a constructor", "JIT may inline it directly"] },
      right: { i: "🏛️", t: "final class", items: ["cannot be extended at all", "all its methods are effectively final", "examples: String, Integer, Math", "protects immutability"] }
    },
    code: {
      file: "FinalRules",
      src: `import java.lang.reflect.Modifier;

class Exam {
    final int maxMarks() {
        return 100;
    }

    String grade(int marks) {
        return marks >= 40 ? "Pass" : "Fail";
    }
}

class HonoursExam extends Exam {
    @Override
    String grade(int marks) {
        return marks >= 60 ? "Pass" : "Fail";
    }
    // int maxMarks() { return 1000; } would not compile: maxMarks is final
}

final class HallTicket {
    final String roll;

    HallTicket(String roll) {
        this.roll = roll;
    }
}

public class FinalRules {
    public static void main(String[] args) throws Exception {
        Exam e = new HonoursExam();
        System.out.println("55 of " + e.maxMarks() + " -> " + e.grade(55));
        HallTicket t = new HallTicket("CS21-042");
        System.out.println("Ticket " + t.roll);
        System.out.println("String is final? " + Modifier.isFinal(String.class.getModifiers()));
        System.out.println("maxMarks is final? " + Modifier.isFinal(Exam.class.getDeclaredMethod("maxMarks").getModifiers()));
    }
}`,
      output: `55 of 100 -> Fail
Ticket CS21-042
String is final? true
maxMarks is final? true`
    },
    behind: [
      ["javac", "final sets the ACC_FINAL flag on the method or class. Overriding it gives 'maxMarks() in HonoursExam cannot override maxMarks() in Exam; overridden method is final'."],
      ["ClassLoader", "The JVM checks again when loading: a class file that extends a final class, or overrides a final method, is rejected with a VerifyError or IncompatibleClassChangeError."],
      ["Runtime", "Because a final method can never be replaced, the JIT can inline it at every call site without a type guard. Modern JITs inline many non-final methods too, so use final for design, not speed."],
      ["Memory", "String being final is what makes the string pool safe: every \"CS21\" literal can share one object because no subclass could ever mutate it."]
    ],
    rules: [
      "final method: cannot be overridden. final class: cannot be extended.",
      "An abstract method can never be final, the two contradict each other.",
      "Methods called from a constructor should be final or private."
    ],
    mistake: {
      bad: `class Exam {
    Exam() { System.out.println("Max: " + maxMarks()); }
    int maxMarks() { return 100; }
}`,
      good: `class Exam {
    Exam() { System.out.println("Max: " + maxMarks()); }
    final int maxMarks() { return 100; }
}`,
      why: "In the first version a subclass can override maxMarks() to read its own field, which is still 0 while Exam() runs. Making it final guarantees the constructor calls known code."
    },
    tip: "'Why is String final?' is a classic. Answer: immutability can only be guaranteed if no subclass exists; that makes strings safe as HashMap keys, in the string pool, for class names and for security checks.",
    check: {
      q: "Which declaration does NOT compile?",
      options: ["final class A { }", "abstract final void run();", "final void run() { }", "class B { final int x = 1; }"],
      answer: 1,
      why: "abstract means 'a child must override this' and final means 'no child may override this'. Together they make no sense, so javac rejects the combination."
    }
  },
  {
    id: "var-inheritance",
    title: "var and inheritance",
    icon: "🧊",
    hook: "Order 'the usual' and you get exactly the usual: var picks the precise type you wrote on the right side, not a wider family.",
    remember: "var copies the exact label on the box you packed: new Dog() gives Dog, not Animal.",
    explain: [
      "var lets the compiler infer a local variable's type from its initialiser. With var a = new ColdCoffee(); the type of a is ColdCoffee, the exact class, not its parent Drink.",
      "That matters with inheritance. Drink b = new ColdCoffee(); deliberately widens to Drink, so b can only use Drink methods but can later hold any drink. a can use ColdCoffee extras but can only ever hold ColdCoffee objects.",
      "So when you want a parent-type variable, write the type yourself. var is about less typing, never about dynamic typing: the type is fixed at compile time."
    ],
    visual: {
      type: "compare",
      left: { i: "🧊", t: "var a = new ColdCoffee();", items: ["static type: ColdCoffee", "a.iceCubes() works", "a = new Drink(); fails", "chosen by the compiler"] },
      right: { i: "🥤", t: "Drink b = new ColdCoffee();", items: ["static type: Drink", "b.iceCubes() fails", "b = new Drink(); works", "chosen by you"] }
    },
    code: {
      file: "VarTypes",
      src: `import java.util.ArrayList;

class Drink {
    String name() {
        return "Drink";
    }
}

class ColdCoffee extends Drink {
    @Override
    String name() {
        return "Cold Coffee";
    }

    int iceCubes() {
        return 4;
    }
}

public class VarTypes {
    public static void main(String[] args) {
        var a = new ColdCoffee();
        Drink b = new ColdCoffee();
        System.out.println(a.name() + ", ice " + a.iceCubes());
        System.out.println(b.name());
        // b.iceCubes(); would not compile: b is declared as Drink

        var c = (Drink) new ColdCoffee();
        System.out.println("c is a Drink variable, still says: " + c.name());

        var list = new ArrayList<Drink>();
        list.add(a);
        list.add(b);
        list.add(new Drink());
        System.out.println("list holds " + list.size() + " drinks");
    }
}`,
      output: `Cold Coffee, ice 4
Cold Coffee
c is a Drink variable, still says: Cold Coffee
list holds 3 drinks`
    },
    behind: [
      ["javac", "var is resolved entirely by javac: it takes the static type of the initialiser expression, here ColdCoffee. The cast in var c = (Drink) ... makes that expression's type Drink."],
      ["Bytes", "The class file has no trace of var. The LocalVariableTable simply records a as ColdCoffee, exactly as if you had typed it."],
      ["JVM", "a.name() and b.name() both become invokevirtual and both dispatch to ColdCoffee.name(). var changes what compiles, not which code runs."],
      ["javac", "var is a reserved type name, not a keyword, so old code with a variable called var still compiles. It works only for locals with an initialiser."]
    ],
    rules: [
      "var takes the exact static type of the initialiser, usually the child class.",
      "Write the parent type explicitly when you want a wider variable.",
      "var needs an initialiser and works only for local variables."
    ],
    mistake: {
      bad: `var d = new ColdCoffee();
d = new Drink();`,
      good: `Drink d = new ColdCoffee();
d = new Drink();`,
      why: "d was inferred as ColdCoffee, and a plain Drink is not a ColdCoffee, so the reassignment fails with 'incompatible types'. Declare Drink if the variable must hold any drink."
    },
    tip: "If asked 'does var make Java dynamically typed?', say no: the type is inferred once at compile time and never changes. Then give the inheritance example: var infers the subclass, not the interface or parent.",
    check: {
      q: "var x = new ColdCoffee(); What is the static type of x?",
      options: ["Drink", "Object", "ColdCoffee", "Decided again at every assignment"],
      answer: 2,
      why: "var copies the initialiser's type exactly, so x is ColdCoffee for the rest of its scope."
    }
  },
  {
    id: "object-class",
    title: "The Object class",
    icon: "🌐",
    hook: "Every student has a roll number, every UPI user has an ID. Every Java object has a few basic abilities too, because they all come from Object.",
    remember: "Object is the family's first ancestor: every class inherits toString(), equals() and hashCode() from it.",
    explain: [
      "If a class does not say extends, it extends java.lang.Object. So every object, from your Token to a String, has toString(), equals(), hashCode() and getClass().",
      "The defaults are basic. toString() prints the class name and an unpredictable hex number, equals() just checks if both references point to the same object. Override them to give your class real meaning.",
      "equals and hashCode are a pair. HashSet and HashMap first use hashCode to pick a bucket, then equals to confirm. If two equal tokens have different hash codes, the set treats them as different and duplicates sneak in."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["toString()", "text form; default is ClassName@hex"],
        ["equals(Object)", "default: same object, like =="],
        ["hashCode()", "bucket number for HashMap and HashSet"],
        ["getClass()", "the runtime class; final, cannot override"],
        ["clone()", "protected; copies an object"],
        ["wait / notify", "thread coordination on a lock"]
      ]
    },
    code: {
      file: "TokenObject",
      src: `import java.util.HashSet;
import java.util.Objects;

class Token {
    final int number;
    final String counter;

    Token(int number, String counter) {
        this.number = number;
        this.counter = counter;
    }

    @Override
    public String toString() {
        return "Token#" + number + "@" + counter;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Token t)) return false;
        return number == t.number && counter.equals(t.counter);
    }

    @Override
    public int hashCode() {
        return Objects.hash(number, counter);
    }
}

public class TokenObject {
    public static void main(String[] args) {
        Token a = new Token(101, "Dosa");
        Token b = new Token(101, "Dosa");
        Object o = a;
        System.out.println(o);
        System.out.println("a == b      : " + (a == b));
        System.out.println("a.equals(b) : " + a.equals(b));
        System.out.println("same hash   : " + (a.hashCode() == b.hashCode()));
        var set = new HashSet<Token>();
        set.add(a);
        set.add(b);
        System.out.println("set size    : " + set.size());
        System.out.println("class       : " + o.getClass().getName());
        System.out.println("parent      : " + Token.class.getSuperclass().getName());
    }
}`,
      output: `Token#101@Dosa
a == b      : false
a.equals(b) : true
same hash   : true
set size    : 1
class       : Token
parent      : java.lang.Object`
    },
    behind: [
      ["javac", "class Token has no extends, so javac writes java/lang/Object as its super_class and its constructor starts with invokespecial Object.<init>."],
      ["JVM", "Object's methods occupy the first slots of every vtable, so println(o) can always call toString() through invokevirtual and land on Token's override."],
      ["Memory", "Every object header has a class pointer (read by getClass) and a mark word. The default identity hashCode is generated once and cached in that mark word, which is why it looks random."],
      ["Runtime", "set.add(b) computes b.hashCode(), finds a's bucket, calls equals, gets true and does not add. Size stays 1."]
    ],
    rules: [
      "Every class directly or indirectly extends Object.",
      "Override equals and hashCode together, using the same fields.",
      "equals must take Object as the parameter, not your own class."
    ],
    mistake: {
      bad: `public boolean equals(Token t) {
    return number == t.number;
}`,
      good: `@Override
public boolean equals(Object o) {
    return o instanceof Token t && number == t.number;
}`,
      why: "equals(Token) is an overload, not an override, so HashSet (which calls equals(Object)) never uses it. @Override would have flagged the mistake instantly."
    },
    tip: "State the contract: if a.equals(b) then a.hashCode() == b.hashCode(), but equal hash codes do not imply equal objects. Add that records generate both for you, and you sound current with Java 21.",
    check: {
      q: "You override equals() but not hashCode(). What breaks?",
      options: ["Nothing", "Compile error", "Equal objects may land in different HashSet buckets, so duplicates appear", "toString() stops working"],
      answer: 2,
      why: "HashSet looks only in the bucket picked by hashCode. Two equal tokens with different identity hashes go to different buckets and equals is never even asked."
    }
  }
];
