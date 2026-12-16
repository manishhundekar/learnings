// Extras for topic 9: Multithreading
export default {
  id: 9,
  analogy: {
    icon: "☕",
    title: "Baristas sharing one Campus Café kitchen",
    mantra: "Many hands, one kitchen: start them, share carefully, wait for the finish.",
    pairs: [
      ["Process", "The whole café with its one kitchen"],
      ["Thread", "A barista making one order"],
      ["Runnable", "An order ticket any barista can follow"],
      ["start()", "Handing the ticket to a new barista"],
      ["join()", "Waiting at the counter until that order is ready"],
      ["synchronized", "The single cash drawer key, one barista at a time"],
    ],
  },
  examples: [
    {
      icon: "🏏",
      title: "Live score and commentary",
      scenario: "During a cricket match your phone updates the score ticker and the commentary at the same time.",
      visual: { type: "lanes", lanes: [["main: commentary", "🎙️", 5], ["Ticker: overs", "🏏", 3.5]] },
      code: {
        file: "LiveScore",
        src: `public class LiveScore {
    public static void main(String[] args) throws InterruptedException {
        MyThread child = new MyThread("Ticker"); // constructor already started it
        for (int ball = 1; ball <= 3; ball++) {
            System.out.println("main: commentary " + ball);
            MyThread.pause(150);
        }
        child.join();
        System.out.println("main finished");
    }
}

class MyThread extends Thread {
    MyThread(String name) {
        super(name); // sets the thread's name
        start(); // child begins running right away
    }

    public void run() {
        for (int over = 1; over <= 3; over++) {
            System.out.println(getName() + ": over " + over);
            pause(100);
        }
        System.out.println(getName() + " finished");
    }

    static void pause(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { return; }
    }
}`,
        output: `main: commentary 1
Ticker: over 1
Ticker: over 2
main: commentary 2
Ticker: over 3
main: commentary 3
Ticker finished
main finished`,
        nondeterministic: true
      },
      explain: [
        "super(name) names the thread; start() inside the constructor launches it.",
        "main and Ticker each get their own stack and run interleaved.",
        "join() makes main wait, so 'main finished' always prints last."
      ],
      takeaway: "Two threads, one program: order is up to the scheduler."
    },
    {
      icon: "🧑‍✈️",
      title: "Meet the main thread",
      scenario: "Open any app and one worker starts first, like a team captain. In Java that captain is the main thread.",
      visual: {
        type: "chips",
        cols: 2,
        items: [["🏷️ name", "main -> Captain"], ["⚡ priority", "5 -> 10"], ["👥 group", "main"], ["🏃 state", "RUNNABLE"]]
      },
      code: {
        file: "MainThreadDemo",
        src: `public class MainThreadDemo {
    public static void main(String[] args) {
        Thread t = Thread.currentThread(); // the thread running this line
        System.out.println("Name     : " + t.getName());
        System.out.println("Priority : " + t.getPriority());
        System.out.println("Group    : " + t.getThreadGroup().getName());

        t.setName("Captain");
        t.setPriority(Thread.MAX_PRIORITY);
        System.out.println("Now      : " + t.getName() + ", priority " + t.getPriority());
        System.out.println("State    : " + t.getState());
        System.out.println("Alive?   : " + t.isAlive());
        System.out.println("toString : " + t);
    }
}`,
        output: `Name     : main
Priority : 5
Group    : main
Now      : Captain, priority 10
State    : RUNNABLE
Alive?   : true
toString : Thread[#1,Captain,10,main]`
      },
      explain: [
        "The JVM creates the main thread and calls main() on it.",
        "Thread.currentThread() returns a reference to that running thread object.",
        "toString shows [#id, name, priority, group] in Java 21."
      ],
      takeaway: "main is just a thread; you can rename and inspect it."
    },
    {
      icon: "🛵",
      title: "Three riders, one join",
      scenario: "Three Swiggy riders leave together. The app shows 'all delivered' only after every rider finishes.",
      visual: {
        type: "lanes",
        lanes: [["Aarav", "🛵", 3], ["Diya", "🛵", 1], ["Kabir", "🛵", 2], ["main waits (join)", "⏳", 3]]
      },
      code: {
        file: "DeliveryRiders",
        src: `public class DeliveryRiders {
    public static void main(String[] args) throws InterruptedException {
        String[] riders = {"Aarav", "Diya", "Kabir"};
        int[] millis = {300, 100, 200};
        String[] status = new String[3];
        Thread[] team = new Thread[3];
        for (int i = 0; i < 3; i++) {
            final int r = i;
            team[i] = new Thread(() -> {
                sleep(millis[r]);
                status[r] = riders[r] + " delivered in " + millis[r] / 10 + " min";
            }, riders[i]);
            team[i].setPriority(Thread.NORM_PRIORITY + i); // only a hint
            team[i].start();
        }
        System.out.println("Aarav alive? " + team[0].isAlive());
        for (Thread t : team) t.join(); // wait for every rider
        System.out.println("Aarav alive? " + team[0].isAlive());
        for (String s : status) System.out.println(s);
    }

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { return; }
    }
}`,
        output: `Aarav alive? true
Aarav alive? false
Aarav delivered in 30 min
Diya delivered in 10 min
Kabir delivered in 20 min`
      },
      explain: [
        "Each lambda becomes a Runnable; three threads run side by side.",
        "isAlive() is true until run() ends; join() waits for that end.",
        "After join, main safely reads what each thread wrote."
      ],
      takeaway: "Start many, join all, then read the results."
    },
    {
      icon: "🎫",
      title: "Tatkal thread states",
      scenario: "IRCTC Tatkal: Aarav holds the seat lock, Diya is stuck behind him, Kabir waits for Aarav to finish.",
      visual: {
        type: "chips",
        cols: 3,
        items: [
          ["🐣 NEW", "created, not started"],
          ["🏃 RUNNABLE", "running or ready"],
          ["⏲️ TIMED_WAITING", "sleep(600)"],
          ["🚧 BLOCKED", "wants seatLock"],
          ["⏳ WAITING", "join() no timeout"],
          ["🏁 TERMINATED", "run() finished"]
        ]
      },
      code: {
        file: "TatkalStates",
        src: `public class TatkalStates {
    static final Object seatLock = new Object();

    public static void main(String[] args) throws InterruptedException {
        Thread aarav = new Thread(() -> { synchronized (seatLock) { nap(600); } }, "Aarav");
        Thread diya = new Thread(() -> { synchronized (seatLock) { } }, "Diya");
        Thread kabir = new Thread(() -> join(aarav), "Kabir");
        System.out.println("Aarav : " + aarav.getState());
        aarav.start();
        nap(100);
        diya.start();
        kabir.start();
        nap(100);
        System.out.println("main  : " + Thread.currentThread().getState());
        System.out.println("Aarav : " + aarav.getState());
        System.out.println("Diya  : " + diya.getState());
        System.out.println("Kabir : " + kabir.getState());
        kabir.join();
        diya.join();
        System.out.println("Aarav : " + aarav.getState());
    }

    static void nap(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { return; }
    }

    static void join(Thread t) {
        try { t.join(); } catch (InterruptedException e) { return; }
    }
}`,
        output: `Aarav : NEW
main  : RUNNABLE
Aarav : TIMED_WAITING
Diya  : BLOCKED
Kabir : WAITING
Aarav : TERMINATED`
      },
      explain: [
        "Aarav sleeps inside synchronized, keeping the lock: TIMED_WAITING.",
        "Diya needs the same lock, so she is BLOCKED.",
        "Kabir calls join() without a timeout, so he is WAITING."
      ],
      takeaway: "getState() tells you exactly why a thread is stuck."
    }
  ],
  interview: [
    {
      q: "start() vs run()?",
      a: "start() creates a new thread with its own stack, which then calls run(). Calling run() directly just executes it like a normal method on the current thread.",
      tip: "Say 'no new thread' for run(); a classic trick question.",
      level: "easy"
    },
    {
      q: "Extending Thread vs implementing Runnable: which is better?",
      a: "Runnable is preferred: your class can still extend another class, and the task stays separate from the thread. A lambda can be a Runnable too.",
      tip: "Mention single inheritance and lambdas as the deciding points.",
      level: "easy"
    },
    {
      q: "Can you call start() twice on the same thread?",
      a: "No. The second call throws IllegalThreadStateException, even after the thread has finished. Create a new Thread object to run the task again.",
      tip: "Name the exact exception: IllegalThreadStateException.",
      level: "medium"
    },
    {
      q: "sleep() vs wait()?",
      a: "sleep() is a static Thread method that pauses without releasing locks. wait() is an Object method; it needs the monitor, releases it, and resumes after notify() or a timeout.",
      tip: "Key point: wait releases the lock, sleep does not.",
      level: "medium"
    },
    {
      q: "Why can count++ give wrong totals with two threads?",
      a: "count++ is read, add, write. Two threads can read the same value and both write back value + 1, losing an update. Use synchronized or AtomicInteger.",
      tip: "Use the words 'race condition' and 'not atomic'.",
      level: "hard"
    },
    {
      q: "Does the program end when main() returns?",
      a: "Not while other non-daemon threads are running; the JVM waits for them. Daemon threads (setDaemon(true)) are stopped when the last non-daemon thread ends.",
      tip: "Daemon vs non-daemon is the hidden point here.",
      level: "hard"
    }
  ],
  pitfalls: [
    {
      title: "run() instead of start()",
      bad: `Thread t = new Thread(task);
t.run(); // runs on main`,
      good: `Thread t = new Thread(task);
t.start(); // new thread`,
      why: "run() is a normal call; no new thread is created, so nothing runs in parallel."
    },
    {
      title: "Reading results before join()",
      bad: `worker.start();
System.out.println(total); // maybe 0`,
      good: `worker.start();
worker.join();
System.out.println(total);`,
      why: "Without join, main may print before the worker has written the result."
    },
    {
      title: "Unsynchronized shared counter",
      bad: `static int count;
static void hit() { count++; }`,
      good: `static int count;
static synchronized void hit() { count++; }`,
      why: "count++ is not atomic; parallel threads lose updates without a lock."
    }
  ],
  quizMore: [
    {
      q: "A thread inside Thread.sleep(500) is in which state?",
      options: ["WAITING", "BLOCKED", "TIMED_WAITING", "NEW"],
      answer: 2,
      why: "sleep with a time limit gives TIMED_WAITING; BLOCKED is only for waiting on a lock."
    },
    {
      q: "Valid thread priorities range from...",
      options: ["0 to 5", "1 to 10", "1 to 100", "-10 to 10"],
      answer: 1,
      why: "MIN_PRIORITY 1, NORM_PRIORITY 5, MAX_PRIORITY 10; only hints to the scheduler."
    },
    {
      q: "Thread.currentThread().getName() inside main() prints...",
      options: ["main", "Thread-0", "null", "root"],
      answer: 0,
      why: "The JVM names the starting thread main; new threads default to Thread-0, Thread-1..."
    }
  ],
  deep: [
    {
      title: "start() vs run()",
      points: [
        "start() asks the JVM for a new thread, which then calls run().",
        "run() called directly is an ordinary method call on the current thread.",
        "start() twice throws IllegalThreadStateException."
      ],
      visual: {
        type: "compare",
        left: { i: "🚀", t: "t.start()", items: ["new call stack", "runs in parallel", "only once per thread"] },
        right: { i: "🐢", t: "t.run()", items: ["plain method call", "same thread", "no parallel work"] }
      }
    },
    {
      title: "Priorities are only hints",
      points: [
        "Range 1 to 10; a new thread copies its creator's priority.",
        "The OS scheduler may ignore it; never rely on it for correctness.",
        "Use join() or locks for ordering, not priorities."
      ],
      visual: {
        type: "bars",
        unit: "priority",
        rows: [["MIN_PRIORITY", 1, "lowest"], ["NORM_PRIORITY", 5, "default"], ["MAX_PRIORITY", 10, "highest"]]
      }
    },
    {
      title: "Three ways to write a task",
      points: [
        "Runnable has one method, so a lambda can be the task.",
        "Name threads: new Thread(task, \"Rider-1\") helps in logs.",
        "Java 21 also offers lightweight virtual threads: Thread.ofVirtual().start(task)."
      ],
      visual: {
        type: "chips",
        cols: 3,
        items: [["🧬 extends Thread", "override run()"], ["🤝 Runnable class", "new Thread(obj)"], ["⚡ lambda", "new Thread(() -> ...)"]]
      }
    }
  ],
  underTheHood: [
    {
      title: "Own stack, shared heap",
      points: [
        "Each platform thread gets its own call stack (1 MB to 2 MB by default, -Xss).",
        "Locals live on that stack; objects live on the shared heap.",
        "Two threads holding one reference see the same object."
      ],
      visual: {
        type: "memory",
        stack: [
          { name: "main: score", type: "Score", ref: "h1" },
          { name: "Ticker: score", type: "Score", ref: "h1" },
          { name: "Ticker: over", type: "int", val: "2" }
        ],
        heap: [{ id: "h1", type: "Score", fields: [["runs", "148"], ["wickets", "3"]] }]
      }
    },
    {
      title: "count++ is three steps",
      points: [
        "Static count++ is getstatic, iconst_1, iadd, putstatic: read, add, write.",
        "A thread switch between read and write loses an update.",
        "synchronized blocks compile to monitorenter / monitorexit around the code."
      ],
      visual: {
        type: "seq",
        actors: ["Thread A", "count (heap)", "Thread B"],
        msgs: [
          ["Thread A", "count (heap)", "getstatic: 5"],
          ["Thread B", "count (heap)", "getstatic: 5"],
          ["Thread A", "count (heap)", "putstatic 6"],
          ["Thread B", "count (heap)", "putstatic 6, lost!"]
        ]
      }
    },
    {
      title: "Scheduler time slices",
      points: [
        "Java platform threads map one-to-one to OS threads.",
        "The OS hands out short CPU time slices; order is never guaranteed.",
        "sleep(), join() and locks park a thread off the CPU until ready."
      ],
      visual: { type: "cycle", center: "CPU core", steps: ["main runs", "switch", "Ticker runs", "switch"] }
    }
  ]
};
