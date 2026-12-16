// In-depth lessons for topic 9, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "thread-model",
    title: "The Java thread model",
    icon: "🧵",
    hook: "One Campus Café, one kitchen, one fridge, but three baristas making orders at the same time. That café is a process; the baristas are threads.",
    remember: "A process is the café; threads are baristas sharing its one kitchen and fridge.",
    explain: [
      "A process is a running program with its own memory, given to it by the operating system. Your JVM is one process. A thread is a path of execution inside that process. One process can run many threads at once, just as one café has many baristas.",
      "All threads in the JVM share the same heap: every object and static field is visible to all of them, like the shared fridge. But each thread gets its own stack for its method calls and local variables, like each barista's personal order pad.",
      "Why bother? Multi-core CPUs can truly run several threads at the same moment, and even on one core a thread waiting for the network can step aside so another can work. The price: threads run in an unpredictable order, so you must coordinate them when they share data."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🏪", t: "JVM process", s: "one heap shared by all",
        c: [
          { i: "🧑‍💼", t: "main thread", s: "own stack + PC" },
          { i: "☕", t: "Asha", s: "own stack + PC" },
          { i: "🍵", t: "Ravi", s: "own stack + PC" },
          { i: "🥤", t: "Meera", s: "own stack + PC" }
        ]
      }
    },
    code: {
      file: "CafeThreads",
      src: `public class CafeThreads {
    static int[] cupsMade = new int[3];

    public static void main(String[] args) throws InterruptedException {
        String[] baristas = { "Asha", "Ravi", "Meera" };
        Thread[] crew = new Thread[3];
        for (int i = 0; i < 3; i++) {
            final int slot = i;
            crew[i] = new Thread(() -> {
                int cups = 0; // local: lives on this thread's own stack
                for (int k = 0; k < 4 + slot; k++) {
                    cups++;
                }
                cupsMade[slot] = cups;
            }, baristas[i]);
        }
        for (Thread t : crew) t.start();
        for (Thread t : crew) t.join();
        for (int i = 0; i < 3; i++) {
            System.out.println(baristas[i] + " made " + cupsMade[i] + " cups");
        }
        System.out.println("One process, " + (crew.length + 1) + " threads counting main");
    }
}`,
      output: `Asha made 4 cups
Ravi made 5 cups
Meera made 6 cups
One process, 4 threads counting main`
    },
    behind: [
      ["Memory", "cupsMade is one array on the shared heap, so every thread can reach it. cups is a local, so each thread has its own copy in its own stack frame and they never clash."],
      ["Threads", "Each thread also has its own program counter register: the address of the bytecode instruction it is running now. That is how three threads can be inside the same lambda at different lines."],
      ["Runtime", "On HotSpot every Java platform thread is backed by one native operating system thread (a 1:1 model). The OS, not Java, decides which thread runs on which core."],
      ["CPU", "With more threads than cores, the OS time-slices: each thread runs for a few milliseconds, its registers are saved, and another is loaded. Switching is fast enough to look simultaneous."]
    ],
    rules: [
      "A process owns memory; threads inside it share that memory.",
      "Heap objects and static fields are shared; local variables are private to each thread.",
      "Never assume which thread runs first; coordinate with join or locks.",
      "Give threads names; they show up in stack traces and debugging tools."
    ],
    mistake: {
      bad: `new Thread(() -> System.out.println("Asha done")).start();
new Thread(() -> System.out.println("Ravi done")).start();
// expecting Asha always first`,
      good: `Thread a = new Thread(() -> System.out.println("Asha done"));
a.start();
a.join();
new Thread(() -> System.out.println("Ravi done")).start();`,
      why: "Starting Asha first does not mean she finishes first. If order matters, wait for her with join before moving on."
    },
    tip: "Asked 'process vs thread?', say: a process has its own address space and is heavy to create; threads live inside a process, share its heap, have their own stack and program counter, and are cheaper to create and switch. Mention that shared memory is both the power and the danger.",
    check: {
      q: "Which of these is NOT shared between threads of the same JVM?",
      options: ["Objects on the heap", "static fields", "Local variables of a method", "Loaded classes"],
      answer: 2,
      why: "Local variables live in a stack frame, and every thread has its own stack. The heap, static fields and loaded classes belong to the whole process."
    }
  },
  {
    id: "main-thread",
    title: "The main thread",
    icon: "👑",
    hook: "Before any barista arrives, the café manager is already there opening the shutter. In Java that manager is the main thread.",
    remember: "The main thread is the class monitor: present from roll call, starting everyone else.",
    explain: [
      "When you run java CafeApp, the JVM creates a thread named main and calls your main method on it. Every program you have written so far ran entirely on this one thread.",
      "Thread.currentThread() hands you the Thread object for whoever is running that line. From it you can read the name, priority (5 by default) and thread group, and even rename it with setName.",
      "main is special because it starts first and usually creates the other threads. But the program does not end when main returns. The JVM keeps running until every non-daemon thread has finished."
    ],
    visual: {
      type: "chips",
      cols: 3,
      items: [
        ["name", "main"],
        ["id", "#1"],
        ["priority", "5 (NORM)"],
        ["group", "main"],
        ["daemon", "false"],
        ["state", "RUNNABLE"]
      ]
    },
    code: {
      file: "MainThreadPeek",
      src: `public class MainThreadPeek {
    public static void main(String[] args) throws InterruptedException {
        Thread me = Thread.currentThread();
        System.out.println("Name: " + me.getName());
        System.out.println("Priority: " + me.getPriority());
        System.out.println("Group: " + me.getThreadGroup().getName());
        System.out.println("Daemon? " + me.isDaemon());
        me.setName("CafeManager");
        System.out.println("Renamed: " + Thread.currentThread().getName());
        System.out.println("As text: " + me);
        for (int i = 3; i >= 1; i--) {
            System.out.println("Closing in " + i);
            Thread.sleep(50);
        }
        System.out.println("Shutter down");
    }
}`,
      output: `Name: main
Priority: 5
Group: main
Daemon? false
Renamed: CafeManager
As text: Thread[#1,CafeManager,5,main]
Closing in 3
Closing in 2
Closing in 1
Shutter down`
    },
    behind: [
      ["Runtime", "The java launcher starts the JVM, which creates the main thread in the 'main' thread group and invokes your main method on it. The JVM quietly runs helper threads too: garbage collector, JIT compiler, Reference Handler, Finalizer."],
      ["Threads", "Thread.currentThread() reads a pointer the JVM keeps for each running native thread, so it always returns the right Thread object without searching."],
      ["Memory", "The Thread object is an ordinary heap object holding the name, id, priority and state. setName changes a field, and HotSpot also updates the OS-level thread name for tools like jstack."],
      ["CPU", "Thread.sleep(50) tells the OS to take this thread off the CPU for about 50 ms. It uses no CPU while sleeping; a core is free for other work."]
    ],
    rules: [
      "The main thread is created by the JVM; you never create it yourself.",
      "Thread.currentThread() returns the thread running the current line.",
      "Default priority is 5; new threads copy their creator's priority.",
      "The JVM exits when all non-daemon threads finish, not when main returns."
    ],
    mistake: {
      bad: `Thread me = new Thread();
System.out.println(me.getName());
// expecting "main"`,
      good: `Thread me = Thread.currentThread();
System.out.println(me.getName());`,
      why: "new Thread() creates a brand new, unstarted thread named Thread-0. To inspect the running thread, ask for Thread.currentThread()."
    },
    tip: "If asked 'what is a daemon thread?', say: a background helper (like the garbage collector) that does not keep the JVM alive. When only daemon threads are left, the JVM exits. You mark one with setDaemon(true) before start().",
    check: {
      q: "What is the default priority of the main thread?",
      options: ["1", "5", "10", "0"],
      answer: 1,
      why: "main starts at Thread.NORM_PRIORITY, which is 5. Threads it creates inherit 5 unless changed."
    }
  },
  {
    id: "implementing-runnable",
    title: "Creating a thread by implementing Runnable",
    icon: "📝",
    hook: "An order ticket says what to make; a barista actually makes it. Runnable is the ticket, Thread is the barista.",
    remember: "Runnable is a job description; a Thread is the employee you hire to do it.",
    explain: [
      "Runnable is an interface with a single method: void run(). Whatever you put in run() is the job. Writing a Runnable does not start anything; it only describes the work.",
      "To run it in parallel, hand it to a Thread: new Thread(task, \"Barista-1\"), then call start(). The new thread calls your run() for you.",
      "Because Runnable has exactly one abstract method, a lambda works too: Runnable quick = () -> ...; That is the most common way to create threads in modern Java. Keep in mind run() returns nothing, so threads usually report results by writing into a shared object that main reads after join()."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📝", t: "implements Runnable", s: "write run()" },
        { i: "🧑‍🍳", t: "new Thread(task, name)", s: "state NEW" },
        { i: "▶️", t: "start()", s: "OS thread created" },
        { i: "⚙️", t: "run() on new thread", s: "your job runs" },
        { i: "🏁", t: "run() returns", s: "TERMINATED" }
      ]
    },
    code: {
      file: "RunnableOrders",
      src: `class OrderTicket implements Runnable {
    private final String item;
    String result;

    OrderTicket(String item) {
        this.item = item;
    }

    @Override
    public void run() {
        result = Thread.currentThread().getName() + " prepared " + item;
    }
}

public class RunnableOrders {
    public static void main(String[] args) throws InterruptedException {
        OrderTicket ticket = new OrderTicket("cold coffee");
        Thread t1 = new Thread(ticket, "Barista-1");

        String[] toast = new String[1];
        Runnable quick = () -> toast[0] = Thread.currentThread().getName() + " toasted a sandwich";
        Thread t2 = new Thread(quick, "Barista-2");

        t1.start();
        t2.start();
        t1.join();
        t2.join();
        System.out.println(ticket.result);
        System.out.println(toast[0]);
        System.out.println("main printed this after both finished");
    }
}`,
      output: `Barista-1 prepared cold coffee
Barista-2 toasted a sandwich
main printed this after both finished`
    },
    behind: [
      ["javac", "The lambda becomes a private static method (named like lambda$main$0) plus an invokedynamic instruction. At run time that produces an object implementing Runnable whose run() calls the hidden method."],
      ["Runtime", "new Thread(task, name) only creates a Java object in state NEW and stores your Runnable in a field. No operating system thread exists yet."],
      ["Threads", "start() asks the JVM to create a native thread with its own stack. That new thread calls Thread.run(), which calls task.run()."],
      ["Memory", "ticket.result is written by Barista-1 and read by main. join() creates a happens-before link, so main is guaranteed to see the value instead of a stale null."]
    ],
    rules: [
      "Runnable has one method: public void run(), no return value, no checked exceptions.",
      "Pass the Runnable to a Thread, then call start().",
      "Lambdas are the shortest way to write a Runnable.",
      "Read results only after join(), or use proper synchronization."
    ],
    mistake: {
      bad: `Thread t = new Thread(ticket, "Barista-1");
t.join();
System.out.println(ticket.result);`,
      good: `Thread t = new Thread(ticket, "Barista-1");
t.start();
t.join();
System.out.println(ticket.result);`,
      why: "Without start() the thread never runs. join() on an unstarted thread returns immediately, so result is still null."
    },
    tip: "Mention Callable as the big brother: Runnable.run() returns void and cannot throw checked exceptions, while Callable.call() returns a value and may throw. You submit a Callable to an ExecutorService and get a Future back.",
    check: {
      q: "What is the return type of Runnable's run() method?",
      options: ["Object", "boolean", "void", "Thread"],
      answer: 2,
      why: "run() is void. To get a result out, write it into shared data and read it after join(), or use Callable."
    }
  },
  {
    id: "extending-thread",
    title: "Creating a thread by extending Thread",
    icon: "🛵",
    hook: "A hostel delivery boy is a worker and a job in one person: he knows who he is and what to deliver. A class that extends Thread is the same.",
    remember: "Extending Thread is a food truck: vehicle and kitchen welded, so no other parent fits.",
    explain: [
      "The second way is to make your class a Thread: class DeliveryBoy extends Thread, then override run() with the work. Create an object and call start() on it directly; no separate Runnable is needed.",
      "Calling super(name) in the constructor sets the thread's name. Your extra fields (orders, distance) live right inside the thread object, which keeps small examples short.",
      "Thread itself implements Runnable, and its own run() simply calls the Runnable you passed in, if any. By overriding run(), you replace that behaviour with your own job."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "rahul", type: "DeliveryBoy", ref: "d1" },
        { name: "imran", type: "DeliveryBoy", ref: "d2" }
      ],
      heap: [
        { id: "d1", type: "DeliveryBoy (is a Thread)", fields: [["name", "Rahul"], ["priority", "5"], ["orders", "3"], ["distanceKm", "6"]] },
        { id: "d2", type: "DeliveryBoy (is a Thread)", fields: [["name", "Imran"], ["priority", "5"], ["orders", "5"], ["distanceKm", "10"]] }
      ]
    },
    code: {
      file: "HostelDelivery",
      src: `class DeliveryBoy extends Thread {
    private final int orders;
    private int distanceKm;

    DeliveryBoy(String name, int orders) {
        super(name);
        this.orders = orders;
    }

    @Override
    public void run() {
        for (int i = 1; i <= orders; i++) {
            distanceKm += 2;
        }
    }

    int getDistanceKm() {
        return distanceKm;
    }
}

public class HostelDelivery {
    public static void main(String[] args) throws InterruptedException {
        DeliveryBoy rahul = new DeliveryBoy("Rahul", 3);
        DeliveryBoy imran = new DeliveryBoy("Imran", 5);
        System.out.println(rahul.getName() + " state before start: " + rahul.getState());
        rahul.start();
        imran.start();
        rahul.join();
        imran.join();
        System.out.println(rahul.getName() + " covered " + rahul.getDistanceKm() + " km");
        System.out.println(imran.getName() + " covered " + imran.getDistanceKm() + " km");
    }
}`,
      output: `Rahul state before start: NEW
Rahul covered 6 km
Imran covered 10 km`
    },
    behind: [
      ["javac", "DeliveryBoy's run() overrides Thread.run(), so a virtual call to run() lands in your code. super(name) runs Thread's constructor, which assigns a thread id and copies priority and daemon status from the creating thread."],
      ["Threads", "start() is inherited unchanged. It checks the state is NEW, then a native method creates the OS thread, which soon calls your overridden run()."],
      ["Memory", "Each DeliveryBoy is a heap object holding Thread's fields plus yours. distanceKm is written by the delivery thread and read by main, which is safe only because main calls join() first."]
    ],
    rules: [
      "Override run(), never start().",
      "Call super(name) to give the thread a readable name.",
      "Each object can be started only once.",
      "Extending Thread uses up your one allowed superclass."
    ],
    mistake: {
      bad: `class DeliveryBoy extends Thread {
    @Override
    public void start() {
        System.out.println("delivering");
    }
}`,
      good: `class DeliveryBoy extends Thread {
    @Override
    public void run() {
        System.out.println("delivering");
    }
}`,
      why: "Overriding start() replaces the code that creates the OS thread, so no new thread is ever made and the work runs on the caller."
    },
    tip: "If asked 'what happens if you extend Thread but do not override run()?', answer: Thread's own run() executes, which does nothing because no Runnable was passed, so the thread starts and ends immediately.",
    check: {
      q: "class Worker extends Thread { } is created and started without overriding run(). What happens?",
      options: ["Compile error", "Runtime exception", "The thread starts and finishes doing nothing", "It runs main again"],
      answer: 2,
      why: "Thread.run() only calls a Runnable target if one was given. There is none, so the thread ends at once."
    }
  },
  {
    id: "choosing-approach",
    title: "Choosing an approach",
    icon: "⚖️",
    hook: "You can hire a full-time barista for every order, or keep one recipe card that any barista can follow. Most cafés choose the recipe card.",
    remember: "Runnable is a plug that fits any socket; extending Thread uses up your only socket.",
    explain: [
      "Implementing Runnable is the usual choice. Java allows only one superclass, so a class that already extends something (like CafeStaff) can still become a task by implementing Runnable. It also separates the job (what to do) from the worker (the thread), and the same task object can be run by many threads.",
      "Extending Thread is fine for tiny demos or when you genuinely want to change how the thread itself behaves. In practice that is rare.",
      "Modern Java goes one step further: you hand Runnables to an ExecutorService (a pool of reusable threads) or, since Java 21, to cheap virtual threads with Thread.ofVirtual(). Both only make sense because the job is a separate Runnable."
    ],
    visual: {
      type: "compare",
      left: { i: "🧬", t: "extends Thread", items: ["uses your only superclass", "job and worker glued together", "one object, one run", "ok for quick demos"] },
      right: { i: "📝", t: "implements Runnable", items: ["can still extend another class", "job separate from worker", "one task, many threads", "works with pools and virtual threads"] }
    },
    code: {
      file: "PickApproach",
      src: `class CafeStaff {
    protected final String role;

    CafeStaff(String role) {
        this.role = role;
    }
}

class Cashier extends CafeStaff implements Runnable {
    final String[] log = new String[2];

    Cashier() {
        super("cashier");
    }

    @Override
    public void run() {
        String who = Thread.currentThread().getName();
        int slot = who.endsWith("1") ? 0 : 1;
        log[slot] = who + " working as " + role;
    }
}

public class PickApproach {
    public static void main(String[] args) throws InterruptedException {
        Cashier task = new Cashier();
        Thread c1 = new Thread(task, "counter-1");
        Thread c2 = new Thread(task, "counter-2");
        c1.start();
        c2.start();
        c1.join();
        c2.join();
        for (String line : task.log) {
            System.out.println(line);
        }

        String[] note = new String[1];
        Thread v = Thread.ofVirtual().name("counter-v").start(() ->
            note[0] = Thread.currentThread().getName() + " is virtual: " + Thread.currentThread().isVirtual());
        v.join();
        System.out.println(note[0]);
    }
}`,
      output: `counter-1 working as cashier
counter-2 working as cashier
counter-v is virtual: true`
    },
    behind: [
      ["javac", "A class may have one superclass but many interfaces. Cashier extends CafeStaff and implements Runnable, which would be impossible with the extends Thread approach."],
      ["Memory", "c1 and c2 share one Cashier object on the heap. Its fields are shared, so each thread writes its own slot of log to avoid stepping on the other."],
      ["Threads", "Thread.ofVirtual() makes a virtual thread: a lightweight Java object that the JVM mounts on a small pool of carrier OS threads only while it is running. Millions are affordable, unlike OS threads."],
      ["Runtime", "Real servers rarely call new Thread. An ExecutorService keeps a few threads alive and feeds them Runnable tasks from a queue, avoiding the cost of creating an OS thread per job."]
    ],
    rules: [
      "Prefer implements Runnable (or a lambda).",
      "Extend Thread only when you must customise the thread itself.",
      "One Runnable can be shared by several threads; guard any shared fields.",
      "For many short tasks use an ExecutorService or virtual threads."
    ],
    mistake: {
      bad: `class Report extends Thread {
    public void run() { makeReport(); }
}
new Report().start();`,
      good: `Thread t = new Thread(() -> makeReport(), "report");
t.start();`,
      why: "Creating a whole subclass just to run one method wastes your superclass and couples the job to the thread. A lambda Runnable says the same in one line."
    },
    tip: "Best answer to 'Thread or Runnable?': Runnable, because of single inheritance, separation of task and execution, and compatibility with executors. Then add that in Java 21 you would consider virtual threads for lots of blocking I/O tasks.",
    check: {
      q: "Main reason to prefer implementing Runnable over extending Thread?",
      options: ["Runnable threads run faster", "Your class keeps its one superclass free and the task stays separate from the thread", "Thread cannot be started twice", "Runnable allows returning values"],
      answer: 1,
      why: "Speed is identical. The win is design: no superclass wasted, and the same task can go to a Thread, a pool or a virtual thread."
    }
  },
  {
    id: "multiple-threads",
    title: "Creating multiple threads",
    icon: "🏏",
    hook: "Three scorers each count 4 overs of a 12-over match and the captain adds their totals. Same answer, a third of the time.",
    remember: "Many threads are many billing counters open at once; nobody can predict which queue finishes first.",
    explain: [
      "Creating many threads is just a loop: create, start, and keep the Thread objects in an array so you can wait for them later.",
      "Split the work so each thread owns its own piece. Here each scorer sums 4 overs and writes only its own slot in partial. Because no two threads touch the same slot, they need no locks at all.",
      "Start all threads first, then join all of them, then combine the results on main. Finishing order changes every run, but the printed result never does, because main prints only after everyone is done."
    ],
    visual: {
      type: "lanes",
      lanes: [
        ["scorer-1", "🏏", 2.2],
        ["scorer-2", "🏏", 3],
        ["scorer-3", "🏏", 2.6],
        ["main waits (join)", "⏳", 3]
      ]
    },
    code: {
      file: "CricketScorers",
      src: `public class CricketScorers {
    public static void main(String[] args) throws InterruptedException {
        int[] overRuns = { 4, 8, 12, 3, 6, 10, 7, 9, 2, 15, 5, 11 };
        int parts = 3;
        int[] partial = new int[parts];
        Thread[] scorers = new Thread[parts];
        for (int p = 0; p < parts; p++) {
            final int id = p;
            scorers[p] = new Thread(() -> {
                for (int i = id * 4; i < id * 4 + 4; i++) {
                    partial[id] += overRuns[i];
                }
            }, "scorer-" + (p + 1));
            scorers[p].start();
        }
        for (Thread s : scorers) s.join();

        int total = 0;
        for (int p = 0; p < parts; p++) {
            System.out.println(scorers[p].getName() + " counted overs " + (p * 4 + 1) + "-" + (p * 4 + 4) + ": " + partial[p]);
            total += partial[p];
        }
        System.out.println("Innings total: " + total);
    }
}`,
      output: `scorer-1 counted overs 1-4: 27
scorer-2 counted overs 5-8: 32
scorer-3 counted overs 9-12: 33
Innings total: 92`
    },
    behind: [
      ["Threads", "Each start() creates a separate native thread with its own stack and program counter. The loop takes microseconds, so all three are usually running before the first finishes."],
      ["CPU", "On a multi-core CPU the scorers run truly in parallel on different cores. Which one finishes first changes from run to run."],
      ["Memory", "partial is one array on the heap. Each scorer writes only partial[id], so there is no shared element and no race. The lambda captures id, overRuns and partial as effectively final copies of the references."],
      ["Runtime", "main joins the scorers in order. If scorer-3 finished first, its join() simply returns immediately when main gets to it."]
    ],
    rules: [
      "Keep Thread references in an array or list so you can join them.",
      "Start all, then join all, then read results.",
      "Give each thread its own slot or object to write to.",
      "Lambdas can only capture effectively final local variables, hence final int id."
    ],
    mistake: {
      bad: `for (Thread s : scorers) {
    s.start();
    s.join();
}`,
      good: `for (Thread s : scorers) s.start();
for (Thread s : scorers) s.join();`,
      why: "Joining inside the same loop waits for each thread before starting the next, so they run one after another and you lose all parallelism."
    },
    tip: "Describe this as the fork-join pattern: split the data, fork threads, join them, combine results. Mention that Java's parallel streams and ForkJoinPool automate exactly this.",
    check: {
      q: "What happens if you call start() and then join() for each thread inside the same loop?",
      options: ["Deadlock", "Threads run one at a time, no speed-up", "Compile error", "Threads run twice"],
      answer: 1,
      why: "join() blocks main until that thread ends, so the next thread is not even started until the previous one is done."
    }
  },
  {
    id: "isalive-join",
    title: "isAlive() and join()",
    icon: "⏳",
    hook: "You put the kettle on and wait at the stove until it whistles before pouring the chai. join() is that waiting.",
    remember: "isAlive() asks 'still writing the exam?'; join() waits at the gate until they come out.",
    explain: [
      "isAlive() answers a simple question: has this thread been started and not yet finished? It is false before start(), true while run() is executing, and false again after run() returns.",
      "join() makes the calling thread wait until the other thread finishes. It is the clean way to say 'do not continue until the work is done', and it guarantees you will see everything that thread wrote.",
      "join(ms) waits at most that many milliseconds. If time runs out, it simply returns and the thread may still be alive, so check isAlive() afterwards. Never wait with an empty while (t.isAlive()) loop; that burns a whole CPU core for nothing."
    ],
    visual: {
      type: "seq",
      actors: ["main", "kettle"],
      msgs: [
        ["main", "kettle", "start()"],
        ["main", "main", "isAlive() is true"],
        ["main", "main", "join(20): times out"],
        ["kettle", "kettle", "sleep 120 ms, then boiling"],
        ["kettle", "main", "run() ends, join() returns"]
      ]
    },
    code: {
      file: "ChaiKettle",
      src: `public class ChaiKettle {
    static String status = "cold";

    public static void main(String[] args) throws InterruptedException {
        Thread kettle = new Thread(() -> {
            try {
                Thread.sleep(120);
            } catch (InterruptedException e) {
                return;
            }
            status = "boiling";
        }, "kettle");

        System.out.println("Before start, alive? " + kettle.isAlive());
        kettle.start();
        System.out.println("After start, alive? " + kettle.isAlive());
        kettle.join(20);
        System.out.println("After join(20), alive? " + kettle.isAlive() + ", tea is " + status);
        kettle.join();
        System.out.println("After join(), alive? " + kettle.isAlive() + ", tea is " + status);
    }
}`,
      output: `Before start, alive? false
After start, alive? true
After join(20), alive? true, tea is cold
After join(), alive? false, tea is boiling`
    },
    behind: [
      ["Threads", "isAlive() is true from the moment start() succeeds until run() returns or throws. It is false in the NEW and TERMINATED states."],
      ["Runtime", "For platform threads, join() waits on the Thread object's own monitor while isAlive() is true. When a thread terminates, the JVM calls notifyAll on that object, waking every joiner."],
      ["Memory", "Everything a thread wrote before ending happens-before another thread's successful return from join(). That rule from the Java Memory Model is why main sees 'boiling' and not a stale 'cold'."],
      ["CPU", "A thread blocked in join() uses no CPU. The OS removes it from the run queue until it is woken up."]
    ],
    rules: [
      "isAlive() is true only between start() and the end of run().",
      "join() waits for the thread to finish; join(ms) waits at most ms milliseconds.",
      "join() and sleep() throw the checked InterruptedException.",
      "After join() returns, the thread's writes are visible to you."
    ],
    mistake: {
      bad: `kettle.start();
while (kettle.isAlive()) { }
System.out.println(status);`,
      good: `kettle.start();
kettle.join();
System.out.println(status);`,
      why: "The busy loop keeps a CPU core at 100% doing nothing, and without join's memory guarantee it may not even see the new status."
    },
    tip: "Explain join in terms of happens-before: it is not only about waiting, it also guarantees visibility of the finished thread's writes. That single phrase signals you understand the Java Memory Model.",
    check: {
      q: "A thread needs 100 ms. main calls t.join(20). What is true right after join returns?",
      options: ["The thread has finished", "The thread was stopped", "The thread is most likely still alive", "join threw an exception"],
      answer: 2,
      why: "join(20) gives up waiting after about 20 ms. The thread keeps running and is still alive."
    }
  },
  {
    id: "thread-priorities",
    title: "Thread priorities",
    icon: "🎟️",
    hook: "A 'priority' tag on a café order asks the kitchen nicely. A busy kitchen may still serve it whenever it can.",
    remember: "Thread priority is a Tatkal request: it improves your chances, never guarantees the seat.",
    explain: [
      "Every thread has a priority from 1 (MIN_PRIORITY) to 10 (MAX_PRIORITY), with 5 (NORM_PRIORITY) as the default. A new thread copies the priority of the thread that created it.",
      "setPriority only gives a hint to the operating system scheduler. Some systems honour it a little, some ignore it completely. Your program must produce the same correct result whatever the priorities are.",
      "So use priorities rarely, maybe to keep a background cleanup thread from bothering the user interface, and never to control the order of work. For order, use join, locks or queues."
    ],
    visual: {
      type: "bars",
      unit: "",
      rows: [
        ["MIN_PRIORITY", 1, "background chores"],
        ["NORM_PRIORITY", 5, "default, inherited"],
        ["MAX_PRIORITY", 10, "a hint, not a promise"]
      ]
    },
    code: {
      file: "PriorityHints",
      src: `public class PriorityHints {
    public static void main(String[] args) throws InterruptedException {
        System.out.println("MIN=" + Thread.MIN_PRIORITY + " NORM=" + Thread.NORM_PRIORITY + " MAX=" + Thread.MAX_PRIORITY);
        int[] childPriority = new int[1];
        Thread vip = new Thread(() -> childPriority[0] = new Thread(() -> { }).getPriority(), "vip-order");
        Thread bulk = new Thread(() -> { }, "bulk-order");
        System.out.println("New threads copy main's priority: " + vip.getPriority());

        vip.setPriority(Thread.MAX_PRIORITY);
        bulk.setPriority(Thread.MIN_PRIORITY);
        System.out.println(vip.getName() + " -> " + vip.getPriority());
        System.out.println(bulk.getName() + " -> " + bulk.getPriority());

        vip.start();
        vip.join();
        System.out.println("A thread made inside vip-order starts at " + childPriority[0]);
        try {
            bulk.setPriority(11);
        } catch (IllegalArgumentException e) {
            System.out.println("setPriority(11) rejected: " + e.getClass().getSimpleName());
        }
        Thread v = Thread.ofVirtual().unstarted(() -> { });
        v.setPriority(Thread.MAX_PRIORITY);
        System.out.println("Virtual thread priority stays " + v.getPriority());
    }
}`,
      output: `MIN=1 NORM=5 MAX=10
New threads copy main's priority: 5
vip-order -> 10
bulk-order -> 1
A thread made inside vip-order starts at 10
setPriority(11) rejected: IllegalArgumentException
Virtual thread priority stays 5`
    },
    behind: [
      ["Threads", "setPriority stores the value in the Thread object and, for a running platform thread, passes a mapped value to the OS. On Linux, HotSpot by default does not change the OS priority at all, so the hint is simply ignored."],
      ["CPU", "The OS scheduler balances fairness, core count and its own rules. Even when it honours priorities, a low-priority thread still gets CPU time, just possibly less."],
      ["Runtime", "Thread's constructor copies priority and daemon status from the creating thread, which is why the child of vip-order starts at 10. Values outside 1 to 10 throw IllegalArgumentException."],
      ["JVM", "Virtual threads always report NORM_PRIORITY and ignore setPriority, because they are scheduled by the JVM onto carrier threads, not by the OS."]
    ],
    rules: [
      "Priorities range from 1 to 10; 5 is the default.",
      "New threads inherit their creator's priority.",
      "Priority is only a scheduler hint; never rely on it for correctness.",
      "Virtual threads ignore priorities."
    ],
    mistake: {
      bad: `writer.setPriority(Thread.MAX_PRIORITY);
reader.setPriority(Thread.MIN_PRIORITY);
writer.start();
reader.start(); // assumes writer finishes first`,
      good: `writer.start();
writer.join();
reader.start();`,
      why: "High priority does not guarantee the writer runs first or finishes first. If reader needs writer's data, make it wait explicitly."
    },
    tip: "Say 'priorities are platform dependent hints'. Interviewers often follow up with starvation: a low-priority thread that rarely gets CPU time. Mention that modern OS schedulers age waiting threads to prevent it.",
    check: {
      q: "Thread A has priority 10 and thread B priority 1. Both are started. What is guaranteed?",
      options: ["A finishes before B starts", "A gets twice the CPU time", "Nothing about order or timing", "B never runs"],
      answer: 2,
      why: "Priority is only a hint to the OS scheduler. Java guarantees nothing about which thread runs first or how much CPU each gets."
    }
  },
  {
    id: "thread-states",
    title: "Thread states",
    icon: "🚦",
    hook: "A metro rider can be at the gate, on the train, stuck in a crowd at the doors, waiting for a friend, or napping with an alarm set. Threads have the same moods.",
    remember: "A thread's life is an innings: padded up (NEW), batting, waiting, then out (TERMINATED).",
    explain: [
      "getState() returns one of six values. NEW: created, not started. RUNNABLE: running or ready to run. BLOCKED: waiting to enter a synchronized block another thread holds. WAITING: waiting with no time limit, for example in wait() or join(). TIMED_WAITING: waiting with a time limit, like sleep(20). TERMINATED: run() has ended.",
      "A thread moves between RUNNABLE and the three waiting states many times in its life, but NEW happens once at the start and TERMINATED once at the end. There is no way back from TERMINATED.",
      "The demo forces each state on purpose and waits until it is actually reached before printing, so the output is the same on every run, even though the threads themselves run in parallel."
    ],
    visual: {
      type: "cycle",
      center: "getState()",
      steps: ["NEW", "RUNNABLE", "BLOCKED", "WAITING", "TIMED_WAITING", "TERMINATED"]
    },
    code: {
      file: "ThreadLifecycle",
      src: `public class ThreadLifecycle {
    static final Object gate = new Object();
    static volatile boolean closing = false;

    static void waitUntil(Thread t, Thread.State s) {
        while (t.getState() != s) {
            Thread.onSpinWait();
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread napper = new Thread(() -> {
            while (!closing) {
                try {
                    Thread.sleep(20);
                } catch (InterruptedException e) {
                    return;
                }
            }
        }, "napper");
        System.out.println("napper: " + napper.getState());
        napper.start();
        waitUntil(napper, Thread.State.TIMED_WAITING);
        System.out.println("napper: " + napper.getState() + " (inside sleep)");

        Thread waiter = new Thread(() -> {
            synchronized (gate) {
                while (!closing) {
                    try {
                        gate.wait();
                    } catch (InterruptedException e) {
                        return;
                    }
                }
            }
        }, "waiter");
        waiter.start();
        waitUntil(waiter, Thread.State.WAITING);
        System.out.println("waiter: " + waiter.getState() + " (inside wait)");

        Thread queue = new Thread(() -> {
            synchronized (gate) {
                closing = true;
            }
        }, "queue");
        synchronized (gate) {
            queue.start();
            waitUntil(queue, Thread.State.BLOCKED);
            System.out.println("queue: " + queue.getState() + " (main holds the lock)");
            System.out.println("main: " + Thread.currentThread().getState());
            closing = true;
            gate.notifyAll();
        }
        napper.join();
        waiter.join();
        queue.join();
        System.out.println("finally: " + napper.getState() + ", " + waiter.getState() + ", " + queue.getState());
    }
}`,
      output: `napper: NEW
napper: TIMED_WAITING (inside sleep)
waiter: WAITING (inside wait)
queue: BLOCKED (main holds the lock)
main: RUNNABLE
finally: TERMINATED, TERMINATED, TERMINATED`
    },
    behind: [
      ["Threads", "The JVM keeps a status field for every thread and updates it at each transition; getState() just reads it. NEW until start(), TERMINATED after run() ends."],
      ["JVM", "BLOCKED means stuck at monitorenter because another thread owns that object's monitor. WAITING comes from wait(), join() or LockSupport.park() with no timeout; TIMED_WAITING from sleep() or the same calls with a timeout."],
      ["Runtime", "RUNNABLE covers both 'on a core right now' and 'ready, waiting for a core'. Java cannot tell them apart; that is the OS scheduler's private business."],
      ["CPU", "Threads in BLOCKED, WAITING and TIMED_WAITING are parked by the OS and use no CPU time until they are woken."]
    ],
    rules: [
      "Six states, available as the Thread.State enum.",
      "sleep() gives TIMED_WAITING; wait() and join() without a timeout give WAITING.",
      "BLOCKED is only about waiting for a synchronized lock.",
      "A TERMINATED thread can never run again."
    ],
    mistake: {
      bad: `synchronized (gate) {
    Thread.sleep(1000);
    count++;
}`,
      good: `Thread.sleep(1000);
synchronized (gate) {
    count++;
}`,
      why: "sleep() keeps any lock the thread holds, so every other thread that needs gate sits BLOCKED for a whole second. wait() is different: it releases the lock while waiting."
    },
    tip: "A favourite question is 'sleep vs wait'. Answer: sleep is a static Thread method, keeps locks, and needs no synchronized block; wait is an Object method, must be called while holding that object's lock, and releases it while waiting.",
    check: {
      q: "A thread is inside Thread.sleep(500). What does getState() return?",
      options: ["RUNNABLE", "BLOCKED", "WAITING", "TIMED_WAITING"],
      answer: 3,
      why: "Sleeping has a time limit, so the state is TIMED_WAITING. Plain WAITING is for waits with no timeout."
    }
  },
  {
    id: "synchronization",
    title: "Synchronization basics",
    icon: "🔒",
    hook: "Two cashiers update the same handwritten sales total. Both read 41, both write 42, and one sale vanishes. Real money, gone.",
    remember: "synchronized is the single washroom key in a hostel: one person inside, others wait outside.",
    explain: [
      "count++ looks like one step, but it is three: read count, add 1, write it back. If two threads interleave those steps, both read the same old value and one update is lost. This is a race condition, and it gives different wrong answers on different runs.",
      "The fix is mutual exclusion. Wrap the update in synchronized (lock) { count++; } or mark the method synchronized. Only one thread can hold a given lock at a time; others wait their turn, so the three steps happen as one.",
      "For a simple counter, java.util.concurrent.atomic.AtomicInteger is even easier and faster. Either way the total becomes exact. Lock only the shared update, not the whole method, so threads spend most of their time working, not queueing."
    ],
    visual: {
      type: "seq",
      actors: ["Cashier A", "count (heap)", "Cashier B"],
      msgs: [
        ["Cashier A", "count (heap)", "read 41"],
        ["Cashier B", "count (heap)", "read 41"],
        ["Cashier A", "count (heap)", "write 42"],
        ["Cashier B", "count (heap)", "write 42, A's sale lost"]
      ]
    },
    code: {
      file: "SyncCounter",
      src: `import java.util.concurrent.atomic.AtomicInteger;

public class SyncCounter {
    static int unsafeCount = 0;
    static int safeCount = 0;
    static final Object lock = new Object();
    static final AtomicInteger atomicCount = new AtomicInteger();

    static void runTwice(Runnable job) throws InterruptedException {
        Thread a = new Thread(job);
        Thread b = new Thread(job);
        a.start();
        b.start();
        a.join();
        b.join();
    }

    public static void main(String[] args) throws InterruptedException {
        int perThread = 100_000;
        runTwice(() -> { for (int i = 0; i < perThread; i++) unsafeCount++; });
        runTwice(() -> { for (int i = 0; i < perThread; i++) { synchronized (lock) { safeCount++; } } });
        runTwice(() -> { for (int i = 0; i < perThread; i++) atomicCount.incrementAndGet(); });

        System.out.println("Expected: " + 2 * perThread);
        System.out.println("Unsafe never exceeds it: " + (unsafeCount <= 2 * perThread));
        System.out.println("synchronized: " + safeCount);
        System.out.println("AtomicInteger: " + atomicCount.get());

        int shared = 41;
        int readByA = shared;
        int readByB = shared;
        shared = readByA + 1;
        shared = readByB + 1;
        System.out.println("Replayed race: two increments from 41 gave " + shared);
    }
}`,
      output: `Expected: 200000
Unsafe never exceeds it: true
synchronized: 200000
AtomicInteger: 200000
Replayed race: two increments from 41 gave 42`
    },
    behind: [
      ["JVM", "unsafeCount++ on a static field compiles to getstatic, iconst_1, iadd, putstatic. The OS can pause a thread between the get and the put, and that gap is where updates are lost."],
      ["javac", "A synchronized block compiles to monitorenter and monitorexit, plus a second monitorexit in a hidden catch-any handler so the lock is released even if an exception escapes. A synchronized method just gets the ACC_SYNCHRONIZED flag."],
      ["Memory", "Every object has a monitor. Only one thread can own it at a time; others go BLOCKED. Releasing a monitor also publishes the writes, so the next owner sees the latest count."],
      ["CPU", "AtomicInteger.incrementAndGet uses a single atomic CPU instruction (like lock xadd on x86 or ldadd on ARM), so it needs no lock at all for one variable."]
    ],
    rules: [
      "Any read-modify-write on shared data needs synchronization.",
      "All threads must lock the same object for it to work.",
      "Keep synchronized blocks short; never sleep or do slow I/O inside them.",
      "Prefer AtomicInteger and java.util.concurrent classes for simple cases."
    ],
    mistake: {
      bad: `for (int i = 0; i < n; i++) {
    synchronized (new Object()) {
        count++;
    }
}`,
      good: `for (int i = 0; i < n; i++) {
    synchronized (lock) {
        count++;
    }
}`,
      why: "Each thread locks a brand new object nobody else knows about, so there is no mutual exclusion at all. Everyone must share one lock object."
    },
    tip: "Define a race condition as 'the result depends on the timing of threads accessing shared mutable data'. Then list the three fixes: synchronized (or a Lock), atomic classes, or avoiding shared mutable state, as the scorer example did by giving each thread its own slot.",
    check: {
      q: "Two threads each run count++ 1000 times on a shared int with no synchronization. The final count is:",
      options: ["Always 2000", "Always 1000", "2000 or less, varying between runs", "More than 2000"],
      answer: 2,
      why: "Lost updates can only remove increments, never add them, so the result is at most 2000 and changes with the timing of each run."
    }
  },
  {
    id: "start-vs-run",
    title: "start() vs run()",
    icon: "🚀",
    hook: "Reading the recipe aloud yourself is not the same as handing it to a barista. Calling run() reads it yourself; start() hands it over.",
    remember: "start() books a new cab for the trip; run() makes you walk it yourself.",
    explain: [
      "run() is an ordinary method. If you call t.run() yourself, the code runs right there on the current thread, usually main, exactly like any other method call. No new thread is created, and the thread's state stays NEW.",
      "start() is the one that creates a new thread. It returns immediately, and the new thread then calls run() for you, in parallel with the caller.",
      "A Thread object can be started only once. Once it is TERMINATED, calling start() again throws IllegalThreadStateException. To repeat the job, create a new Thread with the same Runnable."
    ],
    visual: {
      type: "stack",
      label: "t.run() called directly: all on main's stack",
      frames: ["main()", "Thread.run()", "your lambda's code"]
    },
    code: {
      file: "StartVersusRun",
      src: `public class StartVersusRun {
    public static void main(String[] args) throws InterruptedException {
        String[] ranOn = new String[1];
        Thread t = new Thread(() -> ranOn[0] = Thread.currentThread().getName(), "barista");

        t.run();
        System.out.println("run() executed on: " + ranOn[0]);
        System.out.println("state after run(): " + t.getState());

        t.start();
        t.join();
        System.out.println("start() executed on: " + ranOn[0]);
        System.out.println("state after join(): " + t.getState());

        try {
            t.start();
        } catch (IllegalThreadStateException e) {
            System.out.println("second start(): " + e.getClass().getSimpleName());
        }
    }
}`,
      output: `run() executed on: main
state after run(): NEW
start() executed on: barista
state after join(): TERMINATED
second start(): IllegalThreadStateException`
    },
    behind: [
      ["Runtime", "t.run() is a plain invokevirtual. It pushes a frame onto main's own stack, runs to the end and pops. No OS involvement and no parallelism."],
      ["Threads", "start() checks the state is NEW (otherwise IllegalThreadStateException), then a native method asks the OS for a new thread (pthread_create on Linux and macOS). That thread gets its own JVM stack and program counter and calls run()."],
      ["Memory", "After start(), main's stack is untouched; the new thread's frames live on its own stack. start() usually returns before run() has even begun."],
      ["JVM", "A Thread object is one-shot. Once TERMINATED it can never be restarted; create a new Thread or use a pool that reuses OS threads for you."]
    ],
    rules: [
      "Always call start() to run code in a new thread.",
      "Calling run() directly is just a normal method call on the current thread.",
      "start() can be called only once per Thread object.",
      "start() returns immediately; use join() to wait for the result."
    ],
    mistake: {
      bad: `Thread t = new Thread(task, "barista");
t.run();`,
      good: `Thread t = new Thread(task, "barista");
t.start();`,
      why: "t.run() quietly does the work on main, so there is no parallelism, and the code looks like it works, which makes the bug hard to spot."
    },
    tip: "This is one of the most asked threading questions. Answer in one breath: start() creates a new call stack and runs run() on it asynchronously; calling run() directly executes on the current thread synchronously; and start() twice throws IllegalThreadStateException.",
    check: {
      q: "main calls t.run() directly. Inside run(), what does Thread.currentThread().getName() return?",
      options: ["The name of t", "main", "Thread-0 always", "null"],
      answer: 1,
      why: "run() was called as an ordinary method by main, so the code is executing on the main thread."
    }
  },
  {
    id: "wait-notify",
    title: "wait() and notify()",
    icon: "📣",
    hook: "The cook rings a bell when the dosa is on the hatch. The waiter does not keep peeking every second; he rests until the bell rings.",
    remember: "wait() is the waiter sitting down until the bell; notify() is the cook ringing it.",
    explain: [
      "Sometimes one thread must wait until another has produced something. Checking a flag in a loop (busy waiting) burns CPU for nothing. Java gives every object a tiny waiting room for this.",
      "Inside a synchronized method or block, wait() releases the lock and puts the thread to sleep in that object's wait set. Another thread takes the same lock, changes the data, and calls notify() to wake one waiter or notifyAll() to wake them all.",
      "The woken thread must win the lock again before it continues, and it should re-check its condition in a while loop, because wake-ups can be early or spurious. Calling wait() or notify() without holding the lock throws IllegalMonitorStateException."
    ],
    visual: {
      type: "seq",
      actors: ["Waiter", "Hatch (monitor)", "Cook"],
      msgs: [
        ["Waiter", "Hatch (monitor)", "take(): empty, wait()"],
        ["Cook", "Hatch (monitor)", "put(Dosa), notify()"],
        ["Hatch (monitor)", "Waiter", "wake up, re-take the lock"],
        ["Waiter", "Hatch (monitor)", "dish != null, serve"]
      ]
    },
    code: {
      file: "Hatch",
      src: "public class Hatch {\n    private String dish;\n\n    synchronized void put(String d) {\n        dish = d;\n        notify();\n    }\n\n    synchronized String take() throws InterruptedException {\n        while (dish == null) {\n            wait();\n        }\n        String d = dish;\n        dish = null;\n        return d;\n    }\n\n    public static void main(String[] args) throws InterruptedException {\n        Hatch hatch = new Hatch();\n        Thread cook = new Thread(() -> {\n            for (String d : new String[] {\"Masala Dosa\", \"Paneer Roll\"}) {\n                try {\n                    Thread.sleep(50);\n                } catch (InterruptedException e) {\n                    return;\n                }\n                hatch.put(d);\n            }\n        });\n        cook.start();\n        System.out.println(\"Serving \" + hatch.take());\n        System.out.println(\"Serving \" + hatch.take());\n        cook.join();\n    }\n}",
      output: "Serving Masala Dosa\nServing Paneer Roll"
    },
    behind: [
      ["JVM", "wait() releases the object's monitor and parks the thread in that object's wait set; its state becomes WAITING."],
      ["JVM", "notify() moves one thread from the wait set to the entry set. It runs only after it wins the monitor back, so it sees the dish the cook wrote."],
      ["CPU", "A waiting thread uses no CPU at all, unlike a while loop that keeps checking a flag."]
    ],
    rules: [
      "Call wait(), notify() and notifyAll() only while holding that object's lock.",
      "Always wait inside a while loop that re-checks the condition.",
      "Use notifyAll() when different threads wait for different conditions."
    ],
    mistake: {
      bad: "if (dish == null) {\n    wait();\n}\nreturn dish;",
      good: "while (dish == null) {\n    wait();\n}\nreturn dish;",
      why: "A thread can wake up early or after another thread already took the dish. The while loop checks again before going on."
    },
    tip: "Say the three rules: hold the lock, wait in a while loop, and prefer notifyAll() when unsure. Then mention that java.util.concurrent.BlockingQueue does all of this for you in real code.",
    check: {
      q: "What does wait() do with the lock it holds?",
      options: ["Keeps it while sleeping", "Releases it and sleeps", "Throws it away forever", "Passes it to notify()"],
      answer: 1,
      why: "wait() releases the monitor so the producer can enter and call notify(); the waiter takes the lock back before returning."
    }
  }
];
