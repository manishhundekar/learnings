// Extras for topic 11: Generics
export default {
  id: 11,
  analogy: {
    icon: "📦",
    title: "Labelled containers that accept only one kind",
    mantra: "Label the box once, and the compiler guards what goes in.",
    pairs: [
      ["Box<T> and Box<String>", "A container with a blank label, then the label written in"],
      ["Type safety", "The checker rejecting wrong items at the door"],
      ["Pair<K, V>", "A two-compartment tiffin with two labels"],
      ["<T extends Number>", "A box labelled 'numbers only'"],
      ["Wildcard ?", "Reading any box without knowing its label"],
      ["Type erasure", "Labels peeled off before the van leaves"],
    ],
  },
  examples: [
    {
      icon: "📦",
      title: "Raw parcel vs typed",
      scenario: "A courier box labelled 'anything' lets a wrong item in. A labelled Parcel<String> rejects it at the counter.",
      visual: {
        type: "memory",
        stack: [
          { name: "raw", type: "RawParcel", ref: "h1" },
          { name: "safe", type: "Parcel<String>", ref: "h2" }
        ],
        heap: [
          { id: "h1", type: "RawParcel", fields: [["item (Object)", "->h3"]] },
          { id: "h2", type: "Parcel", fields: [["item (Object)", "->h4"]] },
          { id: "h3", type: "Integer", fields: [["value", "42"]] },
          { id: "h4", type: "String", fields: [["value", "\"iPhone 15\""]] }
        ]
      },
      code: {
        file: "ParcelCheck",
        src: `public class ParcelCheck {
    public static void main(String[] args) {
        RawParcel raw = new RawParcel();
        raw.put(42); // oops, a number went in
        try {
            String phone = (String) raw.get(); // cast needed
            System.out.println(phone);
        } catch (ClassCastException e) {
            System.out.println("Runtime crash: " + e.getClass().getSimpleName());
        }

        Parcel<String> safe = new Parcel<>();
        safe.put("iPhone 15");
        // safe.put(42); would not compile: caught before running
        String phone = safe.get(); // no cast
        System.out.println("Delivered: " + phone.toUpperCase());
    }
}

class RawParcel {
    private Object item;
    void put(Object item) { this.item = item; }
    Object get() { return item; }
}

class Parcel<T> {
    private T item;
    void put(T item) { this.item = item; }
    T get() { return item; }
}`,
        output: `Runtime crash: ClassCastException
Delivered: IPHONE 15`
      },
      explain: [
        "RawParcel accepts any Object, so the mistake hides until runtime.",
        "Parcel<String> makes javac reject put(42) at compile time.",
        "Both store an Object reference in memory; only the checks differ."
      ],
      takeaway: "Generics move crashes from runtime to compile time."
    },
    {
      icon: "🔋",
      title: "Bounded average for numbers",
      scenario: "One Stats class averages cricket runs per over and phone battery levels, but refuses plain text.",
      visual: {
        type: "fan",
        from: { i: "🧪", t: "Stats<T extends Number>" },
        to: [
          { i: "✅", t: "Integer", s: "is a Number" },
          { i: "✅", t: "Double", s: "is a Number" },
          { i: "❌", t: "String", s: "compile error" }
        ]
      },
      code: {
        file: "RunRate",
        src: `public class RunRate {
    public static void main(String[] args) {
        Integer[] runs = {12, 8, 15, 6, 9};
        Double[] battery = {82.5, 64.0, 91.5};
        Stats<Integer> overs = new Stats<>(runs);
        Stats<Double> phones = new Stats<>(battery);
        System.out.println("Avg runs per over: " + overs.average());
        System.out.printf("Avg battery: %.1f%%%n", phones.average());
        // Stats<String> s; does not compile: String is not a Number
    }
}

class Stats<T extends Number> {
    private final T[] nums;

    Stats(T[] nums) { this.nums = nums; }

    double average() {
        double sum = 0;
        for (T n : nums) sum += n.doubleValue(); // allowed: T is a Number
        return sum / nums.length;
    }
}`,
        output: `Avg runs per over: 10.0
Avg battery: 79.3%`
      },
      explain: [
        "The bound promises T is a Number, so doubleValue() is allowed.",
        "Integer and Double both extend Number, so both fit.",
        "Stats<String> is rejected by javac before the program runs."
      ],
      takeaway: "Bounds let you use the parent's methods on T."
    },
    {
      icon: "🎮",
      title: "One method, any leaderboard",
      scenario: "A game leaderboard finds the top score, the last name A-Z, or the best rating with one method.",
      visual: {
        type: "fan",
        from: { i: "🧰", t: "<T> T best(T[])" },
        to: [
          { i: "🔢", t: "Integer[]", s: "-> 97" },
          { i: "🔤", t: "String[]", s: "-> Rohan" },
          { i: "⭐", t: "Double[]", s: "-> 4.8" }
        ]
      },
      code: {
        file: "Leaderboard",
        src: `public class Leaderboard {
    // <T extends Comparable<T>> makes compareTo available
    static <T extends Comparable<T>> T best(T[] items) {
        T top = items[0];
        for (T x : items) if (x.compareTo(top) > 0) top = x;
        return top;
    }

    static <K, V> Pair<V, K> swap(Pair<K, V> p) {
        return new Pair<>(p.value, p.key);
    }

    public static void main(String[] args) {
        Integer[] scores = {88, 97, 91};
        String[] players = {"Meera", "Aarav", "Rohan"};
        System.out.println("Top score : " + best(scores));
        System.out.println("Last A-Z  : " + best(players));
        Pair<String, Integer> entry = new Pair<>("Meera", 97);
        System.out.println("Pair      : " + entry + ", swapped " + swap(entry));
        System.out.println("Top rating: " + Leaderboard.<Double>best(new Double[] {4.2, 4.8}));
    }
}

class Pair<K, V> {
    final K key;
    final V value;
    Pair(K key, V value) { this.key = key; this.value = value; }
    public String toString() { return key + " -> " + value; }
}`,
        output: `Top score : 97
Last A-Z  : Rohan
Pair      : Meera -> 97, swapped 97 -> Meera
Top rating: 4.8`
      },
      explain: [
        "<T> before the return type makes the method itself generic.",
        "javac infers T from the argument: Integer, String or Double.",
        "swap returns Pair<V, K>: the type parameters trade places too."
      ],
      takeaway: "Generic methods: type parameters on just one method."
    },
    {
      icon: "🧽",
      title: "Erasure: one class file",
      scenario: "Box<String> and Box<Integer> look different in code, but the JVM sees one Box class with different labels.",
      visual: {
        type: "flow",
        steps: [
          { i: "✍️", t: "Box<String>", s: "source code" },
          { i: "🧽", t: "javac erases", s: "T -> Object" },
          { i: "📦", t: "Box.class", s: "one class file" },
          { i: "🏷️", t: "checkcast", s: "at use site" }
        ]
      },
      code: {
        file: "ErasureDemo",
        src: `import java.util.ArrayList;
import java.util.List;

public class ErasureDemo {
    public static void main(String[] args) throws Exception {
        Box<String> a = new Box<>();
        Box<Integer> b = new Box<>();
        System.out.println("Same class? " + (a.getClass() == b.getClass()));
        System.out.println("Runtime name: " + a.getClass().getName());
        System.out.println("Box.item is    " + Box.class.getDeclaredField("item").getType().getSimpleName());
        System.out.println("NumBox.item is " + NumBox.class.getDeclaredField("item").getType().getSimpleName());

        List<String> names = new ArrayList<>();
        names.add("Diya");
        String first = names.get(0); // javac inserts a (String) cast here
        System.out.println(first + " from a plain " + names.getClass().getSimpleName());
    }
}

class Box<T> {
    T item;
}

class NumBox<T extends Number> {
    T item;
}`,
        output: `Same class? true
Runtime name: Box
Box.item is    Object
NumBox.item is Number
Diya from a plain ArrayList`
      },
      explain: [
        "After checking types, javac erases T: Box's field becomes Object.",
        "A bounded T erases to its bound, so NumBox stores a Number.",
        "Reading a value gets a hidden checkcast, so no cast in your code."
      ],
      takeaway: "Generics are compile-time labels; the JVM sees raw classes."
    }
  ],
  interview: [
    {
      q: "Why use generics?",
      a: "Compile-time type safety and no manual casts. A List<String> rejects an Integer at compile time instead of failing with ClassCastException at runtime. One class also works for many types.",
      tip: "Say 'compile-time' and 'ClassCastException' in your answer.",
      level: "easy"
    },
    {
      q: "Can you write List<int>?",
      a: "No. Type arguments must be reference types. Use List<Integer>; autoboxing converts int values automatically when you add or read them.",
      tip: "Link generics to wrappers and autoboxing.",
      level: "easy"
    },
    {
      q: "What is type erasure?",
      a: "javac checks generic types, then removes them: T becomes Object (or its bound) and casts are inserted where values are used. At runtime List<String> and List<Integer> share one class.",
      tip: "Give the reason: compatibility with pre-Java-5 code.",
      level: "medium"
    },
    {
      q: "What does <T extends Number> mean?",
      a: "An upper bound: T can be Number or any subclass such as Integer or Double. Inside the class you can call Number methods like doubleValue() on T.",
      tip: "Note: extends is used even when the bound is an interface.",
      level: "medium"
    },
    {
      q: "Why can't you write new T() or new T[10]?",
      a: "After erasure the JVM does not know what T is, so it cannot pick a constructor or an array type. Pass a Supplier<T> or Class<T> instead.",
      tip: "Connect the restriction directly to erasure.",
      level: "hard"
    },
    {
      q: "Is List<Integer> a subtype of List<Number>?",
      a: "No. Generics are invariant; otherwise you could add a Double into a list of Integers. Use List<? extends Number> to read Numbers from either list.",
      tip: "Contrast with arrays: Integer[] is a Number[], risking ArrayStoreException.",
      level: "hard"
    }
  ],
  pitfalls: [
    {
      title: "Using raw types",
      bad: `List names = new ArrayList();
names.add(42);
String s = (String) names.get(0); // crash`,
      good: `List<String> names = new ArrayList<>();
names.add("Diya");
String s = names.get(0);`,
      why: "Raw types switch off the checks; the bad cast crashes only at runtime."
    },
    {
      title: "Number methods on unbounded T",
      bad: `class Stats<T> {
    double d(T x) { return x.doubleValue(); }
}`,
      good: `class Stats<T extends Number> {
    double d(T x) { return x.doubleValue(); }
}`,
      why: "Unbounded T is just Object to javac; add a bound to use Number methods."
    },
    {
      title: "instanceof with type arguments",
      bad: `Object obj = box;
if (obj instanceof Box<String>) { }`,
      good: `Object obj = box;
if (obj instanceof Box<?> b) { }`,
      why: "Erasure removes String at runtime, so the JVM cannot check it; use Box<?>."
    }
  ],
  quizMore: [
    {
      q: "After erasure, the field T item in class Box<T> has type...",
      options: ["String", "Object", "T", "void"],
      answer: 1,
      why: "An unbounded T erases to Object in the class file."
    },
    {
      q: "Which of these compiles?",
      options: ["Stats<String> with <T extends Number>", "T obj = new T();", "static <T> T first(T[] a)", "List<int> nums;"],
      answer: 2,
      why: "A generic method is fine; the others break the bound, erasure or the no-primitives rule."
    },
    {
      q: "new Box<String>().getClass() == new Box<Integer>().getClass() is...",
      options: ["true", "false", "Compile error", "Depends on the JVM"],
      answer: 0,
      why: "Erasure leaves one Box class at runtime for every type argument."
    }
  ],
  deep: [
    {
      title: "Type parameter names",
      points: [
        "General form: class Name<T1, T2, ..., Tn> { }",
        "Single capital letters by convention, so they stand out from classes.",
        "The diamond new Pair<>(...) lets javac infer the arguments."
      ],
      visual: {
        type: "chips",
        cols: 3,
        items: [["T", "Type"], ["E", "Element (lists)"], ["K, V", "Key, Value (maps)"], ["N", "Number"], ["R", "Return type"], ["S, U", "2nd, 3rd types"]]
      }
    },
    {
      title: "Bounded types",
      points: [
        "<T extends Number> accepts Number and its subclasses only.",
        "extends works for interfaces too: <T extends Comparable<T>>.",
        "Multiple bounds: <T extends Number & Comparable<T>>, class first."
      ],
      visual: {
        type: "tree",
        root: {
          i: "🔢",
          t: "Number",
          s: "upper bound",
          c: [
            { i: "1️⃣", t: "Integer", s: "allowed" },
            { i: "🌊", t: "Double", s: "allowed" },
            { i: "🔟", t: "Long", s: "allowed" }
          ]
        }
      }
    },
    {
      title: "Things generics cannot do",
      points: [
        "T is unknown at runtime, so the JVM cannot create it.",
        "Static members are shared by every Box<...>, so they cannot use T.",
        "Need objects? Pass a Supplier<T> or Class<T> in."
      ],
      visual: {
        type: "chips",
        cols: 2,
        items: [["new T()", "not allowed"], ["new T[10]", "not allowed"], ["Box<int>", "use Box<Integer>"], ["static T x", "not allowed"], ["x instanceof T", "not allowed"]]
      }
    }
  ],
  underTheHood: [
    {
      title: "Erasure: T becomes Object",
      points: [
        "javac checks types, then erases T to Object in the .class file.",
        "Where you read a value, javac inserts a checkcast instruction.",
        "Box<String> and Box<Integer> share one Box.class at runtime."
      ],
      visual: {
        type: "seq",
        actors: ["main", "Box.class", "JVM"],
        msgs: [
          ["main", "Box.class", "getfield item: Object"],
          ["main", "JVM", "checkcast String"],
          ["JVM", "main", "String ok"]
        ]
      }
    },
    {
      title: "Bounded T erases to its bound",
      points: [
        "NumBox<T extends Number> stores its field as Number.",
        "n.doubleValue() compiles to a plain invokevirtual on Number.",
        "The bound is why Number methods are legal on T."
      ],
      visual: {
        type: "compare",
        left: { i: "📦", t: "<T>", items: ["T -> Object", "checkcast at use", "Object methods only"] },
        right: { i: "🔢", t: "<T extends Number>", items: ["T -> Number", "Number methods ok", "no cast for Number"] }
      }
    },
    {
      title: "Zero runtime cost",
      points: [
        "No extra class per type argument, unlike C++ templates.",
        "Only traces: checkcast instructions plus Signature metadata for tools.",
        "Primitives still need boxing: List<Integer> stores Integer objects."
      ],
      visual: {
        type: "memory",
        stack: [
          { name: "a", type: "Box<String>", ref: "h1" },
          { name: "b", type: "Box<Integer>", ref: "h2" }
        ],
        heap: [
          { id: "h1", type: "Box", fields: [["item", "->h3"]] },
          { id: "h2", type: "Box", fields: [["item", "->h4"]] },
          { id: "h3", type: "String", fields: [["value", "\"Diya\""]] },
          { id: "h4", type: "Integer", fields: [["value", "7"]] }
        ]
      }
    }
  ]
};
