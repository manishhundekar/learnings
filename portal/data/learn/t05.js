// In-depth lessons for topic 5, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "method-overloading",
    title: "Overloading methods",
    icon: "🎛️",
    hook: "At the café you can pay with cash, a UPI ID, or a card. It is all called 'pay', but the counter handles each one differently. That is overloading.",
    remember: "Same dish name, different plates: Java picks the version whose parameter list matches your order.",
    explain: [
      "Overloading means several methods in one class share a name but differ in their parameter list: number of parameters, their types, or their order. The return type alone does not count.",
      "javac picks the version at compile time by looking at the arguments. It tries in three phases: first exact match or simple widening (byte to int, int to long, float to double), then boxing (int to Integer), and only last varargs (int...). The first phase that finds a match wins.",
      "That is why tip(5) below picks tip(long) over tip(Integer): widening is found in phase one, before boxing is even considered. Knowing this order turns 'which one runs?' puzzles into easy marks."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "1️⃣", t: "Exact or widening", s: "int -> long -> double" },
        { i: "2️⃣", t: "Boxing / unboxing", s: "int -> Integer -> Object" },
        { i: "3️⃣", t: "Varargs", s: "int... as last resort" },
        { i: "🏁", t: "Most specific wins", s: "else ambiguous error" }
      ]
    },
    code: {
      file: "OverloadPicker",
      src: `public class OverloadPicker {
    static void pay(int amount) { System.out.println("pay(int) " + amount); }
    static void pay(double amount) { System.out.println("pay(double) " + amount); }
    static void pay(String upiId, int amount) { System.out.println("pay(String, int) " + upiId + " " + amount); }

    static void tip(long amount) { System.out.println("tip(long) " + amount); }
    static void tip(Integer amount) { System.out.println("tip(Integer) " + amount); }

    static void split(Object amount) { System.out.println("split(Object) " + amount); }
    static void split(int... amounts) { System.out.println("split(int...) " + amounts.length + " values"); }

    public static void main(String[] args) {
        byte small = 10;
        pay(50);
        pay(small);
        pay(12.5f);
        pay("chai@upi", 20);
        tip(5);
        split(5);
        split(1, 2, 3);
    }
}`,
      output: `pay(int) 50
pay(int) 10
pay(double) 12.5
pay(String, int) chai@upi 20
tip(long) 5
split(Object) 5
split(int...) 3 values`
    },
    behind: [
      ["javac", "Overload resolution happens fully at compile time. The chosen signature is written into the call instruction, for example invokestatic pay:(I)V or pay:(D)V. The JVM never re-decides."],
      ["Bytes", "pay(12.5f) gets an extra f2d instruction to widen the float. tip(5) becomes iconst_5, i2l, then a call to tip:(J)V. split(5) first calls Integer.valueOf to box, then split:(Ljava/lang/Object;)V."],
      ["JVM", "In the class file each overload is a separate method, told apart by its descriptor. To the JVM, pay(int) and pay(double) are as different as two methods with different names."],
      ["Runtime", "Because the choice is frozen at compile time, overloading is called static (compile-time) polymorphism. Overriding, coming later with inheritance, is decided at runtime."]
    ],
    rules: [
      "Overloads must differ in parameter number, types or order.",
      "Return type alone cannot distinguish overloads.",
      "Resolution order: exact/widening, then boxing, then varargs."
    ],
    mistake: {
      bad: `int total() { return 60; }
double total() { return 60.0; }`,
      good: `int total() { return 60; }
double total(double discount) { return 60 - discount; }`,
      why: "A call like total(); does not say which return type it wants, so javac reports 'method total() is already defined'. Change the parameters, not just the return type."
    },
    tip: "When asked about overloading, mention the three phases (widening, boxing, varargs). Then add that it is resolved by javac from the static types of the arguments, which is why it is called compile-time polymorphism.",
    check: {
      q: "With only tip(long x) and tip(Integer x) defined, which runs for tip(5)?",
      options: ["tip(Integer)", "tip(long)", "Compile error: ambiguous", "Whichever is written first"],
      answer: 1,
      why: "Phase one allows widening but not boxing. int to long is widening, so tip(long) is found first and boxing to Integer is never tried."
    }
  },
  {
    id: "constructor-overloading",
    title: "Overloading constructors and this(...)",
    icon: "☕",
    hook: "'One chai' at the stall means regular size, normal sugar, dine-in. You only say extra details when you want something different. Overloaded constructors work the same way.",
    remember: "Short constructors are speed-dial buttons: this(...) dials the full constructor, always as the first line.",
    explain: [
      "A class can have several constructors with different parameter lists. Callers pick the one that matches how much they know: new Chai(), new Chai(\"Large\") or the full new Chai(\"Cutting\", 0, true).",
      "Copying the same field-setting lines into every constructor is risky; fix a bug in one and you forget the others. Instead, the shorter constructors call the full one using this(...), passing sensible defaults.",
      "this(...) must be the very first statement in the constructor. It does not create another object; it just runs another constructor on the same object being built."
    ],
    visual: {
      type: "stack",
      label: "Frames during new Chai()",
      frames: ["main", "Chai.<init>()", "Chai.<init>(String)", "Chai.<init>(String, int, boolean)", "Object.<init>()"]
    },
    code: {
      file: "ChaiCounter",
      src: `class Chai {
    String size;
    int sugar;
    boolean takeaway;

    Chai(String size, int sugar, boolean takeaway) {
        this.size = size;
        this.sugar = sugar;
        this.takeaway = takeaway;
        System.out.println("  full constructor ran");
    }

    Chai(String size) {
        this(size, 1, false);
    }

    Chai() {
        this("Regular");
    }

    public String toString() {
        return size + " chai, sugar " + sugar + (takeaway ? ", takeaway" : ", dine-in");
    }
}

public class ChaiCounter {
    public static void main(String[] args) {
        System.out.println("Order 1:");
        Chai a = new Chai();
        System.out.println(a);

        System.out.println("Order 2:");
        Chai b = new Chai("Large");
        System.out.println(b);

        System.out.println("Order 3:");
        Chai c = new Chai("Cutting", 0, true);
        System.out.println(c);
    }
}`,
      output: `Order 1:
  full constructor ran
Regular chai, sugar 1, dine-in
Order 2:
  full constructor ran
Large chai, sugar 1, dine-in
Order 3:
  full constructor ran
Cutting chai, sugar 0, takeaway`
    },
    behind: [
      ["javac", "Each constructor becomes its own <init> method with a different descriptor: ()V, (Ljava/lang/String;)V and (Ljava/lang/String;IZ)V. this(...) compiles to aload_0 plus invokespecial on another <init> of the same class."],
      ["javac", "The automatic super() call is inserted only into the constructor that does not start with this(...). So Object.<init> still runs exactly once. javac also rejects loops like A() calling B() calling A()."],
      ["JVM", "There is one new instruction, so one object. The three <init> frames are stacked on top of each other, all with the same reference in slot 0, and unwind in reverse."],
      ["Memory", "The object's fields are zeroed once at allocation. Only the full constructor writes them, so there is exactly one place where Chai's fields are set."]
    ],
    rules: [
      "this(...) must be the first statement of a constructor.",
      "A constructor can call either this(...) or super(...) first, never both.",
      "Put the real work in one full constructor; let the others delegate to it."
    ],
    mistake: {
      bad: `Chai() {
    System.out.println("making");
    this("Regular");
}`,
      good: `Chai() {
    this("Regular");
    System.out.println("making");
}`,
      why: "In Java 21 a call to this(...) anywhere except the first line is a compile error: 'call to this must be first statement in constructor'. The object must be fully set up before other code runs."
    },
    tip: "Call this pattern 'constructor chaining' or 'telescoping constructors' in interviews. Then add that with many optional fields, a builder is cleaner than five overloaded constructors.",
    check: {
      q: "How many objects does new Chai() create in this program?",
      options: ["1", "2", "3", "4"],
      answer: 0,
      why: "Only the new instruction allocates. The this(...) calls run more constructors on the same object, they never allocate new ones."
    }
  },
  {
    id: "objects-as-parameters",
    title: "Using objects as parameters",
    icon: "🎫",
    hook: "Two metro tickets from Majestic to Indiranagar for ₹35 are different pieces of paper, but they are the same trip. To check that, you compare what is written on them.",
    remember: "== asks 'same ticket?'; equals() asks 'do both tickets show the same trip?'",
    explain: [
      "A method can take an object as a parameter, exactly like an int. sameTrip(MetroTicket other) receives a reference to another ticket and can read its fields.",
      "This lets an object compare itself with another one. == only tells you whether two references point to the same object. A method like sameTrip checks whether the contents match, which is usually what you actually want.",
      "Inside the method you have two objects at once: this (the one the method was called on) and other (the one passed in). Always guard against other being null before you use it."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "t1 (main)", type: "MetroTicket", ref: "#1" },
        { name: "t2 (main)", type: "MetroTicket", ref: "#2" },
        { name: "this (sameTrip)", type: "MetroTicket", ref: "#1" },
        { name: "other (sameTrip)", type: "MetroTicket", ref: "#2" }
      ],
      heap: [
        { id: "#1", type: "MetroTicket", fields: [["from", "\"Majestic\""], ["to", "\"Indiranagar\""], ["fare", "35"]] },
        { id: "#2", type: "MetroTicket", fields: [["from", "\"Majestic\""], ["to", "\"Indiranagar\""], ["fare", "35"]] }
      ]
    },
    code: {
      file: "TicketCompare",
      src: `class MetroTicket {
    private String from;
    private String to;
    private int fare;

    MetroTicket(String from, String to, int fare) {
        this.from = from;
        this.to = to;
        this.fare = fare;
    }

    boolean sameTrip(MetroTicket other) {
        if (other == null) return false;
        return from.equals(other.from) && to.equals(other.to) && fare == other.fare;
    }

    boolean cheaperThan(MetroTicket other) {
        return fare < other.fare;
    }
}

public class TicketCompare {
    public static void main(String[] args) {
        MetroTicket t1 = new MetroTicket("Majestic", "Indiranagar", 35);
        MetroTicket t2 = new MetroTicket("Majestic", "Indiranagar", 35);
        MetroTicket t3 = new MetroTicket("Majestic", "Whitefield", 60);

        System.out.println("t1 == t2 ? " + (t1 == t2));
        System.out.println("t1.sameTrip(t2) ? " + t1.sameTrip(t2));
        System.out.println("t1.sameTrip(t3) ? " + t1.sameTrip(t3));
        System.out.println("t1 cheaper than t3 ? " + t1.cheaperThan(t3));
        System.out.println("t1.sameTrip(null) ? " + t1.sameTrip(null));
    }
}`,
      output: `t1 == t2 ? false
t1.sameTrip(t2) ? true
t1.sameTrip(t3) ? false
t1 cheaper than t3 ? true
t1.sameTrip(null) ? false`
    },
    behind: [
      ["javac", "sameTrip gets the descriptor (LMetroTicket;)Z. javac allows other.fare even though fare is private, because private means 'private to the class', not 'private to the object'."],
      ["JVM", "Calling t1.sameTrip(t2) copies two references into the new frame: t1 into slot 0 (this) and t2 into slot 1 (other). No ticket object is copied."],
      ["Memory", "Both tickets stay where they are on the heap. The method just follows two arrows and reads fields with getfield on each."],
      ["Runtime", "from.equals(other.from) compares the characters of the strings. With == instead, it would only work by luck when both strings come from the same pooled literal."]
    ],
    rules: [
      "Objects are passed as references; the method reads the caller's actual object.",
      "Check the parameter for null before calling methods on it.",
      "Code in a class can read private fields of any object of the same class."
    ],
    mistake: {
      bad: `return from == other.from && to == other.to;`,
      good: `return from.equals(other.from) && to.equals(other.to);`,
      why: "== on Strings compares addresses. Two equal strings built at runtime (for example read from a file) are different objects, so == would wrongly say false."
    },
    tip: "A classic question: 'can a method access private fields of another object?'. Answer yes, if it is the same class, because access control in Java is per class. This is exactly how equals methods are written.",
    check: {
      q: "Inside t1.sameTrip(t2), what does this refer to?",
      options: ["t2", "t1", "The MetroTicket class", "A copy of t1"],
      answer: 1,
      why: "this is the object before the dot, t1. t2 arrives as the parameter other. Neither is copied; both are references."
    }
  },
  {
    id: "pass-by-value",
    title: "Argument passing: always pass by value",
    icon: "📨",
    hook: "If you WhatsApp a friend your hostel address, they can visit and rearrange your room. But if they change the address in their own phone, your room does not move.",
    remember: "Java hands the method a duplicate locker key: it can change the contents, never your key.",
    explain: [
      "Java has exactly one rule: every argument is passed by value. The method gets a copy of whatever is in the caller's variable.",
      "For a primitive like int, the copy is the number itself, so changing the parameter never affects the caller. For an object, the copy is the reference (the address). The method can follow that address and change the object, and the caller will see it, because they share the same object.",
      "But if the method points its own copy at a brand new object, the caller's variable is untouched. That is why a swap(a, b) method can never swap the caller's references. Java does not have pass by reference."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "mine (main)", type: "PassCard", ref: "#1" },
        { name: "c (replace)", type: "PassCard", ref: "#2" }
      ],
      heap: [
        { id: "#1", type: "PassCard", fields: [["balance", "300"]] },
        { id: "#2", type: "PassCard", fields: [["balance", "999"]] }
      ]
    },
    code: {
      file: "PassByValueLab",
      src: `class PassCard {
    int balance;

    PassCard(int balance) {
        this.balance = balance;
    }
}

public class PassByValueLab {
    static void addBonus(int points) {
        points = points + 50;
    }

    static void recharge(PassCard c) {
        c.balance = c.balance + 100;
    }

    static void replace(PassCard c) {
        c = new PassCard(999);
    }

    static void swap(PassCard x, PassCard y) {
        PassCard t = x;
        x = y;
        y = t;
    }

    public static void main(String[] args) {
        int points = 10;
        addBonus(points);
        System.out.println("points: " + points);

        PassCard mine = new PassCard(200);
        recharge(mine);
        System.out.println("after recharge: " + mine.balance);

        replace(mine);
        System.out.println("after replace: " + mine.balance);

        PassCard a = new PassCard(1);
        PassCard b = new PassCard(2);
        swap(a, b);
        System.out.println("after swap: a=" + a.balance + ", b=" + b.balance);
    }
}`,
      output: `points: 10
after recharge: 300
after replace: 300
after swap: a=1, b=2`
    },
    behind: [
      ["JVM", "On every call, argument values are popped from the caller's operand stack and copied into the callee's local slots. For an int that value is the number; for an object it is the reference."],
      ["Memory", "In replace, c = new PassCard(999) overwrites only the callee's slot. The caller's slot for mine still holds the address of #1, which is what the diagram shows."],
      ["JVM", "recharge does aload_0, getfield balance, add 100, putfield balance. It writes into the shared heap object #1, so main sees 300."],
      ["GC", "The 999 card is reachable only through c. When replace returns and its frame is popped, nothing points to it, so it is immediately eligible for collection."]
    ],
    rules: [
      "Java always passes a copy of the variable's value.",
      "Changing an object through a parameter is visible to the caller.",
      "Reassigning a parameter is never visible to the caller."
    ],
    mistake: {
      bad: `static void reset(PassCard c) {
    c = null;
}
reset(mine);  // mine is still not null`,
      good: `static PassCard reset() {
    return null;
}
mine = reset();`,
      why: "Setting the parameter to null only clears the method's own copy. To change what the caller's variable holds, return the new value and let the caller assign it."
    },
    tip: "Never say 'objects are passed by reference' in an interview. Say 'Java is strictly pass by value; for objects, the value passed is a reference'. Then use the swap example to prove it.",
    check: {
      q: "After swap(a, b) in the program, what do a.balance and b.balance print?",
      options: ["a=2, b=1", "a=1, b=2", "a=1, b=1", "Compile error"],
      answer: 1,
      why: "swap only exchanged its own copies x and y. main's a and b still point to the same objects as before."
    }
  },
  {
    id: "returning-objects",
    title: "Returning objects",
    icon: "🎁",
    hook: "You order a combo and the counter hands you a tray. The kitchen's worker goes home, but your tray stays with you. A returned object outlives the method that made it.",
    remember: "Returning an object is like printing: the print job ends, your page stays.",
    explain: [
      "A method's return type can be a class. makeCombo builds a Combo with new and returns it, so the caller gets a ready-made object without knowing how it was built.",
      "Objects live on the heap, not in the method's frame. When the method finishes, its local variable disappears, but the object survives because the caller now holds a reference to it.",
      "Methods that return a new modified object, like withDiscount, leave the original unchanged. The lunch combo keeps its price, and the offer is a separate object. This style makes code easier to trust."
    ],
    visual: {
      type: "seq",
      actors: ["main", "makeCombo", "Combo #1"],
      msgs: [
        ["main", "makeCombo", "makeCombo(Samosa)"],
        ["makeCombo", "Combo #1", "new Combo(..., 60)"],
        ["makeCombo", "main", "return ref #1"],
        ["main", "Combo #1", "withDiscount(20)"],
        ["Combo #1", "main", "return new ref #2"]
      ]
    },
    code: {
      file: "ComboFactory",
      src: `class Combo {
    String name;
    int price;

    Combo(String name, int price) {
        this.name = name;
        this.price = price;
    }

    Combo withDiscount(int percent) {
        return new Combo(name + " (offer)", price - price * percent / 100);
    }
}

public class ComboFactory {
    static Combo makeCombo(String snack) {
        Combo c = new Combo("Chai + " + snack, 60);
        return c;
    }

    public static void main(String[] args) {
        Combo lunch = makeCombo("Samosa");
        Combo offer = lunch.withDiscount(20);
        System.out.println(lunch.name + " = Rs " + lunch.price);
        System.out.println(offer.name + " = Rs " + offer.price);
        System.out.println("different objects? " + (lunch != offer));
    }
}`,
      output: `Chai + Samosa = Rs 60
Chai + Samosa (offer) = Rs 48
different objects? true`
    },
    behind: [
      ["javac", "makeCombo gets the descriptor (Ljava/lang/String;)LCombo;. The return c; statement compiles to aload_1, areturn."],
      ["JVM", "areturn copies the reference onto the caller's operand stack and pops makeCombo's frame. main then stores it in lunch with astore."],
      ["Memory", "The local c was only a slot in the popped frame. The Combo object itself is on the heap and is still reachable through lunch, so it lives on."],
      ["Runtime", "The JIT's escape analysis can skip heap allocation for objects that never leave a method. A returned object escapes by definition, so it is always a real heap object."]
    ],
    rules: [
      "A method can return any object type; the caller receives a reference.",
      "Objects created in a method survive as long as something still references them.",
      "Returning a new object instead of modifying the old one avoids surprise side effects."
    ],
    mistake: {
      bad: `static void makeCombo(Combo c) {
    c = new Combo("Chai + Bun", 50);
}`,
      good: `static Combo makeCombo() {
    return new Combo("Chai + Bun", 50);
}`,
      why: "Assigning a new object to a parameter is invisible to the caller (pass by value). If a method creates something, return it."
    },
    tip: "If asked 'is it safe to return a local object?', say yes in Java: locals hold references, objects live on the heap, and the GC keeps them alive while referenced. Contrast with C, where returning a pointer to a stack variable is a bug.",
    check: {
      q: "What happens to the Combo created inside makeCombo after the method returns?",
      options: ["It is destroyed with the frame", "It lives on because lunch references it", "It is copied into main's frame", "It becomes null"],
      answer: 1,
      why: "Only the local variable c dies with the frame. The object is on the heap and stays alive while lunch points to it."
    }
  },
  {
    id: "recursion",
    title: "Recursion",
    icon: "🪆",
    hook: "Russian nesting dolls: open one and there is a smaller one inside, until you reach the tiny doll that does not open. Recursion works the same way.",
    remember: "Recursion is counting a queue: ask the person ahead, add one, until the front says zero.",
    explain: [
      "A recursive method calls itself with a smaller version of the same problem. factorial(5) is 5 times factorial(4), which is 4 times factorial(3), and so on.",
      "Every recursive method needs a base case: a condition where it stops calling itself and returns a direct answer. For factorial that is n <= 1. Without it, the calls never end.",
      "Each call gets its own stack frame with its own copy of n. The frames pile up until the base case is hit, then they finish one by one in reverse, each multiplying its n into the result. Too many frames and the thread runs out of stack: StackOverflowError."
    ],
    visual: {
      type: "stack",
      label: "Call stack at the deepest point of factorial(5)",
      frames: ["main", "factorial(5) waits", "factorial(4) waits", "factorial(3) waits", "factorial(2) waits", "factorial(1) returns 1"]
    },
    code: {
      file: "ChaiRecursion",
      src: `public class ChaiRecursion {
    static long factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }

    static void countdown(int n) {
        if (n == 0) {
            System.out.println("Chai is ready!");
            return;
        }
        System.out.println("Brewing... " + n);
        countdown(n - 1);
    }

    static int digitSum(int n) {
        return n < 10 ? n : n % 10 + digitSum(n / 10);
    }

    static int noBase(int n) {
        return noBase(n + 1) + 1;
    }

    public static void main(String[] args) {
        System.out.println("5! = " + factorial(5));
        System.out.println("20! = " + factorial(20));
        countdown(3);
        System.out.println("digit sum of 2026 = " + digitSum(2026));
        try {
            noBase(1);
        } catch (StackOverflowError e) {
            System.out.println("No base case: StackOverflowError caught");
        }
    }
}`,
      output: `5! = 120
20! = 2432902008176640000
Brewing... 3
Brewing... 2
Brewing... 1
Chai is ready!
digit sum of 2026 = 10
No base case: StackOverflowError caught`
    },
    behind: [
      ["JVM", "factorial(n - 1) is an ordinary invokestatic to the same method. Each call pushes a fresh frame with its own slot for n, so the five n values never overwrite each other."],
      ["Memory", "Each thread has a fixed-size stack (often around 512 KB to 1 MB, set with -Xss). noBase keeps pushing frames until that space is full."],
      ["Runtime", "When the stack is full the JVM throws StackOverflowError. It is an Error, not an Exception; we catch it here only to show it, then all those frames are unwound at once."],
      ["javac", "Java does not do tail-call optimisation, so even a recursive call on the last line still uses a new frame. Very deep recursion is better rewritten as a loop."]
    ],
    rules: [
      "Every recursive method needs a base case that is guaranteed to be reached.",
      "Each call must move closer to the base case (n - 1, n / 10).",
      "Prefer loops when the depth could reach many thousands."
    ],
    mistake: {
      bad: `static long factorial(int n) {
    if (n == 0) return 1;
    return n * factorial(n - 1);
}
factorial(-3);`,
      good: `static long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
      why: "With n == 0 as the only stop, a negative input counts down forever past zero and overflows the stack. n <= 1 stops for every small or negative value."
    },
    tip: "When you write recursion in an interview, say the base case out loud first, then the recursive step. Mentioning that each call costs a stack frame, and that Java has no tail-call optimisation, shows depth.",
    check: {
      q: "Using the digitSum method above, what is digitSum(305)?",
      options: ["35", "8", "305", "5"],
      answer: 1,
      why: "digitSum(305) = 5 + digitSum(30) = 5 + 0 + digitSum(3) = 5 + 0 + 3 = 8."
    }
  },
  {
    id: "access-control",
    title: "Access control",
    icon: "🔐",
    hook: "In a hostel, your locker is private, the common room is open to your floor, and the notice board is public. Java gives class members the same kinds of locks.",
    remember: "private is your diary, default is your class group chat, protected adds family, public is Instagram.",
    explain: [
      "Access modifiers decide who can see a field, method or constructor. private: only code inside the same class. No keyword (default, also called package-private): any class in the same package. protected: same package plus subclasses elsewhere. public: everyone.",
      "The usual pattern is private fields with public methods. Outside code cannot set balance to -5000 directly; it must go through deposit, which can refuse bad values.",
      "This is encapsulation in action. You can later change how balance is stored without breaking any code that uses the class, because nobody outside was allowed to touch it."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["private 🔒", "same class only"],
        ["default (no keyword) 🏠", "same package"],
        ["protected 👨‍👧", "same package + subclasses anywhere"],
        ["public 🌍", "any class, any package"]
      ]
    },
    code: {
      file: "AccessDemo",
      src: `class BankAccount {
    private int balance;
    String branch = "Campus";
    protected String type = "Savings";
    public String holder;

    public BankAccount(String holder, int opening) {
        this.holder = holder;
        deposit(opening);
    }

    public void deposit(int amount) {
        if (amount > 0) balance += amount;
    }

    public int getBalance() {
        return balance;
    }
}

public class AccessDemo {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount("Isha", 500);
        acc.deposit(250);
        acc.deposit(-1000);
        System.out.println(acc.holder + " (" + acc.type + ", " + acc.branch + ")");
        System.out.println("Balance: " + acc.getBalance());
    }
}`,
      output: `Isha (Savings, Campus)
Balance: 750`
    },
    behind: [
      ["javac", "Access is checked at compile time. Writing acc.balance in AccessDemo fails with 'balance has private access in BankAccount'. Both classes here are in the same (unnamed) package, so default and protected members are visible."],
      ["Bytes", "Each field and method in the class file carries access flags: ACC_PUBLIC 0x0001, ACC_PRIVATE 0x0002, ACC_PROTECTED 0x0004. Default access simply has none of these set."],
      ["JVM", "The JVM checks again when it links a field or method reference. If a class was compiled against an old version where the field was public, running it now throws IllegalAccessError."],
      ["Runtime", "Reflection can bypass private with setAccessible(true), but since Java 16 the module system blocks this for JDK internals. Access control is real protection, not just a hint."]
    ],
    rules: [
      "Make fields private by default; open up only what callers truly need.",
      "A top-level class can only be public or default, never private or protected.",
      "Only one public top-level class per file, and its name must match the file name."
    ],
    mistake: {
      bad: `class BankAccount {
    public int balance;
}
acc.balance = -5000;`,
      good: `class BankAccount {
    private int balance;
    public void deposit(int amount) {
        if (amount > 0) balance += amount;
    }
}`,
      why: "A public field lets any code put the object into an invalid state. With private plus a method, every change passes through your checks."
    },
    tip: "Draw the four levels as a table from most to least restrictive: private, default, protected, public. Interviewers often ask specifically about default and protected, so remember protected also includes the whole package.",
    check: {
      q: "Which member is visible to another class in the same package but NOT to a subclass in a different package?",
      options: ["private", "default (no modifier)", "protected", "public"],
      answer: 1,
      why: "Default access stops at the package boundary. protected would also reach subclasses in other packages; private reaches neither."
    }
  },
  {
    id: "static-keyword",
    title: "Understanding static",
    icon: "🏫",
    hook: "Every student has their own roll number, but the college name and the total enrolment count belong to the college, not to any one student.",
    remember: "static is the classroom whiteboard: one board shared by all; instance fields are each student's notebook.",
    explain: [
      "A static field belongs to the class, not to objects. There is exactly one copy, shared by every object. Here enrolled counts students; each new CollegeStudent bumps the same counter.",
      "A static method also belongs to the class. You call it with the class name, CollegeStudent.report(), and it has no this, so it cannot touch instance fields directly. Math.max and Integer.parseInt are static for the same reason: they need no object.",
      "A static block runs once, when the class is first used, and is handy for setting up static data. main is static so the JVM can call it before any object of your class exists."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "a", type: "CollegeStudent", ref: "#1" },
        { name: "b", type: "CollegeStudent", ref: "#2" },
        { name: "c", type: "CollegeStudent", ref: "#3" }
      ],
      heap: [
        { id: "class", type: "CollegeStudent statics (one copy)", fields: [["enrolled", "3"], ["campus", "\"North Campus\""]] },
        { id: "#1", type: "CollegeStudent", fields: [["name", "\"Anya\""], ["rollNo", "1"]] },
        { id: "#2", type: "CollegeStudent", fields: [["name", "\"Dev\""], ["rollNo", "2"]] },
        { id: "#3", type: "CollegeStudent", fields: [["name", "\"Zoya\""], ["rollNo", "3"]] }
      ]
    },
    code: {
      file: "StaticCounter",
      src: `class CollegeStudent {
    static int enrolled = 0;
    static String campus;
    String name;
    int rollNo;

    static {
        campus = "North Campus";
        System.out.println("Static block: class CollegeStudent initialised");
    }

    CollegeStudent(String name) {
        this.name = name;
        enrolled++;
        rollNo = enrolled;
    }

    static String report() {
        return enrolled + " students at " + campus;
    }
}

public class StaticCounter {
    public static void main(String[] args) {
        System.out.println("main starts");
        CollegeStudent a = new CollegeStudent("Anya");
        CollegeStudent b = new CollegeStudent("Dev");
        CollegeStudent c = new CollegeStudent("Zoya");
        System.out.println(a.name + " roll " + a.rollNo + ", " + b.name + " roll " + b.rollNo + ", " + c.name + " roll " + c.rollNo);
        System.out.println(CollegeStudent.report());
        System.out.println("Math.max is static too: " + Math.max(3, 9));
    }
}`,
      output: `main starts
Static block: class CollegeStudent initialised
Anya roll 1, Dev roll 2, Zoya roll 3
3 students at North Campus
Math.max is static too: 9`
    },
    behind: [
      ["ClassLoader", "Static initialisers and the static block are compiled into one hidden method, <clinit>. It runs exactly once, the first time CollegeStudent is actively used (here the first new), which is why 'main starts' prints first."],
      ["Memory", "Static fields are stored once per class, not inside any object. The class metadata lives in metaspace, and HotSpot keeps the static values alongside the class's java.lang.Class object."],
      ["javac", "enrolled++ compiles to getstatic, iconst_1, iadd, putstatic: no object reference needed. CollegeStudent.report() compiles to invokestatic, which pushes no this."],
      ["JVM", "The java launcher finds your class and calls public static void main(String[]) directly. Because it is static, the JVM does not need to construct an object of your class first."]
    ],
    rules: [
      "One copy of a static field exists per class, shared by all objects.",
      "Static methods cannot use this or instance fields directly.",
      "Call static members with the class name: CollegeStudent.report()."
    ],
    mistake: {
      bad: `static String report() {
    return name + " is enrolled";
}`,
      good: `String describe() {
    return name + " is enrolled";
}`,
      why: "A static method runs without any particular student, so name has no meaning there. javac reports 'non-static variable name cannot be referenced from a static context'."
    },
    tip: "For 'why is main static?', answer: the JVM must call it before any object exists, and static methods need no instance. Bonus: mention that static state is shared across all objects, so it needs care with threads.",
    check: {
      q: "Three CollegeStudent objects are created. How many copies of the static field enrolled exist?",
      options: ["0", "1", "3", "4"],
      answer: 1,
      why: "Static fields belong to the class. No matter how many objects you create, there is exactly one enrolled."
    }
  },
  {
    id: "final-keyword",
    title: "The final keyword",
    icon: "🔏",
    hook: "Once exam marks are published they cannot be changed. final in Java means the same thing: assigned once, locked forever.",
    remember: "final is writing in pen, not pencil: assign once, no erasing later.",
    explain: [
      "A final variable can be assigned exactly once. For a primitive, the value is locked. static final fields with simple values are constants, written in CAPITAL_CASE like MAX_MARKS.",
      "For a reference, final locks the arrow, not the object. A final int[] cannot be pointed to another array, but you can still change the numbers inside it.",
      "A blank final is declared without a value and assigned later, exactly once. A final field must be set by the end of every constructor. final also applies to methods (cannot be overridden) and classes (cannot be extended, like String); you will use those with inheritance."
    ],
    visual: {
      type: "compare",
      left: { i: "📌", t: "final variable", items: ["assigned exactly once", "primitive: value locked", "reference: arrow locked, object can change", "static final = constant"] },
      right: { i: "🧱", t: "final method / class", items: ["method: cannot be overridden", "class: cannot be extended", "String and Integer are final", "used with inheritance"] }
    },
    code: {
      file: "FinalRules",
      src: `class ExamPaper {
    static final int MAX_MARKS = 100;
    final String subject;
    final int[] scores = {70, 80};

    ExamPaper(String subject) {
        this.subject = subject;
    }

    int percent(final int marks) {
        return marks * 100 / MAX_MARKS;
    }
}

public class FinalRules {
    public static void main(String[] args) {
        ExamPaper p = new ExamPaper("Java");
        System.out.println(p.subject + " out of " + ExamPaper.MAX_MARKS);
        System.out.println("Percent: " + p.percent(87));
        p.scores[0] = 95;
        System.out.println("final array, contents changed: " + p.scores[0]);
        final int bonus;
        bonus = 5;
        System.out.println("Blank final set once: " + bonus);
    }
}`,
      output: `Java out of 100
Percent: 87
final array, contents changed: 95
Blank final set once: 5`
    },
    behind: [
      ["javac", "MAX_MARKS is a compile-time constant, so javac copies the value 100 directly into every place that uses it (bipush 100). It also tracks definite assignment, so a second bonus = 6 or a constructor that forgets subject is a compile error."],
      ["Bytes", "Final fields get the ACC_FINAL flag. A static final constant also gets a ConstantValue attribute, so the JVM sets it at class preparation without running any code."],
      ["JVM", "The Java memory model gives final fields a special promise: once the constructor finishes, every thread sees their correct values without extra locking. That makes final fields great for safe sharing."],
      ["Runtime", "Because a final method can never be overridden, the JIT knows exactly which code a call will run and can inline it easily."]
    ],
    rules: [
      "A final variable is assigned exactly once.",
      "final on a reference locks the reference, not the object's contents.",
      "Every final field must be assigned by the end of each constructor."
    ],
    mistake: {
      bad: `final int[] seats = {1, 2};
seats = new int[3];`,
      good: `final int[] seats = {1, 2};
seats[0] = 5;`,
      why: "Reassigning a final reference fails with 'cannot assign a value to final variable seats'. Changing the array's contents is allowed because the arrow itself has not moved."
    },
    tip: "If asked 'is a final object immutable?', say no: final only freezes the reference. True immutability needs final private fields, no setters, and defensive copies of mutable parts like arrays.",
    check: {
      q: "final int[] marks = {50, 60}; Which line compiles?",
      options: ["marks = new int[]{1};", "marks[1] = 99;", "marks = null;", "None of them"],
      answer: 1,
      why: "marks[1] = 99 changes the array's contents, which final does not prevent. The other two try to repoint the final reference."
    }
  },
  {
    id: "arrays-revisited",
    title: "Arrays revisited: length and arrays of objects",
    icon: "🗃️",
    hook: "A cricket team sheet has 11 slots. Making the sheet is not the same as picking the players: until you write names in, the slots are empty.",
    remember: "new Player[11] builds 11 empty lockers; each stays null until you store an object.",
    explain: [
      "Every array is an object, and it carries its size in a built-in field called length. Use overs.length (no brackets), not a separately stored count, so your loops always match the real size.",
      "An array of objects, like Batter[], holds references, not the objects themselves. new Batter[4] creates the array with four null slots. No Batter is created until you call new Batter(...) for each slot.",
      "So always check for null when some slots may still be empty. A 2D array is simply an array whose slots point to other arrays, so each row can have its own length."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "team", type: "Batter[]", ref: "#A" }
      ],
      heap: [
        { id: "#A", type: "Batter[4]", fields: [["length", "4"], ["[0]", "->#1"], ["[1]", "->#2"], ["[2]", "->#3"], ["[3]", "null"]] },
        { id: "#1", type: "Batter", fields: [["name", "\"Rohan\""], ["runs", "34"]] },
        { id: "#2", type: "Batter", fields: [["name", "\"Sana\""], ["runs", "51"]] },
        { id: "#3", type: "Batter", fields: [["name", "\"Vikram\""], ["runs", "12"]] }
      ]
    },
    code: {
      file: "SquadArray",
      src: `class Batter {
    String name;
    int runs;

    Batter(String name, int runs) {
        this.name = name;
        this.runs = runs;
    }
}

public class SquadArray {
    public static void main(String[] args) {
        int[] overs = {6, 12, 4, 9};
        System.out.println("overs.length = " + overs.length);

        Batter[] team = new Batter[4];
        System.out.println("empty slot: " + team[0]);
        team[0] = new Batter("Rohan", 34);
        team[1] = new Batter("Sana", 51);
        team[2] = new Batter("Vikram", 12);

        int total = 0;
        Batter top = team[0];
        for (Batter b : team) {
            if (b == null) continue;
            total += b.runs;
            if (b.runs > top.runs) top = b;
        }
        System.out.println("Team total: " + total);
        System.out.println("Top scorer: " + top.name);

        int[][] scores = { {10, 20}, {5, 15, 25} };
        System.out.println("rows: " + scores.length + ", row 1 length: " + scores[1].length);
    }
}`,
      output: `overs.length = 4
empty slot: null
Team total: 97
Top scorer: Sana
rows: 2, row 1 length: 3`
    },
    behind: [
      ["javac", "new Batter[4] compiles to anewarray Batter: one allocation, no constructor calls. overs.length compiles to the arraylength instruction, which is why it has no brackets: it is not a method."],
      ["Memory", "The array object has a header that includes its length, followed by four reference slots, all zeroed to null. Each Batter is a separate object elsewhere on the heap."],
      ["JVM", "Every aaload and aastore checks the index against length and throws ArrayIndexOutOfBoundsException if it is outside. aastore also checks the type, so a wrong object type throws ArrayStoreException."],
      ["Runtime", "int[][] is an array of references to int[] rows. That is why scores[0] and scores[1] can have different lengths: they are independent arrays (a jagged array)."]
    ],
    rules: [
      "arr.length is a field, not a method: no parentheses.",
      "new Type[n] creates n null references for object types, not n objects.",
      "Check for null before using elements of a partly filled object array."
    ],
    mistake: {
      bad: `Batter[] team = new Batter[3];
System.out.println(team[0].name);`,
      good: `Batter[] team = new Batter[3];
team[0] = new Batter("Rohan", 34);
System.out.println(team[0].name);`,
      why: "team[0] is still null after creating the array, so .name throws NullPointerException. Each slot needs its own new Batter(...)."
    },
    tip: "Remember the trio for interviews: arrays use length, Strings use length(), and collections use size(). Mixing them up is the most common small compile error in coding rounds.",
    check: {
      q: "How many Batter objects does new Batter[4] create?",
      options: ["0", "1", "4", "5"],
      answer: 0,
      why: "It creates one array object with four null slots. Batter objects are created only when you call new Batter(...)."
    }
  },
  {
    id: "nested-inner-classes",
    title: "Nested and inner classes",
    icon: "🪺",
    hook: "A café's waiter belongs to that café: they know its name and how many tables are free. A printed receipt, though, makes sense on its own.",
    remember: "Inner class: a coach coupled to one train. Static nested class: a coach that stands alone.",
    explain: [
      "You can declare a class inside another class. A static nested class (Receipt) is just a normal class kept inside for neat grouping. It does not need an outer object and cannot see the outer object's instance fields.",
      "An inner class (Waiter, no static) is tied to one specific outer object. It can read and change that object's fields, even private ones, as if they were its own. You create it through an outer object: cafe.new Waiter(\"Ravi\").",
      "There are two more kinds: a local class, declared inside a method and usable only there, and an anonymous class, a one-time class with no name, created and used in a single expression. Both are handy for small, throwaway pieces of behaviour."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "cafe", type: "CafeOuter", ref: "#1" },
        { name: "w", type: "CafeOuter.Waiter", ref: "#2" }
      ],
      heap: [
        { id: "#1", type: "CafeOuter", fields: [["cafeName", "\"Campus Cafe\""], ["tablesFree", "1"]] },
        { id: "#2", type: "CafeOuter$Waiter", fields: [["name", "\"Ravi\""], ["this$0 (hidden)", "->#1"]] }
      ]
    },
    code: {
      file: "CafeOuter",
      src: `public class CafeOuter {
    private String cafeName = "Campus Cafe";
    private int tablesFree = 3;

    static class Receipt {
        int amount;

        Receipt(int amount) {
            this.amount = amount;
        }

        String print() {
            return "Receipt: Rs " + amount;
        }
    }

    class Waiter {
        String name;

        Waiter(String name) {
            this.name = name;
        }

        void seat() {
            tablesFree--;
            System.out.println(name + " seats a guest at " + cafeName + ", tables free: " + tablesFree);
        }
    }

    public static void main(String[] args) {
        Receipt r = new Receipt(85);
        System.out.println(r.print());

        CafeOuter cafe = new CafeOuter();
        CafeOuter.Waiter w = cafe.new Waiter("Ravi");
        w.seat();
        w.seat();

        class Greeter {
            String greet(String who) {
                return "Welcome, " + who;
            }
        }
        System.out.println(new Greeter().greet("Priya"));

        Object sign = new Object() {
            public String toString() {
                return "Anonymous class: closing at 10 pm";
            }
        };
        System.out.println(sign);
    }
}`,
      output: `Receipt: Rs 85
Ravi seats a guest at Campus Cafe, tables free: 2
Ravi seats a guest at Campus Cafe, tables free: 1
Welcome, Priya
Anonymous class: closing at 10 pm`
    },
    behind: [
      ["javac", "Every class becomes its own file: CafeOuter.class, CafeOuter$Receipt.class, CafeOuter$Waiter.class, CafeOuter$1Greeter.class for the local class and CafeOuter$1.class for the anonymous one."],
      ["javac", "The inner class gets a hidden final field this$0 pointing to its outer object. Its constructor secretly takes the outer object first: Waiter(CafeOuter, String), which is what cafe.new Waiter(...) passes."],
      ["JVM", "Since Java 11, NestHost and NestMembers attributes mark these classes as nestmates, so Waiter can read the private tablesFree directly without the old hidden access$ helper methods."],
      ["Memory", "Each Waiter object holds a reference to its CafeOuter, as the diagram shows. As long as a Waiter is alive, its outer object cannot be garbage collected. A static nested class has no this$0 and no such link."]
    ],
    rules: [
      "Static nested: no outer object needed, no access to outer instance fields.",
      "Inner (non-static): needs an outer object and can use all its members.",
      "Prefer static nested classes unless you really need the outer instance."
    ],
    mistake: {
      bad: `public static void main(String[] args) {
    Waiter w = new Waiter("Ravi");
}`,
      good: `public static void main(String[] args) {
    CafeOuter cafe = new CafeOuter();
    CafeOuter.Waiter w = cafe.new Waiter("Ravi");
}`,
      why: "main is static, so there is no outer CafeOuter object for the Waiter to belong to. javac reports 'non-static variable this cannot be referenced from a static context'."
    },
    tip: "Asked 'static nested vs inner?', mention the hidden this$0 reference. Then add the practical point: inner classes can accidentally keep big outer objects alive, which is a classic memory leak in Android and UI code.",
    check: {
      q: "Which kind of nested class can be created without any instance of the outer class?",
      options: ["Inner class", "Static nested class", "Local class", "None of them"],
      answer: 1,
      why: "A static nested class has no link to an outer object, so new CafeOuter.Receipt(85) works on its own. Inner classes need an outer instance."
    }
  },
  {
    id: "varargs",
    title: "Varargs: variable-length arguments",
    icon: "🧾",
    hook: "One friend orders just chai, another orders chai, bun maska and a samosa. A bill method should handle both without needing a different version for each count.",
    remember: "Varargs is a stackable tiffin: any number of boxes, received as one array.",
    explain: [
      "Writing int... prices in a parameter list means 'zero or more ints'. Callers just list the values: total(), total(20) or total(20, 45, 15).",
      "Inside the method, prices is a normal int[] array. javac quietly packs the arguments into a new array at each call. You can also pass an existing array directly.",
      "A method can have only one varargs parameter, and it must be the last one, like order(String table, String... items). Be careful with overloading: a fixed-arity version always wins over varargs, and two varargs overloads can make a call ambiguous."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "✍️", t: "total(20, 45, 15)", s: "what you write" },
        { i: "📦", t: "new int[]{20, 45, 15}", s: "javac builds this" },
        { i: "📞", t: "invokestatic total([I)I", s: "one array argument" },
        { i: "🔢", t: "prices.length == 3", s: "inside the method" }
      ]
    },
    code: {
      file: "VarargsBill",
      src: `public class VarargsBill {
    static int total(int... prices) {
        int sum = 0;
        for (int p : prices) sum += p;
        return sum;
    }

    static String order(String table, String... items) {
        return table + " ordered " + items.length + " item(s): [" + String.join(", ", items) + "]";
    }

    static void show(int... nums) { System.out.println("show(int...) got " + nums.length); }
    static void show(int a, int b) { System.out.println("show(int, int) got 2"); }

    public static void main(String[] args) {
        System.out.println("total() = " + total());
        System.out.println("total(20) = " + total(20));
        System.out.println("total(20, 45, 15) = " + total(20, 45, 15));
        System.out.println("total(array) = " + total(new int[] {10, 10}));
        System.out.println(order("T4", "chai", "bun maska"));
        System.out.println(order("T7"));
        show(1, 2);
        show(1, 2, 3);
    }
}`,
      output: `total() = 0
total(20) = 20
total(20, 45, 15) = 80
total(array) = 20
T4 ordered 2 item(s): [chai, bun maska]
T7 ordered 0 item(s): []
show(int, int) got 2
show(int...) got 3`
    },
    behind: [
      ["javac", "int... prices is compiled as a plain int[] parameter, descriptor ([I)I, plus an ACC_VARARGS flag (0x0080) that tells future callers they may list values."],
      ["Bytes", "total(20, 45, 15) becomes iconst_3, newarray int, then dup, index, value, iastore for each item, then the call. total() builds new int[0], so prices is never null."],
      ["javac", "Overload resolution tries varargs only in its last phase. show(1, 2) matches show(int, int) in phase one, so the varargs version is used only for 3 values."],
      ["Memory", "Every varargs call allocates a fresh array on the heap. In very hot code that adds up, which is why List.of has separate fixed versions for up to 10 elements."]
    ],
    rules: [
      "Only one varargs parameter per method, and it must be last.",
      "Inside the method, varargs is a normal array; zero arguments give an empty array.",
      "Fixed-parameter overloads are preferred over varargs ones."
    ],
    mistake: {
      bad: `static void pick(int... a) { }
static void pick(boolean... b) { }
pick();`,
      good: `static void pick(int... a) { }
static void pickFlags(boolean... b) { }
pick();`,
      why: "With no arguments, both varargs methods match equally and neither is more specific, so javac reports 'reference to pick is ambiguous'. Give them different names."
    },
    tip: "Mention that String.format and printf are varargs methods: printf(String format, Object... args). Interviewers like it when you connect a feature to APIs you use every day.",
    check: {
      q: "Which declaration is legal?",
      options: ["void f(int... a, String s)", "void f(String s, int... a)", "void f(int... a, int... b)", "void f(...int a)"],
      answer: 1,
      why: "The varargs parameter must be the last one, and only one is allowed. The syntax is type... name."
    }
  },
  {
    id: "command-line-args",
    title: "Command-line arguments",
    icon: "⌨️",
    hook: "Ordering at a kiosk by typing 'Masala 2 takeaway' in one line is faster than answering three questions. Command-line arguments let you give a program its inputs the same way.",
    remember: "args is a note handed in at launch: every word arrives as a String, in order.",
    explain: [
      "When you run java CliOrder Masala 2 takeaway, the words after the class name are put into the String[] args array of main: args[0] is Masala, args[1] is 2, args[2] is takeaway.",
      "Every argument arrives as a String, even numbers. Convert them yourself with Integer.parseInt or Double.parseDouble.",
      "If no arguments are given, args is an empty array (length 0), never null. A good program checks args.length before reading and falls back to sensible defaults, which is what this example does so it always prints the same output."
    ],
    visual: {
      type: "cells",
      label: "String[] args",
      values: ["Masala", "2", "takeaway"],
      hi: 1
    },
    code: {
      file: "CliOrder",
      src: `public class CliOrder {
    public static void main(String[] args) {
        String[] input = args.length == 0 ? new String[] {"Masala", "2", "takeaway"} : args;
        System.out.println("Using " + (args.length == 0 ? "default" : "your") + " arguments: " + input.length);
        for (int i = 0; i < input.length; i++) {
            System.out.println("args[" + i + "] = " + input[i]);
        }

        String chai = input[0];
        int cups = input.length > 1 ? Integer.parseInt(input[1]) : 1;
        boolean takeaway = input.length > 2 && input[2].equals("takeaway");
        System.out.println(cups + " x " + chai + " chai" + (takeaway ? " to go" : " at the table") + ", Rs " + cups * 20);
    }
}`,
      output: `Using default arguments: 3
args[0] = Masala
args[1] = 2
args[2] = takeaway
2 x Masala chai to go, Rs 40`
    },
    behind: [
      ["Runtime", "Your shell splits the command line on spaces (quotes keep words together) and hands the pieces to the java launcher. The launcher builds a String[] from them before your code runs."],
      ["ClassLoader", "The launcher asks the application class loader to load CliOrder, then looks up the method public static void main(String[]). If it is missing or not static, you get an error before anything runs."],
      ["JVM", "main is called like any static method, with the array as its only argument in local slot 0. args is just a parameter name; String[] x would work too."],
      ["Memory", "The args array and every String in it live on the heap like normal objects. With no arguments the launcher still passes a real array of length 0."]
    ],
    rules: [
      "Arguments arrive as Strings in args, in order, starting at index 0.",
      "args is never null; check args.length before reading elements.",
      "Convert numbers with Integer.parseInt and be ready for bad input."
    ],
    mistake: {
      bad: `int cups = Integer.parseInt(args[0]);`,
      good: `int cups = args.length > 0 ? Integer.parseInt(args[0]) : 1;`,
      why: "Run with no arguments and args[0] throws ArrayIndexOutOfBoundsException. Always check the length, or give a clear usage message."
    },
    tip: "Remember that the class name is NOT in args, unlike argv[0] in C. Interviewers sometimes ask what args[0] is for java App hello; the answer is hello.",
    check: {
      q: "For java CliOrder \"Cutting chai\" 3, what is args.length?",
      options: ["1", "2", "3", "4"],
      answer: 1,
      why: "The quotes keep Cutting chai together as one argument, so args is {\"Cutting chai\", \"3\"} with length 2."
    }
  }
];
