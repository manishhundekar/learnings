// In-depth lessons for topic 8, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "exception-fundamentals",
    title: "Exception handling fundamentals",
    icon: "🚨",
    hook: "You order 12 cups of chai for a table of 0 friends. The cashier cannot split it, so instead of a wrong number you get a clear 'this cannot happen' slip.",
    remember: "An exception is a fire alarm: normal flow stops, control jumps straight to the matching handler.",
    explain: [
      "An exception is a problem that happens while the program is running: dividing by zero, reading a missing file, using a null reference. Java does not return a garbage value. It creates an exception object that describes the problem and throws it.",
      "That object carries three things: its type (the class, like ArithmeticException), a message (like '/ by zero') and a stack trace (the list of method calls that led to the problem).",
      "Normal flow runs line after line. Exceptional flow jumps: the rest of the current block is skipped and Java searches backwards through the calling methods for a handler (a catch block) that accepts this type. If it finds one, the program carries on from there. That is the whole idea: keep the error handling separate from the happy path."
    ],
    visual: {
      type: "compare",
      left: { i: "🛣️", t: "Normal flow", items: ["line 1 runs", "line 2 runs", "method returns a value", "caller continues on the next line"] },
      right: { i: "🪂", t: "Exceptional flow", items: ["a line throws an exception object", "remaining lines in the block are skipped", "Java searches callers for a matching catch", "the catch runs, then code after it continues"] }
    },
    code: {
      file: "ChaiOrderFlow",
      src: `public class ChaiOrderFlow {
    static int cupsPerPerson(int cups, int friends) {
        return cups / friends;
    }

    public static void main(String[] args) {
        System.out.println("Order 1: " + cupsPerPerson(12, 4) + " cups each");
        try {
            System.out.println("Order 2: " + cupsPerPerson(12, 0) + " cups each");
            System.out.println("This line is skipped");
        } catch (ArithmeticException e) {
            System.out.println("Caught an object of type " + e.getClass().getSimpleName());
            System.out.println("Its message: " + e.getMessage());
        }
        System.out.println("Cafe still open, next order please");
    }
}`,
      output: `Order 1: 3 cups each
Caught an object of type ArithmeticException
Its message: / by zero
Cafe still open, next order please`
    },
    behind: [
      ["javac", "cups / friends compiles to a single idiv instruction. javac adds nothing extra for the happy path; checking for zero is the JVM's job."],
      ["JVM", "When idiv sees a zero divisor it cannot produce a number, so it creates an ArithmeticException with the message '/ by zero' and starts looking for a handler."],
      ["Memory", "The exception is an ordinary object on the heap. Its constructor calls fillInStackTrace, which records every frame on the thread's stack at that exact moment."],
      ["Runtime", "The JVM checks cupsPerPerson's exception table: no entry, so that frame is popped. main's table has an entry covering the call for ArithmeticException, so execution jumps to the catch code and normal flow resumes from there."]
    ],
    rules: [
      "An exception is an object: an instance of Throwable or one of its subclasses.",
      "Once a line throws, the rest of that block is skipped. Java never goes back to retry it.",
      "After a catch finishes, the program continues with the code after the try-catch."
    ],
    mistake: {
      bad: `int i = 0;
try {
    while (true) System.out.println(menu[i++]);
} catch (ArrayIndexOutOfBoundsException e) { }`,
      good: `for (int i = 0; i < menu.length; i++) {
    System.out.println(menu[i]);
}`,
      why: "Exceptions are for unexpected situations, not normal loop endings. Using them as control flow is slow (a stack trace is built every time) and hides real bugs."
    },
    tip: "Define it in one line: 'An exception is an object that represents an error at run time; the JVM unwinds the call stack until it finds a matching catch, otherwise the thread dies.' Then mention type, message and stack trace.",
    check: {
      q: "Inside a try, a line throws and a matching catch exists. What happens to the lines after it inside the try?",
      options: ["They run after the catch finishes", "They are skipped", "They run before the catch", "The program stops"],
      answer: 1,
      why: "Control jumps straight to the catch. The remaining try lines are skipped for good; execution continues after the whole try-catch."
    }
  },
  {
    id: "exception-types",
    title: "Exception types: checked and unchecked",
    icon: "🌳",
    hook: "A spilled cup is your fault, a power cut is the building's fault, and a late milk delivery is something you should plan for. Java sorts problems the same way.",
    remember: "Checked is forecast rain: compiler insists you carry an umbrella. Unchecked is tripping over your laces.",
    explain: [
      "Every exception class descends from Throwable. It has two children. Error means the JVM or the machine is in trouble (out of memory, stack overflow); ordinary code should not try to fix it. Exception means a problem your program can reasonably deal with.",
      "Under Exception sits RuntimeException. These are usually programming bugs: null references, bad indexes, dividing by zero. Fix the code instead of catching them everywhere.",
      "That gives the key split. Checked exceptions (Exception and its subclasses, except RuntimeException) are things that can go wrong even in perfect code, like a missing file, so the compiler forces you to catch or declare them. Unchecked exceptions (RuntimeException, Error and their subclasses) are not forced."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🧬", t: "Throwable", s: "message + stack trace + cause",
        c: [
          { i: "🔥", t: "Error", s: "unchecked, JVM trouble", c: [{ i: "💾", t: "OutOfMemoryError" }, { i: "🌀", t: "StackOverflowError" }] },
          {
            i: "⚠️", t: "Exception", s: "checked", c: [
              { i: "📁", t: "IOException", s: "checked" },
              { i: "⏰", t: "InterruptedException", s: "checked" },
              { i: "🐞", t: "RuntimeException", s: "unchecked", c: [{ i: "➗", t: "ArithmeticException" }, { i: "🕳️", t: "NullPointerException" }] }
            ]
          }
        ]
      }
    },
    code: {
      file: "ExceptionFamily",
      src: `import java.io.IOException;

public class ExceptionFamily {
    static String chain(Class<?> c) {
        StringBuilder sb = new StringBuilder(c.getSimpleName());
        for (Class<?> p = c.getSuperclass(); p != Object.class; p = p.getSuperclass()) {
            sb.append(" -> ").append(p.getSimpleName());
        }
        return sb.toString();
    }

    static String kind(Class<?> c) {
        boolean unchecked = RuntimeException.class.isAssignableFrom(c) || Error.class.isAssignableFrom(c);
        return unchecked ? "unchecked" : "checked";
    }

    public static void main(String[] args) {
        Class<?>[] types = { ArithmeticException.class, IOException.class, StackOverflowError.class, InterruptedException.class };
        for (Class<?> c : types) {
            System.out.println(chain(c) + " [" + kind(c) + "]");
        }
    }
}`,
      output: `ArithmeticException -> RuntimeException -> Exception -> Throwable [unchecked]
IOException -> Exception -> Throwable [checked]
StackOverflowError -> VirtualMachineError -> Error -> Throwable [unchecked]
InterruptedException -> Exception -> Throwable [checked]`
    },
    behind: [
      ["javac", "Checked versus unchecked is decided only by the class hierarchy. Anything under RuntimeException or Error is unchecked; every other Throwable is checked, and javac refuses to compile code that ignores it."],
      ["JVM", "The JVM has no idea what 'checked' means. At run time every Throwable is thrown, unwound and caught in exactly the same way. The rule lives purely in the compiler."],
      ["Memory", "HotSpot pre-allocates some OutOfMemoryError objects at startup, because when memory has truly run out there may be no room left to create a new one."],
      ["Threads", "StackOverflowError is raised when a thread's own stack is full, usually from runaway recursion. Each thread has its own stack, so one thread overflowing does not touch the others."]
    ],
    rules: [
      "Throwable is the root; only Throwables can be thrown or caught.",
      "Checked = Exception and subclasses, minus RuntimeException. Must be caught or declared.",
      "Unchecked = RuntimeException, Error and their subclasses. Not forced by the compiler.",
      "Do not catch Error in normal code; there is rarely a safe way to recover."
    ],
    mistake: {
      bad: `try {
    loadMenu();
} catch (Throwable t) {
    System.out.println("Something failed");
}`,
      good: `try {
    loadMenu();
} catch (IOException e) {
    System.out.println("Menu file problem: " + e.getMessage());
}`,
      why: "Catching Throwable also swallows Errors like OutOfMemoryError and hides bugs. Catch the most specific type you can actually handle."
    },
    tip: "Asked 'checked vs unchecked?' answer: checked are verified at compile time and represent recoverable conditions outside your control (IOException); unchecked are subclasses of RuntimeException or Error, usually bugs (NullPointerException). Add that the JVM treats both the same at run time.",
    check: {
      q: "Which of these must be caught or declared with throws?",
      options: ["NullPointerException", "IOException", "StackOverflowError", "ArithmeticException"],
      answer: 1,
      why: "IOException extends Exception but not RuntimeException, so it is checked. The other three are unchecked (RuntimeException or Error subclasses)."
    }
  },
  {
    id: "uncaught-exceptions",
    title: "Uncaught exceptions",
    icon: "💀",
    hook: "If nobody in the café catches a falling tray, it hits the floor and the whole order is gone. An exception nobody catches does the same to its thread.",
    remember: "Uncaught exception: a hot potato tossed up each caller. If main drops it, the thread ends.",
    explain: [
      "If no method on the call stack has a matching catch, the exception is uncaught. Java then hands it to the default handler, which prints a report like 'Exception in thread \"main\" java.lang.ArithmeticException: / by zero', followed by the stack trace, and the thread ends right there.",
      "When that thread is main, the program stops and the java command exits with status code 1 (failure). The stack trace is a gift: the top line says what went wrong and where, and the lines below show who called whom.",
      "In the demo the risky work runs in a separate thread called scorer, with a handler that prints the same kind of report to normal output. scorer dies, but main is a different thread, so it carries on and finishes normally. In a real crash you would see this report on the error stream."
    ],
    visual: {
      type: "stack",
      label: "scorer thread stack when 120 / 0 happens",
      frames: ["Thread.run()", "report()  no catch, popped second", "average()  120 / 0 thrown here, popped first"]
    },
    code: {
      file: "UncaughtDemo",
      src: `public class UncaughtDemo {
    static int average(int total, int count) {
        return total / count;
    }

    static void report() {
        System.out.println("Average runs: " + average(120, 0));
    }

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(UncaughtDemo::report, "scorer");
        worker.setUncaughtExceptionHandler((t, e) -> {
            System.out.println("Exception in thread \\"" + t.getName() + "\\" " + e);
            for (StackTraceElement f : e.getStackTrace()) {
                if (f.getClassName().equals("UncaughtDemo")) {
                    System.out.println("    at " + f.getMethodName() + " (line " + f.getLineNumber() + ")");
                }
            }
        });
        worker.start();
        worker.join();
        System.out.println("scorer alive? " + worker.isAlive());
        System.out.println("main finished normally");
    }
}`,
      output: `Exception in thread "scorer" java.lang.ArithmeticException: / by zero
    at average (line 3)
    at report (line 7)
scorer alive? false
main finished normally`
    },
    behind: [
      ["JVM", "idiv throws inside average. Its exception table has no entry, so the frame is popped. report has none either, so it is popped too, then Thread.run. Each popped frame's local variables are simply thrown away."],
      ["Threads", "When the thread's stack is empty, the JVM calls that thread's UncaughtExceptionHandler. If none is set it asks the ThreadGroup, whose default prints 'Exception in thread ...' plus the trace to System.err."],
      ["Runtime", "Only the thread that owned the stack dies. If main dies this way, the launcher waits for any other non-daemon threads and then exits with status 1. Here scorer died, so main exits with 0."],
      ["Memory", "The trace printed was captured when the exception object was constructed, not when it was printed, so it shows exactly where the problem was born."]
    ],
    rules: [
      "Uncaught means no matching catch anywhere on that thread's stack.",
      "The default handler prints the type, message and stack trace, then ends the thread.",
      "Read a stack trace from the top: the first 'at' line is where it was thrown."
    ],
    mistake: {
      bad: `public static void main(String[] args) {
    int avg = 120 / Integer.parseInt(args[0]);
    System.out.println(avg);
}`,
      good: `public static void main(String[] args) {
    if (args.length == 0 || args[0].equals("0")) {
        System.out.println("Pass a non-zero count");
        return;
    }
    System.out.println(120 / Integer.parseInt(args[0]));
}`,
      why: "Letting user input crash main with a raw stack trace is unfriendly and exits with code 1. Validate input or catch the exception and print a helpful message."
    },
    tip: "Explain a stack trace confidently: 'Top line is the exception type and message, the first at-line is where it was thrown, lower lines are the callers.' Interviewers love candidates who read traces from the top instead of panicking.",
    check: {
      q: "main throws an exception that nobody catches. What is the exit status of the java command?",
      options: ["0", "1", "-1", "It never exits"],
      answer: 1,
      why: "The default handler prints the trace, main's thread dies, and the launcher reports failure with exit code 1."
    }
  },
  {
    id: "try-catch",
    title: "Using try and catch",
    icon: "🥅",
    hook: "UPI apps never crash when you type 'fifty' in the amount box. They catch the bad input and politely ask again.",
    remember: "try is the tightrope, catch is the safety net: slip and the net saves the show.",
    explain: [
      "Put the risky code inside try { }. Right after it, add catch (SomeException e) { } with the code that should run if that problem happens.",
      "If nothing goes wrong, the catch block is skipped completely. If something goes wrong, the rest of the try is skipped, the catch runs, and the program continues after the catch. The program survives and keeps serving the next customer.",
      "Keep the try small, around just the lines that can fail, and do something useful in the catch: show a message, use a default, or retry. A loop with a try inside lets one bad input be skipped while the rest still get processed."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "🧪", t: "try", s: "parseInt(\"fifty\")" },
        { i: "💥", t: "throws", s: "NumberFormatException" },
        { i: "⏭️", t: "skip", s: "rest of try" },
        { i: "🥅", t: "catch", s: "type matches, runs" },
        { i: "➡️", t: "continue", s: "next loop round" }
      ]
    },
    code: {
      file: "UpiAmounts",
      src: `public class UpiAmounts {
    public static void main(String[] args) {
        String[] typed = { "250", "1,200", "99", "fifty" };
        int total = 0;
        for (String s : typed) {
            try {
                int amount = Integer.parseInt(s);
                total += amount;
                System.out.println("Accepted Rs " + amount);
            } catch (NumberFormatException e) {
                System.out.println("Rejected '" + s + "', please type digits only");
            }
        }
        System.out.println("Total paid: Rs " + total);
    }
}`,
      output: `Accepted Rs 250
Rejected '1,200', please type digits only
Accepted Rs 99
Rejected 'fifty', please type digits only
Total paid: Rs 349`
    },
    behind: [
      ["javac", "The try body compiles as plain straight-line code. javac adds one row to main's exception table: from and to (the bytecode range of the try), target (where the catch code starts) and type (NumberFormatException)."],
      ["Runtime", "On the happy path no extra instruction runs at all, so a try block costs almost nothing. The cost is paid only when something is actually thrown, mainly for building the stack trace."],
      ["JVM", "parseInt executes athrow deep inside the Integer class. The JVM pops parseInt's frame, finds main's row whose range covers the call and whose type matches, clears the operand stack, pushes the exception reference and jumps to target."],
      ["Memory", "e is just a local variable slot in main's frame holding a reference to the exception object on the heap. It exists only inside the catch block."]
    ],
    rules: [
      "A try must be followed by at least one catch or a finally.",
      "Variables declared inside try are not visible in catch; declare them before the try if both need them.",
      "Wrap only the lines that can fail, not the whole method.",
      "Never leave a catch block empty."
    ],
    mistake: {
      bad: `try {
    amount = Integer.parseInt(input);
} catch (NumberFormatException e) { }`,
      good: `try {
    amount = Integer.parseInt(input);
} catch (NumberFormatException e) {
    System.out.println("Not a number: " + input);
    amount = 0;
}`,
      why: "An empty catch swallows the error silently. The program carries on with wrong data and you never learn why."
    },
    tip: "If asked 'does try-catch slow down Java?' say: entering a try is free because handlers live in a separate exception table; only actually throwing is expensive, mostly due to stack trace capture. So use exceptions for rare events, not everyday logic.",
    check: {
      q: "What does this print? try { System.out.print(\"A\"); int x = 5 / 0; System.out.print(\"B\"); } catch (ArithmeticException e) { System.out.print(\"C\"); } System.out.print(\"D\");",
      options: ["ABCD", "ACD", "AC", "ABD"],
      answer: 1,
      why: "A prints, 5 / 0 throws so B is skipped, the catch prints C, then the code after the try-catch prints D."
    }
  },
  {
    id: "exception-description",
    title: "Displaying a description of an exception",
    icon: "🔎",
    hook: "'Payment failed' is useless. 'Payment failed: card blocked, tried at 10:42 in checkout' tells you exactly what to fix.",
    remember: "Printing e is a parcel label: exception type and message; printStackTrace() adds the full delivery route.",
    explain: [
      "Every exception can describe itself. Printing e directly calls toString(), which gives the full class name followed by the message, for example java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 3.",
      "getMessage() returns only the message part, and it can be null for some exceptions. getStackTrace() returns an array of StackTraceElement objects, each holding a class, method, file and line number, so you can show exactly where the problem started.",
      "printStackTrace() prints everything, but to System.err, the error stream, not System.out. That is perfect for logs and debugging. For user-facing messages pick the parts you need and print them yourself."
    ],
    visual: {
      type: "chips",
      cols: 3,
      items: [
        ["toString()", "type + message"],
        ["getMessage()", "message only, may be null"],
        ["getClass().getName()", "full type name"],
        ["getStackTrace()", "array of frames"],
        ["printStackTrace()", "full report to System.err"],
        ["getCause()", "the deeper reason, if any"]
      ]
    },
    code: {
      file: "MetroCardError",
      src: `public class MetroCardError {
    static int[] balances = { 120, 45, 300 };

    static int balanceOf(int cardIndex) {
        return balances[cardIndex];
    }

    public static void main(String[] args) {
        try {
            System.out.println("Balance: " + balanceOf(5));
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("toString(): " + e);
            System.out.println("getMessage(): " + e.getMessage());
            System.out.println("type only: " + e.getClass().getSimpleName());
            StackTraceElement top = e.getStackTrace()[0];
            System.out.println("thrown in: " + top.getMethodName() + "(), line " + top.getLineNumber());
            System.out.println("frames recorded: " + e.getStackTrace().length);
        }
    }
}`,
      output: `toString(): java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 3
getMessage(): Index 5 out of bounds for length 3
type only: ArrayIndexOutOfBoundsException
thrown in: balanceOf(), line 5
frames recorded: 2`
    },
    behind: [
      ["Memory", "Throwable stores the message in a private field called detailMessage, set by the constructor. getMessage() returns it; toString() returns the class name, plus ': ' and the message when it is not null."],
      ["JVM", "fillInStackTrace captures the frames in a compact internal form when the object is built. They are turned into StackTraceElement objects only when you call getStackTrace() or print the trace, which saves time if nobody looks."],
      ["javac", "Line numbers come from the LineNumberTable that javac writes into each method in the class file, mapping bytecode offsets back to source lines."],
      ["Runtime", "System.out and System.err are two separate streams. Terminals show both, but they can interleave out of order, and tools often capture them separately. That is why printStackTrace output may appear in a different place."]
    ],
    rules: [
      "Printing e shows type and message; prefer it over getMessage() alone.",
      "getMessage() may return null, so never call methods on it without checking.",
      "printStackTrace() writes to System.err; use a logger in real projects."
    ],
    mistake: {
      bad: `catch (Exception e) {
    System.out.println(e.getMessage().toUpperCase());
}`,
      good: `catch (Exception e) {
    System.out.println("Failed: " + e);
}`,
      why: "Some exceptions have no message, so getMessage() returns null and calling toUpperCase() on it throws a brand new NullPointerException inside your catch."
    },
    tip: "Mention that since Java 14 NullPointerException messages are 'helpful': the JVM analyses the bytecode and says which variable was null, like 'Cannot invoke String.length() because s is null'. It shows you follow modern Java.",
    check: {
      q: "What does System.out.println(new IllegalStateException()); print?",
      options: ["null", "java.lang.IllegalStateException", "java.lang.IllegalStateException: null", "IllegalStateException"],
      answer: 1,
      why: "toString() adds ': message' only when the message is not null. With no message you get just the fully qualified class name."
    }
  },
  {
    id: "multiple-catch",
    title: "Multiple catch clauses",
    icon: "🧺",
    hook: "The hostel mess has different counters for veg, non-veg and Jain food. Each problem in your code can also go to its own counter.",
    remember: "Catch blocks are sorting bins checked top-down: specific bins first, the catch-all Exception bin last.",
    explain: [
      "One try can be followed by many catch blocks, one per kind of problem. When something is thrown, Java checks the catches from top to bottom and runs only the first one whose type matches (the same class or a parent class).",
      "Because a parent class matches all its children, order matters: put specific types first and general ones like RuntimeException or Exception last. If you put the general one first, the specific one below can never run, and javac refuses to compile it.",
      "When two exceptions need the same handling, join them with a pipe in a multi-catch: catch (NumberFormatException | ArrayIndexOutOfBoundsException e). Less copy-paste, same behaviour."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "💥", t: "thrown", s: "ArithmeticException" },
        { i: "1️⃣", t: "catch NumberFormat | ArrayIndex", s: "no match, skip" },
        { i: "2️⃣", t: "catch ArithmeticException", s: "match, runs" },
        { i: "3️⃣", t: "catch RuntimeException", s: "never checked" }
      ]
    },
    code: {
      file: "HostelMess",
      src: `public class HostelMess {
    static int[] plates = { 40, 35, 50 };

    static int perStudent(String block, String students) {
        int idx = Integer.parseInt(block);
        return plates[idx] / Integer.parseInt(students);
    }

    public static void main(String[] args) {
        String[][] requests = { { "1", "7" }, { "A", "5" }, { "2", "0" }, { "9", "4" } };
        for (String[] r : requests) {
            try {
                System.out.println("Block " + r[0] + ": " + perStudent(r[0], r[1]) + " plates each");
            } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
                System.out.println("Block " + r[0] + ": bad block (" + e.getClass().getSimpleName() + ")");
            } catch (ArithmeticException e) {
                System.out.println("Block " + r[0] + ": no students, cannot divide");
            } catch (RuntimeException e) {
                System.out.println("Block " + r[0] + ": something else went wrong");
            }
        }
    }
}`,
      output: `Block 1: 5 plates each
Block A: bad block (NumberFormatException)
Block 2: no students, cannot divide
Block 9: bad block (ArrayIndexOutOfBoundsException)`
    },
    behind: [
      ["javac", "Each catch becomes a row in main's exception table, in the order written. A multi-catch becomes one row per type, all pointing to the same target code, so there is no duplicated handler."],
      ["JVM", "On a throw, the JVM scans the rows top to bottom and takes the first one whose range covers the throwing instruction and whose type is the exception's class or a superclass of it."],
      ["javac", "If an earlier catch already covers a later one, javac reports 'exception has already been caught'. In a multi-catch the types must not be parent and child, and e is implicitly final."]
    ],
    rules: [
      "Only the first matching catch runs.",
      "Order catches from most specific to most general.",
      "Multi-catch: catch (A | B e), where A and B are not related by inheritance.",
      "In a multi-catch the variable e is final and cannot be reassigned."
    ],
    mistake: {
      bad: `try {
    share = total / people;
} catch (Exception e) {
    System.out.println("General problem");
} catch (ArithmeticException e) {
    System.out.println("Divide by zero");
}`,
      good: `try {
    share = total / people;
} catch (ArithmeticException e) {
    System.out.println("Divide by zero");
} catch (Exception e) {
    System.out.println("General problem");
}`,
      why: "Exception already catches ArithmeticException, so the second catch is unreachable. javac rejects it with a compile error."
    },
    tip: "If asked about multi-catch, mention three facts: it was added in Java 7, the alternatives cannot be subclasses of each other, and the catch parameter is implicitly final. That level of detail stands out.",
    check: {
      q: "Which of these compiles?",
      options: [
        "catch (Exception e) {} catch (ArithmeticException e) {}",
        "catch (ArithmeticException | RuntimeException e) {}",
        "catch (ArithmeticException e) {} catch (Exception e) {}",
        "catch (Exception | IllegalStateException e) {}"
      ],
      answer: 2,
      why: "Specific before general is legal. The first option has an unreachable catch, and the second and fourth combine a parent and its child in one multi-catch, which is not allowed."
    }
  },
  {
    id: "nested-try",
    title: "Nested try statements",
    icon: "🪆",
    hook: "In the exam hall the invigilator handles small issues, and only bigger ones go up to the chief examiner. Nested try blocks pass problems up in the same way.",
    remember: "Nested try is defence then goalkeeper: what the inner catch misses, the outer catch can stop.",
    explain: [
      "A try block can sit inside another try block. When something is thrown, the inner try's catches get the first chance. If none of them match, the exception moves out to the outer try's catches.",
      "If the inner catch handles it, the outer try never even notices and keeps running. If the inner catch does not match, the rest of the outer try is skipped too, and the outer catch runs.",
      "Nesting also happens without you seeing it: when main calls a method inside a try, every try inside that method is nested within main's try. Java always searches from the innermost handler outward. Keep visible nesting shallow, though; two levels is usually the limit before you should extract a method."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🧱", t: "outer try", s: "catch NullPointerException",
        c: [
          {
            i: "🔲", t: "inner try", s: "catch NumberFormatException",
            c: [
              { i: "🔢", t: "\"abc\"", s: "inner catch handles it" },
              { i: "🕳️", t: "null", s: "inner cannot match, outer catches" }
            ]
          }
        ]
      }
    },
    code: {
      file: "ExamHall",
      src: `public class ExamHall {
    public static void main(String[] args) {
        String[] marks = { "78", "abc", null };
        for (String m : marks) {
            try {
                System.out.println("Checking: " + m);
                try {
                    int value = Integer.parseInt(m.trim());
                    System.out.println("  inner: marks = " + value);
                } catch (NumberFormatException e) {
                    System.out.println("  inner caught: not a number");
                }
                System.out.println("  outer: moving on");
            } catch (NullPointerException e) {
                System.out.println("  outer caught: answer sheet missing");
            }
        }
    }
}`,
      output: `Checking: 78
  inner: marks = 78
  outer: moving on
Checking: abc
  inner caught: not a number
  outer: moving on
Checking: null
  outer caught: answer sheet missing`
    },
    behind: [
      ["javac", "Both tries become rows in the same exception table. The inner try's row is written above the outer try's row, so for an instruction inside both ranges the inner handler is checked first."],
      ["JVM", "For null, m.trim() throws NullPointerException. The inner row covers that instruction but its type does not match, so the JVM moves to the next row: the outer one, which matches."],
      ["Runtime", "Since Java 14 the JVM builds a helpful NullPointerException message by analysing the bytecode, naming the method it tried to call (String.trim()) and the variable that was null."],
      ["Threads", "The same inner-to-outer search continues across frames. If no row in this method matches, the frame is popped and the caller's table is searched next."]
    ],
    rules: [
      "Inner catches are checked before outer catches.",
      "If the inner try handles it, the outer try continues normally.",
      "Method calls inside a try create invisible nesting.",
      "Prefer extracting a method over nesting three or more levels."
    ],
    mistake: {
      bad: `try {
    try {
        try {
            save(parse(read(file)));
        } catch (IOException e) { }
    } catch (NumberFormatException e) { }
} catch (Exception e) { }`,
      good: `try {
    save(parse(read(file)));
} catch (IOException e) {
    System.out.println("Cannot read " + file);
} catch (NumberFormatException e) {
    System.out.println("Bad data in " + file);
}`,
      why: "Deep nesting with empty catches is hard to read and hides failures. One try with clear, specific catches does the same job."
    },
    tip: "Explain that nesting is about scope: the innermost matching handler wins, and an unmatched exception escapes outward, frame by frame. Connect it to the exception table if you want to impress.",
    check: {
      q: "The inner try throws IllegalStateException. Inner catch is for NumberFormatException, outer catch is for RuntimeException. What happens?",
      options: ["Nothing is caught", "Inner catch runs", "Outer catch runs", "Both catches run"],
      answer: 2,
      why: "The inner catch does not match. IllegalStateException is a RuntimeException, so the outer catch handles it. Only one catch ever runs."
    }
  },
  {
    id: "throw",
    title: "throw",
    icon: "🎯",
    hook: "The metro recharge machine refuses a Rs 5000 recharge on the spot. Your own methods can refuse bad requests the same way.",
    remember: "throw is the referee's red card: you raise it yourself, and play stops right there.",
    explain: [
      "So far the JVM or the library threw exceptions for us. With the throw keyword you throw one yourself: throw new IllegalArgumentException(\"amount must be positive\");",
      "throw stops the method immediately, like return, but instead of handing back a value it hands an exception to whoever called you. Nothing after it in that block runs, so invalid data can never sneak into the rest of the method.",
      "Pick a type that matches the problem: IllegalArgumentException for a bad parameter, IllegalStateException when the object is not ready for that call. Put the bad value in the message so the person reading the log knows exactly what happened."
    ],
    visual: {
      type: "seq",
      actors: ["main", "recharge()"],
      msgs: [
        ["main", "recharge()", "recharge(-10)"],
        ["recharge()", "recharge()", "amount <= 0"],
        ["recharge()", "recharge()", "new IllegalArgumentException"],
        ["recharge()", "main", "throw: method ends early"],
        ["main", "main", "catch prints the message"]
      ]
    },
    code: {
      file: "MetroRecharge",
      src: `public class MetroRecharge {
    static int balance = 50;

    static void recharge(int amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("amount must be positive, got " + amount);
        }
        if (amount > 2000) {
            throw new IllegalArgumentException("max recharge is 2000, got " + amount);
        }
        balance += amount;
        System.out.println("Recharged " + amount + ", balance " + balance);
    }

    public static void main(String[] args) {
        int[] attempts = { 200, -10, 5000, 100 };
        for (int a : attempts) {
            try {
                recharge(a);
            } catch (IllegalArgumentException e) {
                System.out.println("Refused: " + e.getMessage());
            }
        }
        System.out.println("Final balance " + balance);
    }
}`,
      output: `Recharged 200, balance 250
Refused: amount must be positive, got -10
Refused: max recharge is 2000, got 5000
Recharged 100, balance 350
Final balance 350`
    },
    behind: [
      ["javac", "throw new X(msg) compiles to new, dup, the message building, invokespecial for the constructor, and finally athrow. javac checks that the expression is a Throwable."],
      ["Memory", "The new exception is an ordinary heap object. Its constructor runs fillInStackTrace, so the trace points to the line where the object was created, which is normally the throw line."],
      ["JVM", "athrow pops the reference off the operand stack and starts the handler search. recharge has no matching row, so its frame is discarded and balance += amount never runs."],
      ["Runtime", "throw null compiles, but at run time athrow finds a null reference and throws a NullPointerException instead."]
    ],
    rules: [
      "You can only throw objects of Throwable or its subclasses.",
      "Statements after throw in the same block are unreachable and will not compile.",
      "Use IllegalArgumentException for bad inputs and IllegalStateException for bad timing.",
      "Include the offending value in the message."
    ],
    mistake: {
      bad: `if (amount <= 0) {
    throw "Invalid amount";
}`,
      good: `if (amount <= 0) {
    throw new IllegalArgumentException("Invalid amount: " + amount);
}`,
      why: "A String is not a Throwable, so javac reports incompatible types. You must create an exception object with new."
    },
    tip: "Interviewers often ask 'throw vs throws'. Answer: throw is a statement that actually throws one exception object right now; throws is part of a method signature that warns callers which checked exceptions might come out.",
    check: {
      q: "What happens with: throw new RuntimeException(\"x\"); System.out.println(\"y\"); written in the same block?",
      options: ["Prints y, then throws", "Compile error: unreachable statement", "Throws, and y is printed later", "Prints nothing and continues"],
      answer: 1,
      why: "javac knows control can never reach the line after throw, and Java treats unreachable code as a compile error."
    }
  },
  {
    id: "throws",
    title: "throws",
    icon: "📜",
    hook: "A canteen board that says 'menu may change on Sundays' warns you in advance. A throws clause is that warning board for a method.",
    remember: "throws is the 'contains nuts' label on a snack packet: callers are warned before they bite.",
    explain: [
      "When a method can produce a checked exception that it does not handle itself, it must say so in its signature: static String fetchMenu(String day) throws IOException. This is the 'catch or declare' rule.",
      "Every caller now has the same choice: wrap the call in try-catch, or add throws to its own signature and pass the responsibility upward. Somewhere up the chain, someone must handle it, or main itself declares it.",
      "Unchecked exceptions (RuntimeException and Error) do not need to be declared, although you may list them for documentation. The rule exists so that recoverable problems like a missing file can never be ignored by accident."
    ],
    visual: {
      type: "seq",
      actors: ["main", "printMenu()", "fetchMenu()"],
      msgs: [
        ["main", "printMenu()", "printMenu(\"Sunday\")"],
        ["printMenu()", "fetchMenu()", "fetchMenu(\"Sunday\")"],
        ["fetchMenu()", "printMenu()", "throws IOException"],
        ["printMenu()", "main", "throws it onward"],
        ["main", "main", "catch (IOException e)"]
      ]
    },
    code: {
      file: "MenuLoader",
      src: `import java.io.IOException;

public class MenuLoader {
    static String fetchMenu(String day) throws IOException {
        if (day.equals("Sunday")) {
            throw new IOException("menu server down on " + day);
        }
        return "Masala chai, samosa, poha";
    }

    static void printMenu(String day) throws IOException {
        System.out.println(day + ": " + fetchMenu(day));
    }

    public static void main(String[] args) {
        for (String day : new String[] { "Monday", "Sunday" }) {
            try {
                printMenu(day);
            } catch (IOException e) {
                System.out.println(day + ": showing yesterday's menu (" + e.getMessage() + ")");
            }
        }
    }
}`,
      output: `Monday: Masala chai, samosa, poha
Sunday: showing yesterday's menu (menu server down on Sunday)`
    },
    behind: [
      ["javac", "javac runs an exception analysis on every method: each checked exception a statement can throw must be caught by an enclosing try or listed in throws. printMenu calls fetchMenu, so it inherits the duty."],
      ["Bytes", "The throws list is saved in the method's Exceptions attribute in the class file. Tools and the compiler read it; the JVM does not enforce it while running."],
      ["JVM", "At run time IOException unwinds exactly like any unchecked exception: fetchMenu's frame is popped, then printMenu's, and main's handler row matches."],
      ["Runtime", "An overriding method may declare fewer or narrower checked exceptions, never broader ones, so code that calls through the parent type is never surprised."]
    ],
    rules: [
      "Checked exceptions: catch them or declare them with throws.",
      "throws lists types in the signature; throw throws one object in the body.",
      "Several types are separated by commas: throws IOException, InterruptedException.",
      "Overrides cannot add new or broader checked exceptions."
    ],
    mistake: {
      bad: `static void printMenu(String day) {
    System.out.println(fetchMenu(day));
}`,
      good: `static void printMenu(String day) throws IOException {
    System.out.println(fetchMenu(day));
}`,
      why: "fetchMenu declares IOException, so calling it without catching or declaring is a compile error: 'unreported exception IOException; must be caught or declared to be thrown'."
    },
    tip: "When asked 'when would you use throws instead of catching?', say: declare it when this method cannot do anything sensible about the problem and the caller is in a better position to decide, like showing a message or retrying.",
    check: {
      q: "Which statement forces the method to have a throws clause or a try-catch?",
      options: ["throw new IllegalStateException();", "throw new IOException(\"x\");", "int x = 1 / 0;", "throw new Error();"],
      answer: 1,
      why: "IOException is checked. IllegalStateException and the ArithmeticException from 1 / 0 are RuntimeExceptions, and Error is also unchecked."
    }
  },
  {
    id: "finally",
    title: "finally",
    icon: "🧹",
    hook: "Whether the café had a great day or a terrible one, someone wipes the counter and pulls the shutter down at night. That is finally.",
    remember: "finally is the school bell: it rings after good days, bad days, even early returns.",
    explain: [
      "A finally block goes after try (and any catches). It runs no matter how the try ends: normally, through a return, through a handled exception, or with an exception nobody catches.",
      "That makes it the place for cleanup that must always happen: closing a file, releasing a lock, logging the end of a request. You write the cleanup once instead of copying it into every path.",
      "Careful with two traps. A return in try has its value saved before finally runs, so changing the variable in finally does not change what is returned. And if finally itself throws or returns, it replaces whatever was happening, so the original exception is silently lost."
    ],
    visual: {
      type: "fan",
      from: { i: "🧹", t: "finally runs on every exit" },
      to: [
        { i: "✅", t: "try ends normally" },
        { i: "↩️", t: "try hits return", s: "value saved first" },
        { i: "🥅", t: "catch handled it" },
        { i: "💥", t: "nobody caught it", s: "rethrown after finally" }
      ]
    },
    code: {
      file: "CafeShutter",
      src: `public class CafeShutter {
    static String serve(int order) {
        try {
            System.out.println("Serving order " + order);
            if (order == 2) {
                throw new IllegalStateException("milk ran out");
            }
            return "order " + order + " done";
        } catch (IllegalStateException e) {
            return "order " + order + " failed: " + e.getMessage();
        } finally {
            System.out.println("  finally: wipe the counter after order " + order);
        }
    }

    static int tricky() {
        int x = 10;
        try {
            return x;
        } finally {
            x = 99;
        }
    }

    public static void main(String[] args) {
        System.out.println(serve(1));
        System.out.println(serve(2));
        System.out.println("tricky() returns " + tricky());
    }
}`,
      output: `Serving order 1
  finally: wipe the counter after order 1
order 1 done
Serving order 2
  finally: wipe the counter after order 2
order 2 failed: milk ran out
tricky() returns 10`
    },
    behind: [
      ["javac", "There is no 'finally' instruction. javac copies the finally code onto the end of the try path, onto the end of each catch path, and into a hidden catch-any handler (type 'any' in the exception table) that runs the copy and rethrows with athrow."],
      ["Memory", "For return x inside try, javac first stores x into a hidden local slot, then runs the finally copy, then returns the saved slot. That is why tricky() returns 10 even though finally sets x to 99."],
      ["JVM", "Very old compilers used jsr and ret instructions to jump into one shared finally block. Class files from Java 7 onward may not use them, which is why the code is duplicated instead."],
      ["Runtime", "finally is skipped only when the JVM itself stops: System.exit, a fatal crash, or the machine losing power."]
    ],
    rules: [
      "finally runs whether the try ends normally, returns, or throws.",
      "A try can have catch, finally, or both.",
      "Never return or throw from finally; it hides the real outcome.",
      "System.exit() inside try stops the JVM, so finally does not run."
    ],
    mistake: {
      bad: `static int pay() {
    try {
        throw new IllegalStateException("card declined");
    } finally {
        return 0;
    }
}`,
      good: `static int pay() {
    try {
        throw new IllegalStateException("card declined");
    } finally {
        System.out.println("closing payment screen");
    }
}`,
      why: "A return in finally throws away the exception in flight, so the caller thinks the payment succeeded. Keep finally for cleanup only."
    },
    tip: "Classic question: 'Does finally run if try has a return?' Say yes, and add the subtle part: the return value is already saved, so finally cannot change a returned primitive, but a return inside finally would override it. Mention System.exit as the exception.",
    check: {
      q: "What does static int f() { try { return 1; } finally { return 2; } } return?",
      options: ["1", "2", "Compile error", "It throws"],
      answer: 1,
      why: "finally runs after the try's return value is saved, but its own return replaces it. Legal, but a well-known bad practice."
    }
  },
  {
    id: "built-in-exceptions",
    title: "Java's built-in exceptions",
    icon: "🧰",
    hook: "Doctors know common illnesses by their symptoms. Knowing Java's common exceptions lets you diagnose a crash in seconds.",
    remember: "Built-in exceptions are cricket dismissal types: the name alone tells you exactly how you got out.",
    explain: [
      "Java ships with dozens of exception classes, most in java.lang, so you never import them. The unchecked ones usually point to a bug: ArithmeticException (integer divide by zero), NullPointerException (using null), ArrayIndexOutOfBoundsException, NumberFormatException, ClassCastException (a wrong downcast), IllegalArgumentException and IllegalStateException.",
      "The checked ones are about the outside world and must be handled: IOException and FileNotFoundException (files, network), InterruptedException (a sleeping or waiting thread was interrupted), ClassNotFoundException (loading a class by name that does not exist).",
      "Some come from the JVM itself while running bytecode, others are thrown by library methods with a plain throw statement. Recognising the name tells you where to look before you even read the trace."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["ArithmeticException", "integer divide by zero"],
        ["NullPointerException", "calling a method on null"],
        ["ArrayIndexOutOfBoundsException", "index below 0 or at length"],
        ["NumberFormatException", "parseInt on non-digits"],
        ["ClassCastException", "wrong downcast"],
        ["IllegalArgumentException", "bad parameter value"],
        ["IOException (checked)", "file or network trouble"],
        ["InterruptedException (checked)", "woken from sleep or wait"],
        ["ClassNotFoundException (checked)", "class name not found"],
        ["UnsupportedOperationException", "changing an unmodifiable list"]
      ]
    },
    code: {
      file: "ExceptionZoo",
      src: `import java.util.List;

public class ExceptionZoo {
    interface Risky {
        void run() throws Exception;
    }

    static void tryIt(String label, Risky r) {
        try {
            r.run();
            System.out.println(label + " -> no problem");
        } catch (Exception e) {
            System.out.println(label + " -> " + e.getClass().getSimpleName());
        }
    }

    public static void main(String[] args) {
        tryIt("10 / 0", () -> System.out.println(10 / 0));
        tryIt("null.length()", () -> { String s = null; s.length(); });
        tryIt("index 3 of size 3", () -> { int[] a = new int[3]; a[3] = 1; });
        tryIt("parseInt of 12a", () -> Integer.parseInt("12a"));
        tryIt("Integer cast to String", () -> { Object o = 42; String s = (String) o; });
        tryIt("new int[-1]", () -> { int[] a = new int[-1]; });
        tryIt("add to List.of", () -> List.of("chai").add("coffee"));
        tryIt("Class.forName", () -> Class.forName("campus.Missing"));
        tryIt("parseInt of 75", () -> Integer.parseInt("75"));
    }
}`,
      output: `10 / 0 -> ArithmeticException
null.length() -> NullPointerException
index 3 of size 3 -> ArrayIndexOutOfBoundsException
parseInt of 12a -> NumberFormatException
Integer cast to String -> ClassCastException
new int[-1] -> NegativeArraySizeException
add to List.of -> UnsupportedOperationException
Class.forName -> ClassNotFoundException
parseInt of 75 -> no problem`
    },
    behind: [
      ["JVM", "Many come straight from bytecode: idiv gives ArithmeticException, iastore with a bad index gives ArrayIndexOutOfBoundsException, checkcast gives ClassCastException, newarray with a negative size gives NegativeArraySizeException."],
      ["CPU", "Null checks are often free. HotSpot lets the CPU try to read near address 0, catches the hardware fault and turns it into a NullPointerException, instead of testing for null before every access."],
      ["Runtime", "Others are ordinary throw statements inside the library: parseInt throws NumberFormatException, an immutable list's add throws UnsupportedOperationException, Class.forName throws ClassNotFoundException."],
      ["javac", "ClassNotFoundException is checked. It compiles here only because the Risky interface's run() declares throws Exception, so its lambdas are allowed to throw checked exceptions."]
    ],
    rules: [
      "java.lang exceptions need no import; java.io ones like IOException do.",
      "Unchecked built-ins usually mean fix the code, not catch it.",
      "Checked built-ins usually mean the outside world failed; handle them gracefully.",
      "Throw built-in types (IllegalArgumentException, IllegalStateException) before inventing your own."
    ],
    mistake: {
      bad: `try {
    System.out.println(name.length());
} catch (NullPointerException e) {
    System.out.println(0);
}`,
      good: `if (name != null) {
    System.out.println(name.length());
} else {
    System.out.println(0);
}`,
      why: "Catching NullPointerException hides where the null came from and is slower. A simple null check states your intent clearly."
    },
    tip: "Be ready to name five unchecked and three checked exceptions with one-line causes. Bonus points: say NullPointerException, ArrayIndexOutOfBoundsException and ClassCastException are raised by the JVM itself from bytecode, while NumberFormatException comes from library code.",
    check: {
      q: "Which of these is a checked exception?",
      options: ["NumberFormatException", "ClassCastException", "InterruptedException", "IllegalStateException"],
      answer: 2,
      why: "InterruptedException extends Exception directly, so it is checked. The others all extend RuntimeException."
    }
  },
  {
    id: "custom-exceptions",
    title: "Creating your own exception subclasses",
    icon: "🛠️",
    hook: "'Error 402' means nothing to a student at the canteen. 'Wallet short by Rs 135' tells them exactly what to do.",
    remember: "A custom exception is your own labelled alarm: extend Exception, name the problem, add details.",
    explain: [
      "Built-in exceptions describe technical problems. Your app also has business problems, like a wallet without enough balance. A custom exception gives that problem a clear name and lets callers catch exactly it.",
      "Just extend Exception (checked, callers must handle it) or RuntimeException (unchecked, for programming mistakes). Pass the message to super(...) so getMessage() and toString() work for free.",
      "Because it is a normal class, you can add fields and methods. InsufficientBalanceException carries shortBy, so the catch block can tell the user exactly how much to top up instead of just printing an error."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "w", type: "CampusWallet", ref: "w1" },
        { name: "e", type: "InsufficientBalanceException", ref: "x1" }
      ],
      heap: [
        { id: "w1", type: "CampusWallet", fields: [["balance", "45"]] },
        { id: "x1", type: "InsufficientBalanceException", fields: [["detailMessage", "\"need Rs 180 but...\""], ["shortBy", "135"], ["cause", "this (not set)"], ["stackTrace", "->st"]] },
        { id: "st", type: "StackTraceElement[]", fields: [["[0]", "pay"], ["[1]", "main"]] }
      ]
    },
    code: {
      file: "CampusWallet",
      src: `class InsufficientBalanceException extends Exception {
    private final int shortBy;

    InsufficientBalanceException(int needed, int available) {
        super("need Rs " + needed + " but wallet has Rs " + available);
        this.shortBy = needed - available;
    }

    int getShortBy() {
        return shortBy;
    }
}

public class CampusWallet {
    private int balance;

    CampusWallet(int balance) {
        this.balance = balance;
    }

    void pay(String item, int price) throws InsufficientBalanceException {
        if (price > balance) {
            throw new InsufficientBalanceException(price, balance);
        }
        balance -= price;
        System.out.println("Paid " + price + " for " + item + ", left " + balance);
    }

    public static void main(String[] args) {
        CampusWallet w = new CampusWallet(100);
        String[] items = { "Chai", "Maggi", "Pizza" };
        int[] prices = { 15, 40, 180 };
        for (int i = 0; i < items.length; i++) {
            try {
                w.pay(items[i], prices[i]);
            } catch (InsufficientBalanceException e) {
                System.out.println("Declined " + items[i] + ": " + e.getMessage());
                System.out.println("Top up at least Rs " + e.getShortBy());
            }
        }
    }
}`,
      output: `Paid 15 for Chai, left 85
Paid 40 for Maggi, left 45
Declined Pizza: need Rs 180 but wallet has Rs 45
Top up at least Rs 135`
    },
    behind: [
      ["javac", "Because the class extends Exception, javac treats it as checked: pay must declare it and main must catch it. Change the parent to RuntimeException and both requirements disappear."],
      ["Memory", "The object holds Throwable's fields (detailMessage, cause, stackTrace, suppressed list) plus your own shortBy. cause initially points to the object itself, which Throwable uses to mean 'not set yet'."],
      ["JVM", "catch (InsufficientBalanceException e) becomes an exception table row naming your class. The JVM matches it with the same subclass test that instanceof uses."],
      ["Runtime", "super(message) passes the text up the constructor chain to Throwable, which stores it. That is why getMessage() works without you writing it."]
    ],
    rules: [
      "End the class name with Exception.",
      "Extend Exception for recoverable conditions, RuntimeException for misuse or bugs.",
      "Always pass the message (and cause, if any) to super.",
      "Add fields only when callers genuinely need the data."
    ],
    mistake: {
      bad: `class LowBalanceException extends Exception {
    String msg;
    LowBalanceException(String msg) {
        this.msg = msg;
    }
}`,
      good: `class LowBalanceException extends Exception {
    LowBalanceException(String msg) {
        super(msg);
    }
}`,
      why: "Storing the text in your own field skips Throwable, so getMessage() returns null and logs show no description. Hand the message to super."
    },
    tip: "If asked 'checked or unchecked for a custom exception?', say: checked if the caller can reasonably recover (low balance, retry later), unchecked if it signals a programming error (invalid argument). Mention that many modern frameworks lean towards unchecked to keep signatures clean.",
    check: {
      q: "class WrongPinException extends RuntimeException {}. Must a method that throws it declare throws WrongPinException?",
      options: ["Yes, always", "No, it is unchecked", "Only if it is public", "Only inside main"],
      answer: 1,
      why: "Anything extending RuntimeException is unchecked, so javac does not force a throws clause or a catch."
    }
  },
  {
    id: "chained-exceptions",
    title: "Chained exceptions",
    icon: "🔗",
    hook: "'Order failed' is the headline. 'Because the quantity field said four instead of 4' is the real reason. Chained exceptions keep both.",
    remember: "A chained exception is a forwarded WhatsApp: your new note on top, original cause attached below.",
    explain: [
      "Often a low-level problem causes a high-level one. A NumberFormatException while reading the quantity means the order could not be placed. The caller cares about the order, but a developer debugging needs the low-level detail too.",
      "So you catch the low-level exception and throw a new, meaningful one that wraps it as its cause: throw new OrderFailedException(\"could not place order\", e). Nothing is lost.",
      "Read the chain with getCause(), which returns the wrapped exception or null at the end. If an exception class has no constructor that accepts a cause, call initCause(cause) once after creating it."
    ],
    visual: {
      type: "tree",
      root: {
        i: "📦", t: "OrderFailedException", s: "what the caller sees",
        c: [{ i: "🔢", t: "getCause(): NumberFormatException", s: "the real reason", c: [{ i: "🛑", t: "getCause(): null", s: "end of the chain" }] }]
      }
    },
    code: {
      file: "ChainedOrder",
      src: `class OrderFailedException extends Exception {
    OrderFailedException(String message, Throwable cause) {
        super(message, cause);
    }
}

public class ChainedOrder {
    static void placeOrder(String qty) throws OrderFailedException {
        try {
            System.out.println("Order placed for " + Integer.parseInt(qty) + " samosas");
        } catch (NumberFormatException e) {
            throw new OrderFailedException("could not place order", e);
        }
    }

    public static void main(String[] args) {
        try {
            placeOrder("4");
            placeOrder("four");
        } catch (OrderFailedException e) {
            for (Throwable t = e; t != null; t = t.getCause()) {
                System.out.println("-> " + t.getClass().getSimpleName() + ": " + t.getMessage());
            }
        }
        IllegalStateException late = new IllegalStateException("table not ready");
        late.initCause(new ArithmeticException("zero waiters on shift"));
        System.out.println("initCause gave: " + late.getCause().getMessage());
    }
}`,
      output: `Order placed for 4 samosas
-> OrderFailedException: could not place order
-> NumberFormatException: For input string: "four"
initCause gave: zero waiters on shift`
    },
    behind: [
      ["Memory", "Throwable has a field named cause. It starts out pointing at the exception itself, meaning 'not set'; getCause() turns that into null. super(message, cause) stores the real link."],
      ["Runtime", "initCause can set the cause exactly once, and only if no cause was given to the constructor. A second call throws IllegalStateException, so a chain cannot be rewritten later."],
      ["JVM", "Each object in the chain has its own stack trace: the wrapper's from where it was created, the original's from where the real failure happened. You get both stories."],
      ["Runtime", "printStackTrace prints the top exception, then a 'Caused by:' section for each link, and shortens frames the two traces share to '... n more'."]
    ],
    rules: [
      "Wrap with a constructor that takes (message, cause).",
      "getCause() returns the wrapped exception, or null at the end of the chain.",
      "initCause can be called only once, and only if no cause was set.",
      "Wrap to add meaning; never wrap just to throw away the original."
    ],
    mistake: {
      bad: `catch (NumberFormatException e) {
    throw new OrderFailedException("failed: " + e.getMessage());
}`,
      good: `catch (NumberFormatException e) {
    throw new OrderFailedException("could not place order", e);
}`,
      why: "Copying only the message loses the original type and stack trace. Passing e as the cause keeps the full history for debugging."
    },
    tip: "Say 'exception translation': lower layers throw technical exceptions, upper layers wrap them in domain exceptions with the original as the cause. It keeps layers independent without losing debugging information.",
    check: {
      q: "What does getCause() return for new RuntimeException(\"x\")?",
      options: ["The exception itself", "null", "An empty Throwable", "It throws IllegalStateException"],
      answer: 1,
      why: "No cause was given, so internally cause still points to the object itself, which getCause() reports as null."
    }
  },
  {
    id: "try-with-resources",
    title: "try-with-resources and AutoCloseable",
    icon: "🔌",
    hook: "The last person out of the hostel room always forgets the fan. try-with-resources is the friend who switches everything off for you, every single time.",
    remember: "try-with-resources is a self-returning library book: close() runs when the block ends, even after errors.",
    explain: [
      "Files, network connections and database links are resources: they hold something from the operating system and must be closed. Forgetting is easy, especially when an exception jumps over your close() call.",
      "Declare resources in brackets after try: try (ChaiMachine a = new ChaiMachine(\"kettle\")) { ... }. When the block ends, normally or by an exception, Java calls close() automatically, in reverse order of opening.",
      "Any class that implements AutoCloseable (one method: close()) can be used this way. If close() itself throws while another exception is already flying, the close problem is attached to the main one as a suppressed exception instead of hiding it."
    ],
    visual: {
      type: "stack",
      label: "open resources, closed from the top",
      frames: ["kettle  opened 1st, closed 2nd", "steamer  opened 2nd, closed 1st"]
    },
    code: {
      file: "AutoCloseCafe",
      src: `class ChaiMachine implements AutoCloseable {
    private final String name;

    ChaiMachine(String name) {
        this.name = name;
        System.out.println("switch ON " + name);
    }

    void brew(int cups) {
        if (cups > 5) {
            throw new IllegalArgumentException("too many cups: " + cups);
        }
        System.out.println(name + " brewed " + cups + " cups");
    }

    @Override
    public void close() {
        System.out.println("switch OFF " + name);
    }
}

public class AutoCloseCafe {
    public static void main(String[] args) {
        try (ChaiMachine a = new ChaiMachine("kettle"); ChaiMachine b = new ChaiMachine("steamer")) {
            a.brew(3);
            b.brew(8);
            System.out.println("never printed");
        } catch (IllegalArgumentException e) {
            System.out.println("caught: " + e.getMessage());
        } finally {
            System.out.println("shift over");
        }
    }
}`,
      output: `switch ON kettle
switch ON steamer
kettle brewed 3 cups
switch OFF steamer
switch OFF kettle
caught: too many cups: 8
shift over`
    },
    behind: [
      ["javac", "try-with-resources is sugar. javac rewrites it into nested try blocks with hidden finally logic that calls close() on each non-null resource, last opened first."],
      ["Runtime", "Resources are closed before the catch and finally of the same statement run. That is why both 'switch OFF' lines appear before 'caught'."],
      ["Memory", "If close() throws while the body's exception is in flight, javac's generated code calls addSuppressed on the main exception. The extra one sits in its suppressed list; read it with getSuppressed()."],
      ["JVM", "Nothing new at the bytecode level: the rewrite is ordinary invokeinterface calls to close() plus extra exception table rows, so it works on any JVM."]
    ],
    rules: [
      "The resource type must implement AutoCloseable (Closeable extends it).",
      "Resources are closed automatically in reverse order of creation.",
      "Resource variables are implicitly final.",
      "Since Java 9 you can reuse an existing effectively final variable: try (machine) { }."
    ],
    mistake: {
      bad: `FileReader r = new FileReader("menu.txt");
int c = r.read();
r.close();`,
      good: `try (FileReader r = new FileReader("menu.txt")) {
    int c = r.read();
}`,
      why: "If read() throws, close() is never reached and the file handle leaks. try-with-resources closes it on every path."
    },
    tip: "Explain suppressed exceptions: with try-finally, an exception from close() can hide the real error; with try-with-resources the real error wins and the close error is kept in getSuppressed(). That one detail shows real-world experience.",
    check: {
      q: "Resources A then B are declared in one try-with-resources. In what order are they closed?",
      options: ["A then B", "B then A", "Random order", "Only A is closed"],
      answer: 1,
      why: "Closing happens in reverse order of opening, so later resources that may depend on earlier ones are closed first."
    }
  }
];
