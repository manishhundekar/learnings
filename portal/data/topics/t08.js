// Extras for topic 8: Exceptions
export default {
  id: 8,
  analogy: {
    icon: "🏏",
    title: "Fielding every shot on the cricket ground",
    mantra: "Throw, catch, or lose it over the boundary; ground staff always clean up.",
    pairs: [
      ["try", "The batter facing the bowling, where trouble can happen"],
      ["throw", "The ball flying off the bat towards the field"],
      ["catch", "A fielder placed for that exact kind of shot"],
      ["throws", "The captain warning before the over: 'expect bouncers'"],
      ["Uncaught exception", "A ball no fielder stops, racing over the boundary and ending the thread"],
      ["finally", "Ground staff covering the pitch after every match, win or lose"],
    ],
  },
  examples: [
    {
      icon: "🍕",
      title: "Split bill, zero friends",
      scenario: "Splitting a Rs.1200 pizza bill in the group chat works for 4 friends, but what if nobody joins?",
      visual: {
        type: "flow",
        steps: [
          { i: "🧮", t: "split(1200, 0)", s: "friends = 0" },
          { i: "🚨", t: "throw", s: "DivisionByZero" },
          { i: "🥅", t: "catch", s: "prints Oops" },
          { i: "🧹", t: "finally", s: "always runs" }
        ]
      },
      code: {
        file: "BillSplit",
        src: `public class BillSplit {
    static int split(int bill, int friends) throws DivisionByZero {
        if (friends == 0) {
            throw new DivisionByZero("Cannot split Rs." + bill + " among 0 friends");
        }
        return bill / friends;
    }

    public static void main(String[] args) {
        int[] groups = {4, 0};
        for (int friends : groups) {
            try {
                System.out.println("Each pays Rs." + split(1200, friends));
            } catch (DivisionByZero e) {
                System.out.println("Oops: " + e.getMessage());
            } finally {
                System.out.println("Split done for " + friends + " friends");
            }
        }
    }
}

// Our own checked exception
class DivisionByZero extends Exception {
    DivisionByZero(String message) { super(message); }
}`,
        output: `Each pays Rs.300
Split done for 4 friends
Oops: Cannot split Rs.1200 among 0 friends
Split done for 0 friends`
      },
      explain: [
        "DivisionByZero extends Exception, so it is checked: split must declare throws.",
        "throw creates the object on the heap and jumps to the matching catch.",
        "finally runs on both paths: normal return and caught exception."
      ],
      takeaway: "throw raises, throws warns, catch handles, finally cleans."
    },
    {
      icon: "🐞",
      title: "Five classic runtime bugs",
      scenario: "An exam results app hits a zero, a bad roll index, a missing name, a typo '9O' and a wrong cast.",
      visual: {
        type: "chips",
        cols: 2,
        items: [
          ["➗ Arithmetic", "marks[1] / 0"],
          ["📏 ArrayIndex...", "marks[3], length 3"],
          ["🕳️ NullPointer", "null.length()"],
          ["🔤 NumberFormat", "parseInt(\"9O\")"],
          ["🎭 ClassCast", "(Integer) \"99\""]
        ]
      },
      code: {
        file: "BugHunt",
        src: `public class BugHunt {
    public static void main(String[] args) {
        int[] marks = {91, 78, 85};
        String name = null;
        Object score = "99";
        Runnable[] bugs = {
            () -> System.out.println(marks[1] / 0),
            () -> System.out.println(marks[3]),
            () -> System.out.println(name.length()),
            () -> System.out.println(Integer.parseInt("9O")),
            () -> System.out.println((Integer) score)
        };
        int caught = 0;
        for (Runnable bug : bugs) {
            try {
                bug.run();
            } catch (RuntimeException e) {
                caught++;
                System.out.println(caught + ". " + e.getClass().getSimpleName());
            }
        }
        System.out.println("Caught " + caught + " of " + bugs.length + ", app still alive");
    }
}`,
        output: `1. ArithmeticException
2. ArrayIndexOutOfBoundsException
3. NullPointerException
4. NumberFormatException
5. ClassCastException
Caught 5 of 5, app still alive`
      },
      explain: [
        "All five extend RuntimeException, so they are unchecked: no throws needed.",
        "One catch of the parent type handles every child exception.",
        "The JVM creates these objects itself when a rule is broken."
      ],
      takeaway: "Unchecked exceptions usually mean a bug to fix."
    },
    {
      icon: "🚆",
      title: "Nested try at Tatkal",
      scenario: "IRCTC Tatkal booking: valid seat, seat that does not exist, and a typo 'two' instead of a number.",
      visual: {
        type: "flow",
        steps: [
          { i: "🎫", t: "inner try", s: "seats[5]" },
          { i: "🙅", t: "inner catch", s: "only NPE, skip" },
          { i: "⬆️", t: "outer catches", s: "checked in order" },
          { i: "⏳", t: "waitlisted", s: "app continues" }
        ]
      },
      code: {
        file: "TatkalBooking",
        src: `public class TatkalBooking {
    static String[] seats = {"S1-12", "S1-13"};

    static void book(String passenger, String seatNo) {
        try {
            int i = Integer.parseInt(seatNo);
            try {
                System.out.println(passenger + " -> " + seats[i]);
            } catch (NullPointerException e) {
                System.out.println("Inner: no seat chart");
            }
        } catch (NumberFormatException e) {
            System.out.println(passenger + ": bad seat number '" + seatNo + "'");
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println(passenger + ": seat " + seatNo + " not found, waitlisted");
        }
    }

    public static void main(String[] args) {
        book("Aarav", "0");
        book("Meera", "5");
        book("Rohan", "two");
    }
}`,
        output: `Aarav -> S1-12
Meera: seat 5 not found, waitlisted
Rohan: bad seat number 'two'`
      },
      explain: [
        "Inner catch handles only NullPointerException, so others bubble outward.",
        "Outer catch clauses are tested top to bottom; first match wins.",
        "After handling, book() returns normally and main keeps going."
      ],
      takeaway: "Unmatched exceptions climb to the next enclosing try."
    },
    {
      icon: "🛵",
      title: "Chained failure on delivery",
      scenario: "Your biryani order fails. The app shows 'order failed', but support needs the real cause: bank timeout.",
      visual: {
        type: "memory",
        stack: [{ name: "e", type: "OrderFailedException", ref: "h1" }],
        heap: [
          { id: "h1", type: "OrderFailedException", fields: [["message", "\"Biryani order failed\""], ["cause", "->h2"]] },
          { id: "h2", type: "IllegalStateException", fields: [["message", "\"Bank gateway timeout\""], ["cause", "null"]] }
        ]
      },
      code: {
        file: "OrderTracker",
        src: `public class OrderTracker {
    static void chargeCard() {
        throw new IllegalStateException("Bank gateway timeout");
    }

    static void placeOrder(String dish) throws OrderFailedException {
        try {
            chargeCard();
        } catch (IllegalStateException e) {
            OrderFailedException ofe = new OrderFailedException(dish + " order failed");
            ofe.initCause(e); // link the real reason
            throw ofe;
        }
    }

    public static void main(String[] args) {
        try {
            placeOrder("Biryani");
        } catch (OrderFailedException e) {
            System.out.println("App shows : " + e.getMessage());
            Throwable root = e.getCause();
            System.out.println("Root cause: " + root.getClass().getSimpleName() + " - " + root.getMessage());
            try {
                e.initCause(new RuntimeException("again"));
            } catch (IllegalStateException twice) {
                System.out.println("initCause twice? " + twice.getClass().getSimpleName());
            }
        }
    }
}

class OrderFailedException extends Exception {
    OrderFailedException(String msg) { super(msg); }
}`,
        output: `App shows : Biryani order failed
Root cause: IllegalStateException - Bank gateway timeout
initCause twice? IllegalStateException`
      },
      explain: [
        "initCause stores a reference from the new exception to the original.",
        "getCause() follows that link back to the root problem.",
        "A cause can be set only once; a second call throws."
      ],
      takeaway: "Wrap low-level errors, but always keep the cause."
    }
  ],
  interview: [
    {
      q: "Checked vs unchecked exceptions?",
      a: "Checked exceptions (IOException, custom Exception subclasses) must be caught or declared with throws. Unchecked ones (RuntimeException, Error and their subclasses) are not forced by the compiler.",
      tip: "Give one example of each and say 'compile-time check'.",
      level: "easy"
    },
    {
      q: "final vs finally vs finalize?",
      a: "final blocks reassignment, overriding or inheritance. finally is a block that runs after try, error or not. finalize() was a GC cleanup hook, deprecated since Java 9.",
      tip: "Saying finalize is deprecated, use try-with-resources, earns bonus points.",
      level: "easy"
    },
    {
      q: "throw vs throws?",
      a: "throw is a statement that raises one exception object: throw new X(). throws sits in the method signature and lists exceptions the method may pass to its caller.",
      tip: "throw = action inside the body; throws = warning label on the signature.",
      level: "medium"
    },
    {
      q: "Does finally run if the try block has a return?",
      a: "Yes. The return value is saved, finally runs, then the method returns. finally is skipped only if the JVM stops, for example System.exit() or a crash.",
      tip: "Trap: System.exit() inside try skips finally.",
      level: "medium"
    },
    {
      q: "What happens if finally also has a return?",
      a: "finally's return wins. It replaces the try's return value and silently swallows any exception thrown in try or catch. Never return from finally.",
      tip: "Show you know it swallows exceptions, not only values.",
      level: "hard"
    },
    {
      q: "Should a custom exception extend Exception or RuntimeException?",
      a: "Extend Exception when the caller can reasonably recover, like insufficient balance. Extend RuntimeException for programming errors, or when forced try/catch everywhere only adds noise.",
      tip: "Justify with recoverability, not personal taste.",
      level: "hard"
    }
  ],
  pitfalls: [
    {
      title: "Parent catch before child",
      bad: `try { load(); }
catch (Exception e) { }
catch (IOException e) { } // error`,
      good: `try { load(); }
catch (IOException e) { }
catch (Exception e) { }`,
      why: "Exception already catches IOException, so the second catch is unreachable: compile error."
    },
    {
      title: "Silent empty catch",
      bad: `try { pay(); }
catch (Exception e) { }`,
      good: `try { pay(); }
catch (PaymentException e) {
    System.out.println("Failed: " + e.getMessage());
}`,
      why: "An empty catch hides the bug; the user never learns the payment failed."
    },
    {
      title: "Losing the original cause",
      bad: `catch (SQLException e) {
    throw new OrderException("failed");
}`,
      good: `catch (SQLException e) {
    throw new OrderException("failed", e);
}`,
      why: "Without the cause, the stack trace hides the real root problem."
    }
  ],
  quizMore: [
    {
      q: "An exception nobody catches reaches the top of main. What happens?",
      options: ["It is silently ignored", "Default handler prints the stack trace and the thread ends", "The program restarts", "Compile error"],
      answer: 1,
      why: "The JVM's default handler prints name, message and trace to stderr, then the thread dies."
    },
    {
      q: "Which one is a checked exception?",
      options: ["ArithmeticException", "NullPointerException", "IOException", "ClassCastException"],
      answer: 2,
      why: "IOException extends Exception directly; the other three extend RuntimeException."
    },
    {
      q: "e.getCause() returns...",
      options: ["The exception that caused e", "The message text", "The stack trace", "Always null"],
      answer: 0,
      why: "getCause() follows the chain set by initCause() or a (message, cause) constructor."
    }
  ],
  deep: [
    {
      title: "Checked vs unchecked",
      points: [
        "Checked: the compiler forces handle-or-declare before the program runs.",
        "Unchecked: usually bugs; fix the code instead of catching.",
        "Errors like OutOfMemoryError are unchecked too, and rarely caught."
      ],
      visual: {
        type: "compare",
        left: { i: "📋", t: "Checked", items: ["extends Exception", "catch or throws", "IOException, custom"] },
        right: { i: "🏃", t: "Unchecked", items: ["extends RuntimeException", "compiler stays quiet", "NPE, ArithmeticException"] }
      }
    },
    {
      title: "Uncaught: the default handler",
      points: [
        "No matching catch anywhere? The exception leaves main.",
        "The default handler prints name, message and stack trace to stderr.",
        "That thread dies; other non-daemon threads keep running."
      ],
      visual: {
        type: "stack",
        label: "Exception in thread \"main\"",
        frames: [
          "ArithmeticException: / by zero",
          "at Demo.c(Demo.java:3)",
          "at Demo.b(Demo.java:2)",
          "at Demo.main(Demo.java:5)"
        ]
      }
    },
    {
      title: "Catch order: child first",
      points: [
        "javac reads catch clauses top-down; parent before child is a compile error.",
        "Multi-catch (A | B e) cannot list a parent and its child together.",
        "Most specific first, catch-all Exception last."
      ],
      visual: {
        type: "flow",
        steps: [
          { i: "🎯", t: "NumberFormat", s: "most specific" },
          { i: "🏃", t: "Runtime", s: "broader" },
          { i: "⚠️", t: "Exception", s: "catch-all last" }
        ]
      }
    }
  ],
  underTheHood: [
    {
      title: "The exception table",
      points: [
        "try adds no checks on the happy path; javac writes a table instead.",
        "Each row: from pc, to pc, handler pc, type. Real row from BillSplit.main.",
        "On a throw, the JVM scans rows for a matching range and type."
      ],
      visual: {
        type: "chips",
        cols: 4,
        items: [["from 32", "try starts (pc)"], ["to 51", "try ends"], ["target 67", "catch code"], ["DivisionByZero", "type to match"]]
      }
    },
    {
      title: "athrow and stack unwinding",
      points: [
        "throw compiles to the single bytecode athrow.",
        "No handler row in this frame? The frame is popped, caller checked.",
        "Bottom of the stack reached? The default handler prints the trace."
      ],
      visual: {
        type: "stack",
        label: "unwinding after athrow",
        frames: ["split(): no matching row, popped", "main(): row matches, jump to catch", "JVM default handler (not needed)"]
      }
    },
    {
      title: "finally is copied by javac",
      points: [
        "There is no finally bytecode; javac duplicates the block.",
        "One copy after try, one after each catch.",
        "A hidden catch-any copy runs finally, then rethrows with athrow."
      ],
      visual: {
        type: "fan",
        from: { i: "🧹", t: "finally { }" },
        to: [
          { i: "✅", t: "try exit", s: "copy 1" },
          { i: "🥅", t: "catch exit", s: "copy 2" },
          { i: "💥", t: "any exception", s: "copy 3 + rethrow" }
        ]
      }
    }
  ]
};
