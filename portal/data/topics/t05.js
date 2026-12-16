// Topic 5 extras: Methods Deep Dive
export default {
  id: 5,
  analogy: {
    icon: "☕",
    title: "Methods are the café's service counter",
    mantra: "One name, many orders; every method gets a copy, never your original.",
    pairs: [
      ["Overloading", "One 'chai' on the menu, served by size: cutting, regular or jumbo"],
      ["this(...) in constructors", "'The usual' order that quietly fills in the default extras"],
      ["Pass by value", "The cashier gets a copy of your token number, never your actual slip"],
      ["Recursion", "Clearing a stack of trays: take one, repeat on the rest, stop when empty"],
      ["static", "The menu board on the wall, shared by every customer"],
      ["private", "The cash drawer that only the owner can open"],
    ],
  },

  examples: [
    {
      icon: "↩️",
      title: "Undo stack of 10",
      scenario: "A notes app keeps your last 10 actions for undo. Last in, first out, with clear warnings.",
      visual: {
        type: "stack",
        label: "IntStack (max 10)",
        frames: ["100 <- top", "90", "80", "...", "20", "10"]
      },
      code: {
        file: "StackDemo",
        src: `public class StackDemo {
    public static void main(String[] args) {
        IntStack s = new IntStack();
        System.out.println(s.pop());
        for (int i = 1; i <= 11; i++) s.push(i * 10);
        System.out.println("Peek: " + s.peek());
        System.out.println("Pop: " + s.pop());
        System.out.println("Pop: " + s.pop());
        System.out.println("Size: " + s.size());
    }
}

class IntStack {
    private final int[] data = new int[10];
    private int top = -1; // -1 means empty

    void push(int x) {
        if (top == data.length - 1) {
            System.out.println("Stack overflow! " + x + " not pushed");
            return;
        }
        data[++top] = x;
    }

    int pop() {
        if (top == -1) {
            System.out.println("Stack underflow!");
            return -1;
        }
        return data[top--];
    }
    int peek() { return top == -1 ? -1 : data[top]; }

    int size() { return top + 1; }
}`,
        output: `Stack underflow!
-1
Stack overflow! 110 not pushed
Peek: 100
Pop: 100
Pop: 90
Size: 8`
      },
      explain: [
        "data and top are private; only push and pop can change them.",
        "data[++top] moves top first, then stores the value.",
        "data[top--] reads the value first, then moves top down."
      ],
      takeaway: "Guard both ends: check full before push, empty before pop."
    },
    {
      icon: "👛",
      title: "Pass by value, proven",
      scenario: "A UPI wallet app tries three helper methods. Only one of them really changes your balance.",
      visual: {
        type: "memory",
        stack: [
          { name: "cash (main)", type: "int", val: "50" },
          { name: "mine (main)", type: "Wallet", ref: "h1" },
          { name: "w (replace)", type: "Wallet", ref: "h2" }
        ],
        heap: [
          { id: "h1", type: "Wallet", fields: [["balance", "600"]] },
          { id: "h2", type: "Wallet", fields: [["balance", "9999"]] }
        ]
      },
      code: {
        file: "PassByValue",
        src: `public class PassByValue {
    static class Wallet {
        int balance;
        Wallet(int balance) { this.balance = balance; }
    }

    static void addCash(int amount) { amount += 100; }

    static void topUp(Wallet w) { w.balance += 100; } // changes the shared object

    static void replace(Wallet w) { w = new Wallet(9999); } // changes only the copy

    public static void main(String[] args) {
        int cash = 50;
        addCash(cash);
        Wallet mine = new Wallet(500);
        topUp(mine);
        replace(mine);
        System.out.println("cash = " + cash);
        System.out.println("wallet = Rs." + mine.balance);
    }
}`,
        output: `cash = 50
wallet = Rs.600`
      },
      explain: [
        "addCash gets a copy of 50; changing the copy changes nothing.",
        "topUp gets a copy of the address, so it edits the real wallet.",
        "replace re-points its own copy; main's mine is untouched."
      ],
      takeaway: "Java copies values. For objects, the value is the reference."
    },
    {
      icon: "🏏",
      title: "Innings: objects in, objects out",
      scenario: "A cricket app updates a score with runs, a wicket, or a whole partnership, always returning a fresh score.",
      visual: {
        type: "fan",
        from: { i: "➕", t: "add(...)" },
        to: [
          { i: "🔢", t: "add(int)", s: "runs only" },
          { i: "🤝", t: "add(Innings)", s: "merge scores" },
          { i: "☝️", t: "add(int, boolean)", s: "runs + wicket" }
        ]
      },
      code: {
        file: "Innings",
        src: `public class Innings {
    final int runs, wickets;

    Innings(int runs, int wickets) {
        this.runs = runs;
        this.wickets = wickets;
    }

    Innings add(int r) { return new Innings(runs + r, wickets); }

    Innings add(Innings other) { return new Innings(runs + other.runs, wickets + other.wickets); }

    Innings add(int r, boolean out) { return new Innings(runs + r, out ? wickets + 1 : wickets); }

    boolean beats(Innings other) { return runs > other.runs; }

    public String toString() { return runs + "/" + wickets; }

    public static void main(String[] args) {
        Innings first = new Innings(120, 3);
        Innings now = first.add(4).add(6).add(1, true);
        Innings partner = new Innings(30, 0);
        System.out.println(first + " -> " + now);
        System.out.println("Combined: " + now.add(partner));
        System.out.println("Beats 150? " + now.beats(new Innings(150, 5)));
    }
}`,
        output: `120/3 -> 131/4
Combined: 161/4
Beats 150? false`
      },
      explain: [
        "javac picks each add overload from argument types at compile time.",
        "Every add returns a new object; first stays 120/3.",
        "final fields make Innings immutable and safe to share."
      ],
      takeaway: "Return new objects instead of changing old ones."
    },
    {
      icon: "🛒",
      title: "Static, inner and nested",
      scenario: "A food app cart: items belong to one cart, coupons work for any amount, and a counter tracks all carts.",
      visual: {
        type: "tree",
        root: {
          i: "🛒", t: "class Cart", s: "static carts",
          c: [
            { i: "🍕", t: "Item (inner)", s: "needs a Cart" },
            { i: "🏷️", t: "Coupon (static)", s: "no Cart needed" }
          ]
        }
      },
      code: {
        file: "Cart",
        src: `public class Cart {
    private static int carts = 0; // one copy for the whole class
    private final String owner;
    private int total;

    Cart(String owner) {
        this.owner = owner;
        carts++;
    }

    class Item { // inner class: tied to one Cart object
        Item(String name, int price) {
            total += price;
            System.out.println(owner + " added " + name);
        }
    }

    static class Coupon { // static nested: no Cart object needed
        static int apply(int amount) { return amount >= 300 ? amount - 50 : amount; }
    }

    public static void main(String[] args) {
        Cart c = new Cart("Meera");
        c.new Item("Pizza", 249);
        c.new Item("Fries", 99);
        new Cart("Rohan");
        System.out.println("Total Rs." + c.total + ", pay Rs." + Coupon.apply(c.total));
        System.out.println("Carts created: " + carts);
    }
}`,
        output: `Meera added Pizza
Meera added Fries
Total Rs.348, pay Rs.298
Carts created: 2`
      },
      explain: [
        "c.new Item(...) secretly passes c as the hidden outer reference.",
        "Coupon.apply needs no object, so it compiles to invokestatic.",
        "carts lives with the class, shared by Meera's and Rohan's carts."
      ],
      takeaway: "Inner needs an outer object; static nested stands alone."
    }
  ],

  interview: [
    {
      q: "Why is main static?",
      a: "The JVM must call main before any object exists. Being static, it can be called as ClassName.main(args) without new, and without guessing which constructor to use.",
      tip: "Mention no object exists yet at startup.",
      level: "easy"
    },
    {
      q: "Can we overload main?",
      a: "Yes. You can write main(int x) or main(String s) as normal overloads. The JVM only starts from public static void main(String[] args); other versions run only if you call them.",
      tip: "Yes, but only the String[] version is the entry point.",
      level: "easy"
    },
    {
      q: "Is Java pass by reference?",
      a: "No, Java is always pass by value. For objects the value copied is the reference, so a method can change the object's fields but cannot make the caller's variable point elsewhere.",
      tip: "The swap test proves it. Say 'reference passed by value'.",
      level: "medium"
    },
    {
      q: "Can we overload methods by return type alone?",
      a: "No. The signature is the name plus parameter types. int get() and String get() clash, because a call like get(); gives javac no way to choose.",
      tip: "Define signature precisely: name + parameter types, not return type.",
      level: "medium"
    },
    {
      q: "What is a static block and when does it run?",
      a: "A static { } block runs once when the class is initialised, on first real use such as new, a static method call or a static field access. Blocks run top to bottom.",
      tip: "Once per class, not per object. Parent class initialises first.",
      level: "hard"
    },
    {
      q: "Why must locals used in an inner class or lambda be effectively final?",
      a: "The inner class receives a copy of the local value, since the frame may end before it runs. Allowing changes would make the copy and the original silently disagree.",
      tip: "Key words: captured copy, stack frame lifetime.",
      level: "hard"
    }
  ],

  pitfalls: [
    {
      title: "Recursion without a base case",
      bad: `int sum(int n) {
    return n + sum(n - 1);
}`,
      good: `int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}`,
      why: "Calls never stop, frames pile up and the JVM throws StackOverflowError."
    },
    {
      title: "Instance field inside static method",
      bad: `int count;
static void inc() { count++; }`,
      good: `static int count;
static void inc() { count++; }`,
      why: "A static method has no this, so it cannot see instance fields."
    },
    {
      title: "Expecting swap to work",
      bad: `void swap(int a, int b) {
    int t = a; a = b; b = t;
}`,
      good: `void swap(int[] a, int i, int j) {
    int t = a[i]; a[i] = a[j]; a[j] = t;
}`,
      why: "Only the copies swap. Swapping inside a shared array really works."
    }
  ],

  quizMore: [
    {
      q: "Which is NOT a valid overload of void f(int x)?",
      options: ["void f(long x)", "void f(int x, int y)", "int f(int y)", "void f(String s)"],
      answer: 2,
      why: "Same name and same parameter type int; a different return type alone is not enough."
    },
    {
      q: "A constructor does count++ on a static int count. After 3 objects, count is?",
      options: ["1", "3", "0", "Compile error"],
      answer: 1,
      why: "static means one shared copy, so all three objects bump the same counter."
    },
    {
      q: "A recursive method with no base case ends with?",
      options: ["OutOfMemoryError", "NullPointerException", "ArithmeticException", "StackOverflowError"],
      answer: 3,
      why: "Each call adds a stack frame until the thread's fixed-size stack runs out."
    }
  ],

  deep: [
    {
      title: "static: one copy for all",
      points: [
        "Static fields belong to the class, shared by every object.",
        "Static methods have no this; call them as Cart.method().",
        "A static block runs once, when the class first initialises."
      ],
      visual: {
        type: "fan",
        from: { i: "🏷️", t: "Cart.carts = 2" },
        to: [
          { i: "🛒", t: "Meera's cart", s: "own total" },
          { i: "🛒", t: "Rohan's cart", s: "own total" }
        ]
      }
    },
    {
      title: "Inner vs static nested",
      points: [
        "Inner class objects carry a hidden link to an outer object.",
        "Static nested classes are just neighbours, no outer object needed.",
        "Prefer static nested unless you really need outer fields."
      ],
      visual: {
        type: "compare",
        left: { i: "🔗", t: "Inner", items: ["outer.new Item()", "sees outer fields", "hidden this$0 link"] },
        right: { i: "🏝️", t: "Static nested", items: ["new Cart.Coupon()", "only static outer", "no hidden link"] }
      }
    },
    {
      title: "final: four meanings",
      points: [
        "final variable: assign once. final method: no overriding.",
        "final class: no subclasses, like String.",
        "final reference: cannot re-point, but the object can still change."
      ],
      visual: {
        type: "chips",
        cols: 2,
        items: [
          ["final int MAX", "assign once"],
          ["final void pay()", "no override"],
          ["final class", "no extends"],
          ["final int[] a", "a[0] can change"]
        ]
      }
    }
  ],

  underTheHood: [
    {
      title: "Every call pushes a frame",
      points: [
        "A frame holds local variables and an operand stack.",
        "Recursive calls stack frames; each return pops one.",
        "Slot 0 of an instance method frame is always this."
      ],
      visual: {
        type: "stack",
        label: "factorial(3) call stack",
        frames: ["factorial n=1 (returns 1)", "factorial n=2", "factorial n=3", "main args"]
      }
    },
    {
      title: "How StackOverflowError happens",
      points: [
        "Each thread gets a fixed-size stack, tunable with -Xss.",
        "Endless recursion keeps pushing frames until no room is left.",
        "The JVM throws StackOverflowError, an Error, not an Exception."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "📞", t: "call", s: "push frame" },
          { i: "📚", t: "no base case", s: "frames pile up" },
          { i: "🧱", t: "stack full", s: "-Xss limit" },
          { i: "💥", t: "StackOverflow", s: "Error thrown" }
        ]
      }
    },
    {
      title: "invokestatic vs invokevirtual",
      points: [
        "Static calls compile to invokestatic: target fixed, no object.",
        "Instance calls use invokevirtual: receiver pushed first, chosen at runtime.",
        "Static fields are stored once with the class, not per object."
      ],
      visual: {
        type: "compare",
        left: { i: "📌", t: "invokestatic", items: ["Coupon.apply(348)", "no this", "bound at compile time"] },
        right: { i: "🎯", t: "invokevirtual", items: ["s.push(10)", "this in slot 0", "looked up at runtime"] }
      }
    }
  ]
};
