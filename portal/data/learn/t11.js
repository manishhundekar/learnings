// In-depth lessons for topic 11, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "what-are-generics",
    title: "What are generics?",
    icon: "🎁",
    hook: "A steel tiffin box can carry rajma chawal one day and idli the next. You write the box once, and the label on top says what is inside today.",
    remember: "Generics are labelled hostel lockers: the label says what goes in, the compiler checks every deposit.",
    explain: [
      "Generics let you write a class or method once and use it with many types. Box<T> has a type parameter T, a placeholder that means 'whatever type you choose later'.",
      "When you write Box<String>, T becomes String for that box. The compiler now remembers what the box holds: take() returns a String, and put(42) is rejected before the program runs.",
      "Without generics you would either copy the class for every type (StringBox, IntegerBox...) or store Object and cast everywhere. Generics give reuse AND type safety together, which is why every Java collection uses them."
    ],
    visual: {
      type: "fan",
      from: { i: "📦", t: "class Box<T>", s: "written once" },
      to: [
        { i: "🍛", t: "Box<String>", s: "take() gives a String" },
        { i: "🪙", t: "Box<Integer>", s: "take() gives an Integer" },
        { i: "🎟️", t: "Box<Ticket>", s: "your own classes too" }
      ]
    },
    code: {
      file: "TiffinBox",
      src: `class Box<T> {
    private T item;

    void put(T item) {
        this.item = item;
    }

    T take() {
        return item;
    }
}

public class TiffinBox {
    public static void main(String[] args) {
        Box<String> lunch = new Box<>();
        lunch.put("rajma chawal");
        String food = lunch.take();
        System.out.println("Lunch box has: " + food.toUpperCase());

        Box<Integer> coins = new Box<>();
        coins.put(20);
        int value = coins.take();
        System.out.println("Coin box has: Rs " + (value + 5));

        // lunch.put(42); would not compile
        System.out.println("Same class at runtime? " + (lunch.getClass() == coins.getClass()));
    }
}`,
      output: `Lunch box has: RAJMA CHAWAL
Coin box has: Rs 25
Same class at runtime? true`
    },
    behind: [
      ["javac", "javac checks every use against the type argument: lunch.put(42) fails with 'incompatible types: int cannot be converted to String'. All of this checking happens at compile time."],
      ["javac", "After checking, javac erases T. The Box.class file stores item as Object and take() as returning Object, and it inserts a checkcast String where you call lunch.take()."],
      ["ClassLoader", "Only one Box.class is ever loaded, no matter how many type arguments you use. That is why lunch.getClass() == coins.getClass() is true."],
      ["Memory", "A Box<String> and a Box<Integer> are identical objects in memory: a header plus one reference field. The <String> label lives only in your source and in javac's head."]
    ],
    rules: [
      "Type parameters are written in angle brackets: class Box<T>.",
      "By convention use single capitals: T type, E element, K key, V value, N number.",
      "The type argument is chosen when you use the class: Box<String>.",
      "Generic checks happen at compile time, not at runtime."
    ],
    mistake: {
      bad: `Box lunch = new Box(); // raw type
lunch.put("idli");
String s = (String) lunch.take();`,
      good: `Box<String> lunch = new Box<>();
lunch.put("idli");
String s = lunch.take();`,
      why: "A raw Box switches off all generic checks, so you are back to manual casts and runtime crashes. Always give the type argument."
    },
    tip: "Define generics in one line for interviews: 'Generics are parameterized types that move type errors from runtime to compile time and remove the need for casts.' Then mention that collections like List<E> are the most common example.",
    check: {
      q: "What is the main benefit of Box<String> over a Box that stores Object?",
      options: ["It runs much faster", "Type errors are caught at compile time and no casts are needed", "It uses less memory", "It can store primitives directly"],
      answer: 1,
      why: "Generics are about type safety. At runtime both versions are practically the same, but the generic one lets javac reject wrong types and add casts for you."
    }
  },
  {
    id: "simple-generic-class",
    title: "A simple generic class",
    icon: "🎟️",
    hook: "The Campus Café token machine prints a token that can carry a number, a dish name or an amount. One Token class, many kinds of value.",
    remember: "class Box<T> is a box with a blank label; new Box<String> fills the label in.",
    explain: [
      "To make a class generic, add <T> after its name. Inside, use T like any type: for a field, a constructor parameter, a return type.",
      "When you create Token<Integer>, think of every T in the class being replaced by Integer for that object. get() then returns an Integer and you can use it as a number straight away, no cast.",
      "You can create as many differently typed objects from the same class as you like. Token<String> and Token<Double> live side by side, each one type-checked on its own."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "number", type: "Token<Integer>", ref: "t1" },
        { name: "name", type: "Token<String>", ref: "t2" }
      ],
      heap: [
        { id: "t1", type: "Token", fields: [["value", "->i1"]] },
        { id: "i1", type: "Integer", fields: [["value", 42]] },
        { id: "t2", type: "Token", fields: [["value", "->s1"]] },
        { id: "s1", type: "String", fields: [["text", "\"Masala Dosa\""]] }
      ]
    },
    code: {
      file: "TokenMachine",
      src: `class Token<T> {
    private final T value;

    Token(T value) {
        this.value = value;
    }

    T get() {
        return value;
    }

    String describe() {
        return value + " (" + value.getClass().getSimpleName() + ")";
    }
}

public class TokenMachine {
    public static void main(String[] args) {
        Token<Integer> number = new Token<>(42);
        Token<String> name = new Token<>("Masala Dosa");
        Token<Double> amount = new Token<Double>(89.5);

        System.out.println(number.describe());
        System.out.println(name.describe());
        System.out.println(amount.describe());

        int next = number.get() + 1;
        String shout = name.get().toUpperCase();
        System.out.println("next token " + next + ", order " + shout);
        System.out.println("with tip: " + (amount.get() + 10.5));
    }
}`,
      output: `42 (Integer)
Masala Dosa (String)
89.5 (Double)
next token 43, order MASALA DOSA
with tip: 100.0`
    },
    behind: [
      ["javac", "In Token.class the field value is stored with type Object, and get() returns Object. A Signature attribute keeps the <T> information for tools and reflection."],
      ["javac", "number.get() + 1 compiles to: call get(), checkcast Integer, intValue(), add 1. The cast you did not write is still there, javac wrote it for you and proved it safe."],
      ["Memory", "Token<Integer> holds a reference to an Integer object, never a raw int. new Token<>(42) autoboxes 42 first."],
      ["Runtime", "value.getClass() reports the real object's class (Integer, String, Double), not T. T itself does not exist while the program runs."]
    ],
    rules: [
      "Use T inside the class wherever the type should vary.",
      "Each object fixes T once, when it is created.",
      "Token<Integer> and Token<String> are different types to javac; you cannot assign one to the other.",
      "You may still write the full type on the right (new Token<Double>(...)) but <> is shorter."
    ],
    mistake: {
      bad: `Token<Integer> t = new Token<>("42");`,
      good: `Token<Integer> t = new Token<>(42);`,
      why: "\"42\" is a String, but T is Integer here, so javac refuses. The generic type protects the constructor too."
    },
    tip: "If asked to 'write a generic class', write a tiny holder like Token<T> with a field, constructor and getter. Then explain that T is replaced by the type argument at compile time, and erased to Object in bytecode.",
    check: {
      q: "Given Token<String> t = new Token<>(\"chai\"); what is the type of t.get()?",
      options: ["Object", "T", "String", "Token"],
      answer: 2,
      why: "For this object T is String, so get() returns a String and you can call t.get().length() without any cast."
    }
  },
  {
    id: "reference-types-only",
    title: "Generics work only with objects",
    icon: "🧱",
    hook: "A courier locker accepts parcels, not loose coins. A generic class is the same: it accepts objects, so a plain int has to be packed into an Integer first.",
    remember: "Generic lockers take only parcels: box an int as Integer first, Box<int> will not compile.",
    explain: [
      "A type argument must be a reference type: a class, an interface, an array or an enum. Primitive types like int, char and double are not allowed, so Shelf<int> is a compile error.",
      "The fix is the wrapper class: Shelf<Integer>, Shelf<Character>, Shelf<Double>. Thanks to autoboxing you can still add 45 and read it back into an int without extra code.",
      "Why the rule? After compiling, T turns into Object, and an Object variable can only hold a reference. There is no place to put 4 raw bytes of an int there."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["Shelf<int>", "error: unexpected type"],
        ["Shelf<Integer>", "OK, 45 is autoboxed"],
        ["Shelf<char>", "error: unexpected type"],
        ["Shelf<Character>", "OK, 'A' is autoboxed"],
        ["Shelf<int[]>", "OK, arrays are objects"],
        ["Shelf<CupSize>", "OK, enums are classes"]
      ]
    },
    code: {
      file: "ScoreShelf",
      src: `import java.util.ArrayList;
import java.util.List;

class Shelf<T> {
    private final List<T> items = new ArrayList<>();

    void add(T x) {
        items.add(x);
    }

    T get(int i) {
        return items.get(i);
    }

    int size() {
        return items.size();
    }
}

public class ScoreShelf {
    public static void main(String[] args) {
        // Shelf<int> runs = new Shelf<>(); does not compile
        Shelf<Integer> runs = new Shelf<>();
        runs.add(45);
        runs.add(102);
        runs.add(7);
        int total = 0;
        for (int i = 0; i < runs.size(); i++) {
            total += runs.get(i);
        }
        System.out.println("Innings total: " + total);

        Shelf<Character> grades = new Shelf<>();
        grades.add('A');
        char g = grades.get(0);
        System.out.println("First grade: " + g);

        Shelf<int[]> overs = new Shelf<>();
        overs.add(new int[] { 1, 4, 6 });
        System.out.println("Arrays are objects, so int[] works: " + overs.get(0)[2]);
    }
}`,
      output: `Innings total: 154
First grade: A
Arrays are objects, so int[] works: 6`
    },
    behind: [
      ["javac", "Shelf<int> fails with 'unexpected type, required: reference, found: int'. The language rule exists because generic code is compiled only once, for references."],
      ["javac", "runs.add(45) becomes runs.add(Integer.valueOf(45)), and total += runs.get(i) becomes checkcast Integer then intValue(). Boxing makes the rule feel invisible."],
      ["Memory", "Each element is a separate Integer object, about 16 bytes plus a reference, compared with 4 bytes in an int[]. For millions of numbers, a plain int[] is far lighter."],
      ["JVM", "int[] is itself an object on the heap with a header and a length, so it can be a type argument even though int cannot."]
    ],
    rules: [
      "Type arguments must be reference types, never primitives.",
      "Use the wrapper: Integer, Long, Double, Character, Boolean and so on.",
      "Arrays of primitives (int[]) are objects and are allowed.",
      "For heavy number crunching prefer primitive arrays or IntStream over List<Integer>."
    ],
    mistake: {
      bad: `List<double> prices = new ArrayList<>();`,
      good: `List<Double> prices = new ArrayList<>();`,
      why: "double is a primitive. Generic types need objects, so use the Double wrapper and let autoboxing handle the conversion."
    },
    tip: "If asked 'why can't generics use primitives?', answer with erasure: T becomes Object in bytecode, and Object can only reference objects. Mention that Project Valhalla in future Java aims to relax this.",
    check: {
      q: "Which declaration compiles?",
      options: ["Shelf<int> s;", "Shelf<boolean> s;", "Shelf<long[]> s;", "Shelf<char> s;"],
      answer: 2,
      why: "long[] is an array, and every array is an object, so it is a valid type argument. The other three are primitives."
    }
  },
  {
    id: "generics-type-safety",
    title: "How generics improve type safety",
    icon: "🛡️",
    hook: "Before exams you keep your hall ticket in a locker. Imagine opening it on exam day and finding someone's ₹500 note instead. An Object locker allows exactly that.",
    remember: "Generics are the exam hall door checker: wrong types stopped at compile time, not mid-exam.",
    explain: [
      "Before generics, reusable classes stored Object. Anything could go in, so getting a value out needed a cast: (String) locker.fetch(). The compiler simply trusted you.",
      "If a wrong type slipped in, nothing complained until the cast ran and threw ClassCastException at runtime, often far away from the line that caused the bug.",
      "A generic Locker<String> refuses anything that is not a String at compile time. The bug is shown in your editor with a red line, not discovered by a user in production. And the casts disappear."
    ],
    visual: {
      type: "compare",
      left: { i: "🗃️", t: "RawLocker (Object)", items: ["store(Object): anything goes in", "fetch() needs a manual cast", "wrong type found at RUNTIME", "ClassCastException crash"] },
      right: { i: "🔐", t: "Locker<String>", items: ["store(String): only Strings", "fetch() already returns String", "wrong type found at COMPILE time", "cast inserted and proven safe by javac"] }
    },
    code: {
      file: "SafeLocker",
      src: `class RawLocker {
    private Object thing;

    void store(Object thing) {
        this.thing = thing;
    }

    Object fetch() {
        return thing;
    }
}

class Locker<T> {
    private T thing;

    void store(T thing) {
        this.thing = thing;
    }

    T fetch() {
        return thing;
    }
}

public class SafeLocker {
    public static void main(String[] args) {
        RawLocker old = new RawLocker();
        old.store("Hall ticket");
        String ticket = (String) old.fetch();
        System.out.println("Old locker gave: " + ticket);

        old.store(500);
        try {
            String oops = (String) old.fetch();
            System.out.println(oops);
        } catch (ClassCastException e) {
            System.out.println("Runtime crash: ClassCastException");
        }

        Locker<String> safe = new Locker<>();
        safe.store("Admit card");
        String card = safe.fetch();
        System.out.println("Generic locker gave: " + card + ", length " + card.length());
        // safe.store(500); is a compile error, caught before running
    }
}`,
      output: `Old locker gave: Hall ticket
Runtime crash: ClassCastException
Generic locker gave: Admit card, length 10`
    },
    behind: [
      ["javac", "In RawLocker, (String) old.fetch() compiles to checkcast String, and javac cannot know if it will succeed. In Locker<String>, javac adds the same checkcast but has already proven nothing else can be inside."],
      ["Runtime", "checkcast compares the object's real class with String. The stored Integer fails, so the JVM throws ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String."],
      ["Bytes", "Interesting fact: after erasure, RawLocker.class and Locker.class contain nearly identical bytecode. The safety is all added by javac's checks, not by different machine code."],
      ["JVM", "Because both versions run the same instructions, generics cost nothing extra at runtime. You get safety for free."]
    ],
    rules: [
      "Prefer generic types over Object fields that need casts.",
      "A ClassCastException in generic code usually means someone used a raw type.",
      "Treat 'unchecked' compiler warnings as real bugs waiting to happen.",
      "Generics move errors from runtime to compile time; they do not add runtime checks."
    ],
    mistake: {
      bad: `List items = new ArrayList();
items.add("pen");
items.add(10);
String s = (String) items.get(1); // crash`,
      good: `List<String> items = new ArrayList<>();
items.add("pen");
// items.add(10); will not compile
String s = items.get(0);`,
      why: "The raw List accepts mixed types and fails only when cast. List<String> stops the wrong add at compile time."
    },
    tip: "Say 'Generics give compile-time type safety and eliminate explicit casts; the casts still exist in bytecode, but javac inserts them and guarantees they will succeed.' That second half impresses interviewers.",
    check: {
      q: "When is the error caught for Locker<String> l = new Locker<>(); l.store(500);?",
      options: ["At runtime as ClassCastException", "At compile time", "Never, it is allowed", "When the garbage collector runs"],
      answer: 1,
      why: "T is String, so store expects a String. javac sees an int (or Integer) and refuses to compile the line."
    }
  },
  {
    id: "two-type-parameters",
    title: "Two type parameters: Pair<K, V>",
    icon: "🤝",
    hook: "A scorecard links a batter's name to runs, and the seat chart links a seat number to booked or not. Two values, two different types, one tidy Pair.",
    remember: "Pair<K, V> is a WhatsApp contact: one name linked to one number, each its own type.",
    explain: [
      "A generic class can have more than one type parameter, separated by commas: class Pair<K, V>. K and V can be completely different types, or the same.",
      "When you create it, give one type argument per parameter, in order: Pair<String, Integer> for name and runs, Pair<Integer, Boolean> for seat and status.",
      "This is exactly the idea behind Map<K, V> and Map.Entry<K, V> in Java's collections. Type arguments can even be generic themselves, like Pair<String, Pair<String, Integer>>."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "top", type: "Pair<String,Integer>", ref: "p1" }
      ],
      heap: [
        { id: "p1", type: "Pair", fields: [["key", "->s1"], ["value", "->i1"]] },
        { id: "s1", type: "String", fields: [["text", "\"Riya\""]] },
        { id: "i1", type: "Integer", fields: [["value", 82]] }
      ]
    },
    code: {
      file: "PlayerStats",
      src: `class Pair<K, V> {
    private final K key;
    private final V value;

    Pair(K key, V value) {
        this.key = key;
        this.value = value;
    }

    K getKey() {
        return key;
    }

    V getValue() {
        return value;
    }

    @Override
    public String toString() {
        return key + "=" + value;
    }
}

public class PlayerStats {
    public static void main(String[] args) {
        Pair<String, Integer> top = new Pair<>("Riya", 82);
        Pair<Integer, Boolean> seat = new Pair<>(14, true);
        System.out.println(top + " | " + seat);

        int runsNeeded = 100 - top.getValue();
        System.out.println(top.getKey() + " needs " + runsNeeded + " for a century");

        String status = seat.getValue() ? "booked" : "free";
        System.out.println("Seat " + seat.getKey() + " is " + status);

        Pair<String, Pair<String, Integer>> captain = new Pair<>("Captain", top);
        System.out.println(captain);
        System.out.println("Captain's runs: " + captain.getValue().getValue());
    }
}`,
      output: `Riya=82 | 14=true
Riya needs 18 for a century
Seat 14 is booked
Captain=Riya=82
Captain's runs: 82`
    },
    behind: [
      ["javac", "Both K and V are erased to Object, so Pair.class has two Object fields. getKey() and getValue() return Object in bytecode."],
      ["javac", "100 - top.getValue() becomes checkcast Integer, intValue(), isub. seat.getValue() ? ... becomes checkcast Boolean, booleanValue(), ifeq."],
      ["Memory", "A Pair object holds two references (key and value), each pointing to its own object on the heap. 82 is a cached Integer, 'Riya' is a String in the string pool."],
      ["Runtime", "captain.getValue().getValue() is two calls and two casts: first to Pair, then to Integer. javac tracked the nested types so you never wrote either cast."]
    ],
    rules: [
      "Separate type parameters with commas: <K, V>.",
      "Supply type arguments in the same order as the parameters.",
      "Type arguments can be generic types themselves.",
      "Make pair fields final so the pair cannot change after creation."
    ],
    mistake: {
      bad: `Pair<String, Integer> p = new Pair<>(82, "Riya");`,
      good: `Pair<String, Integer> p = new Pair<>("Riya", 82);`,
      why: "Order matters. K is String and V is Integer, so the constructor expects (String, Integer). Swapped arguments are a compile error."
    },
    tip: "Mention that Java's Map<K, V> is the real-world version of Pair, and that since Java 16 a record like record Pair<K, V>(K key, V value) {} gives you the whole class in one line.",
    check: {
      q: "For Pair<Integer, String> p = new Pair<>(7, \"Dhoni\"); what does p.getKey() return?",
      options: ["\"Dhoni\" as a String", "7 as an Integer", "Object that needs a cast", "Compile error"],
      answer: 1,
      why: "K is the first parameter and was set to Integer, so getKey() returns the Integer 7. javac inserts the cast for you."
    }
  },
  {
    id: "general-form",
    title: "The general form of a generic class",
    icon: "📐",
    hook: "A metro trip has a start station, an end station and a fare. Three pieces of different types, one reusable class with three type parameters.",
    remember: "A generic class header is a blank form; each type parameter is a slot filled later.",
    explain: [
      "The pattern is: class ClassName<T1, T2, ..., Tn> { ... }. You may declare as many type parameters as you need, though one to three is typical.",
      "To create an object, write ClassName<Arg1, ..., Argn> var = new ClassName<Arg1, ..., Argn>(args). Since Java 7 the diamond <> lets javac fill in the right side: new ClassName<>(args).",
      "With var (Java 10+) and the diamond together, javac infers the types from the constructor arguments. The generic type still exists and is fully checked, you just typed less."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📝", t: "class Trip<A, B, C>", s: "declare the parameters" },
        { i: "🏷️", t: "Trip<String, String, Integer>", s: "choose type arguments" },
        { i: "💎", t: "new Trip<>(...)", s: "diamond: javac infers" },
        { i: "✅", t: "checked everywhere", s: "then erased to Object" }
      ]
    },
    code: {
      file: "MetroTrip",
      src: `import java.util.ArrayList;
import java.util.List;

class Trip<A, B, C> {
    final A from;
    final B to;
    final C fare;

    Trip(A from, B to, C fare) {
        this.from = from;
        this.to = to;
        this.fare = fare;
    }

    @Override
    public String toString() {
        return "(" + from + " -> " + to + ", Rs " + fare + ")";
    }
}

public class MetroTrip {
    public static void main(String[] args) {
        Trip<String, String, Integer> full = new Trip<String, String, Integer>("Rajiv Chowk", "Hauz Khas", 30);
        Trip<String, String, Integer> diamond = new Trip<>("MG Road", "Indiranagar", 20);
        var inferred = new Trip<>("Andheri", "Ghatkopar", 35);

        System.out.println(full);
        System.out.println(diamond);
        System.out.println(inferred + " fare + 10 = " + (inferred.fare + 10));

        List<Trip<String, String, Integer>> trips = new ArrayList<>();
        trips.add(full);
        trips.add(diamond);
        trips.add(inferred);
        int spent = 0;
        for (Trip<String, String, Integer> t : trips) {
            spent += t.fare;
        }
        System.out.println("Trips: " + trips.size() + ", spent Rs " + spent);
    }
}`,
      output: `(Rajiv Chowk -> Hauz Khas, Rs 30)
(MG Road -> Indiranagar, Rs 20)
(Andheri -> Ghatkopar, Rs 35) fare + 10 = 45
Trips: 3, spent Rs 85`
    },
    behind: [
      ["javac", "For the diamond, javac looks at the target type (left side) or the constructor arguments and infers <String, String, Integer>. With var there is no left side, so the arguments decide."],
      ["javac", "inferred.fare + 10 compiles because javac knows fare is an Integer. It reads the Object field, adds checkcast Integer and intValue()."],
      ["ClassLoader", "Whatever the type arguments, the JVM loads one Trip.class with three Object fields. No new class is generated per combination."],
      ["Memory", "Each Trip holds three references. Strings point into the string pool, fares point to cached Integer objects because 20, 30 and 35 are below 128."]
    ],
    rules: [
      "General form: class Name<T1, T2, ..., Tn>.",
      "Create with new Name<Arg1, ..., Argn>(...) or the diamond new Name<>(...).",
      "var with a diamond infers from the constructor arguments.",
      "Never leave out the <> entirely; that creates a raw type."
    ],
    mistake: {
      bad: `Trip<String, String, Integer> t = new Trip("A", "B", 10); // raw`,
      good: `Trip<String, String, Integer> t = new Trip<>("A", "B", 10);`,
      why: "Without <> the right side is a raw Trip, which turns off generic checking and gives an 'unchecked' warning. Two characters fix it."
    },
    tip: "If asked about the diamond operator, say it was added in Java 7 for type inference on constructors, it works with anonymous classes since Java 9, and that leaving it out creates a raw type, not an inferred one.",
    check: {
      q: "What does var t = new Trip<>(\"A\", \"B\", 5); infer as the type of t?",
      options: ["Trip (raw)", "Trip<Object, Object, Object>", "Trip<String, String, Integer>", "Compile error"],
      answer: 2,
      why: "With no left-side type, javac infers from the arguments: two Strings and an int that boxes to Integer."
    }
  },
  {
    id: "bounded-types",
    title: "Bounded types",
    icon: "📏",
    hook: "A CGPA calculator should accept marks as Integer or Double, but never a String like \"eighty\". A bound tells Java exactly which types are allowed in.",
    remember: "<T extends Number> is a 'members only' gate: Integer and Double enter, String is turned away.",
    explain: [
      "Plain <T> accepts any type, so inside the class you can only use Object methods on T. You cannot call doubleValue(), because T might be a String.",
      "A bound fixes that: <T extends Number> means T must be Number or one of its subclasses (Integer, Double, Long...). Now javac knows every T has doubleValue(), and Stats<String> will not compile.",
      "You can add more bounds with &: <T extends Number & Comparable<T>> means T must be a number AND comparable with itself, so you can also find the maximum."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🔢", t: "Number", s: "upper bound: T extends Number",
        c: [
          { i: "✅", t: "Integer", s: "Stats<Integer>" },
          { i: "✅", t: "Double", s: "Stats<Double>" },
          { i: "✅", t: "Long", s: "Stats<Long>" },
          { i: "✅", t: "BigDecimal", s: "Stats<BigDecimal>" }
        ]
      }
    },
    code: {
      file: "MarksAverage",
      src: `class Stats<T extends Number & Comparable<T>> {
    private final T[] nums;

    Stats(T[] nums) {
        this.nums = nums;
    }

    double average() {
        double sum = 0;
        for (T n : nums) {
            sum += n.doubleValue();
        }
        return sum / nums.length;
    }

    T max() {
        T best = nums[0];
        for (T n : nums) {
            if (n.compareTo(best) > 0) best = n;
        }
        return best;
    }
}

public class MarksAverage {
    public static void main(String[] args) {
        Integer[] marks = { 78, 85, 92, 67 };
        Double[] cgpa = { 8.5, 9.1, 7.8 };
        Long[] steps = { 12000L, 8000L };

        Stats<Integer> m = new Stats<>(marks);
        Stats<Double> c = new Stats<>(cgpa);
        Stats<Long> s = new Stats<>(steps);

        System.out.println("Average marks: " + m.average());
        System.out.printf("Average CGPA: %.2f%n", c.average());
        System.out.println("Average steps: " + s.average());
        System.out.println("Highest marks: " + m.max());
        System.out.println("Highest CGPA: " + c.max());
        // new Stats<>(new String[] { "A" }) would not compile
    }
}`,
      output: `Average marks: 80.5
Average CGPA: 8.47
Average steps: 10000.0
Highest marks: 92
Highest CGPA: 9.1`
    },
    behind: [
      ["javac", "With a bound, T erases to its first bound, Number, not to Object. The field nums becomes a Number[] and n.doubleValue() is a direct call on Number with no cast."],
      ["javac", "The second bound Comparable<T> is not part of the erasure, so for n.compareTo(best) javac inserts a checkcast Comparable before the call."],
      ["Runtime", "n.doubleValue() is a virtual call: for an Integer it runs Integer.doubleValue(), for a Long it runs Long.doubleValue(). Each subclass knows how to convert itself."],
      ["javac", "Stats<String> fails at compile time with 'type argument String is not within bounds of type-variable T'. The bound is a compile-time guard."]
    ],
    rules: [
      "<T extends X> works for both classes and interfaces; the keyword is always extends.",
      "Multiple bounds: one class first, then interfaces, joined with &.",
      "Inside the class you may call any method of the bound on a T.",
      "T erases to its first bound, so order your bounds thoughtfully."
    ],
    mistake: {
      bad: `class Stats<T> {
    double first(T x) { return x.doubleValue(); }
}`,
      good: `class Stats<T extends Number> {
    double first(T x) { return x.doubleValue(); }
}`,
      why: "With an unbounded T, javac only knows x is some Object, and Object has no doubleValue(). The bound promises that every T is a Number."
    },
    tip: "If asked 'implements or extends in a bound?', say generics always use extends, even for interfaces, like <T extends Comparable<T>>. Then mention multiple bounds with & and that the class bound must come first.",
    check: {
      q: "Given class Stats<T extends Number>, which line compiles?",
      options: ["Stats<String> s;", "Stats<Object> s;", "Stats<Double> s;", "Stats<Character> s;"],
      answer: 2,
      why: "Only subclasses of Number fit the bound. Double extends Number; String, Object and Character do not."
    }
  },
  {
    id: "generic-methods-wildcards",
    title: "Generic methods and the ? wildcard",
    icon: "🧩",
    hook: "The college notice board prints anything: event names, room numbers, dates. One printing method should work for all of them without being copied.",
    remember: "A generic method is a universal charger: one plug, any phone, type decided at each call.",
    explain: [
      "A method can have its own type parameter, even inside a normal class. Put <T> before the return type: static <T> void printAll(T[] items). Each call picks its own T.",
      "Usually you do not name T at the call site. javac infers it from the arguments: printAll(new String[]{...}) makes T String. You can still be explicit: NoticeBoard.<String>best(a, b).",
      "Bonus, the wildcard ?: it means 'some unknown type'. List<? extends Number> accepts a List<Integer> or a List<Double>, useful when you only read values. List<?> accepts a list of anything."
    ],
    visual: {
      type: "fan",
      from: { i: "🧩", t: "static <T> void printAll(T[] items)", s: "T inferred at every call" },
      to: [
        { i: "📝", t: "printAll(String[])", s: "T = String" },
        { i: "🔢", t: "printAll(Integer[])", s: "T = Integer" },
        { i: "❓", t: "total(List<? extends Number>)", s: "wildcard: read as Number" }
      ]
    },
    code: {
      file: "NoticeBoard",
      src: `import java.util.List;

public class NoticeBoard {
    static <T> void printAll(T[] items) {
        StringBuilder sb = new StringBuilder();
        for (T item : items) {
            sb.append("[").append(item).append("] ");
        }
        System.out.println(sb.toString().trim());
    }

    static <T extends Comparable<T>> T best(T a, T b) {
        return a.compareTo(b) >= 0 ? a : b;
    }

    static double total(List<? extends Number> amounts) {
        double sum = 0;
        for (Number n : amounts) {
            sum += n.doubleValue();
        }
        return sum;
    }

    static int countAll(List<?> anything) {
        return anything.size();
    }

    public static void main(String[] args) {
        printAll(new String[] { "Quiz", "Hackathon", "Fest" });
        printAll(new Integer[] { 9, 10, 11 });
        System.out.println("best of 72 and 88: " + best(72, 88));
        System.out.println("later word: " + best("chai", "coffee"));
        System.out.println("explicit type: " + NoticeBoard.<String>best("idli", "dosa"));
        System.out.println("UPI total: " + total(List.of(120, 80, 45)));
        System.out.println("canteen total: " + total(List.of(12.5, 7.5)));
        System.out.println("items in mixed list: " + countAll(List.of("a", 1, 'c')));
    }
}`,
      output: `[Quiz] [Hackathon] [Fest]
[9] [10] [11]
best of 72 and 88: 88
later word: coffee
explicit type: idli
UPI total: 245.0
canteen total: 20.0
items in mixed list: 3`
    },
    behind: [
      ["javac", "For each call javac runs type inference: best(72, 88) boxes both ints, sees two Integers, and sets T = Integer, which satisfies Comparable<Integer>."],
      ["Bytes", "Erasure makes printAll(Object[]) and best(Comparable, Comparable) in bytecode. Only one copy of each method exists, shared by every call."],
      ["javac", "List<? extends Number> lets you read elements as Number, but javac blocks amounts.add(5), because the real list might be a List<Double>. That keeps the caller's list safe."],
      ["Runtime", "List.of(...) builds an immutable list. The wildcard only describes what the method may do with it; nothing extra happens at runtime."]
    ],
    rules: [
      "Declare a generic method's type parameter before the return type: static <T> T pick(...).",
      "Let javac infer T; write Class.<Type>method() only when inference needs help.",
      "? extends X: you can read as X but cannot add (a producer).",
      "? super X: you can add X values (a consumer). Remember PECS: Producer Extends, Consumer Super."
    ],
    mistake: {
      bad: `static double total(List<Number> amounts) { ... }
total(List.of(120, 80)); // List<Integer> rejected`,
      good: `static double total(List<? extends Number> amounts) { ... }
total(List.of(120, 80)); // works`,
      why: "A List<Integer> is NOT a List<Number>, even though Integer is a Number. The wildcard ? extends Number accepts lists of any Number subtype."
    },
    tip: "Generic methods plus PECS is a favourite senior question. Quote Collections.copy(List<? super T> dest, List<? extends T> src) as the example: read from the producer with extends, write to the consumer with super.",
    check: {
      q: "Is a List<Integer> accepted by a parameter of type List<Number>?",
      options: ["Yes, Integer extends Number", "No, use List<? extends Number>", "Only with a cast to Number", "Only at runtime"],
      answer: 1,
      why: "Generic types are invariant: List<Integer> and List<Number> are unrelated. If it were allowed, someone could add a Double into your Integer list."
    }
  },
  {
    id: "generics-limits",
    title: "What generics cannot do",
    icon: "🚧",
    hook: "A label on a parcel says 'Books', but the courier van only sees a box. Once your code is compiled, generic labels are removed, and some tricks become impossible.",
    remember: "Erasure peels generic labels off after compiling, so new T() and instanceof T are impossible.",
    explain: [
      "Java implements generics with type erasure: javac checks the types, then removes them. At runtime a List<String> is just a List. This kept old code and old JVMs working when generics arrived in Java 5.",
      "Because T is gone at runtime, you cannot write new T(), new T[10], a static T field, or obj instanceof Box<String>. Primitive type arguments are not allowed either, as you saw earlier.",
      "There are clean workarounds: pass a Supplier<T> (like StringBuilder::new) to create objects, use a List<T> instead of a T[], and check instanceof Box<?>. Ignore unchecked warnings and you get heap pollution: wrong types sneaking into a collection."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["new T()", "no: T is unknown at runtime, pass a Supplier<T>"],
        ["new T[10]", "no: use List<T> or pass an array in"],
        ["static T shared", "no: one static for all Box<X> types"],
        ["obj instanceof Box<String>", "no: use instanceof Box<?>"],
        ["Box<int>", "no: use Box<Integer>"],
        ["catch (T e) / generic exception", "no: catch needs a real class"]
      ]
    },
    code: {
      file: "ErasureLimits",
      src: `import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

class Crate<T> {
    private final List<T> items = new ArrayList<>();
    private final Supplier<T> maker;

    Crate(Supplier<T> maker) {
        this.maker = maker;
    }

    T makeOne() {
        T x = maker.get();
        items.add(x);
        return x;
    }

    int count() {
        return items.size();
    }

    T[] toArray(T[] empty) {
        return items.toArray(empty);
    }
}

public class ErasureLimits {
    public static void main(String[] args) {
        Crate<StringBuilder> notes = new Crate<>(StringBuilder::new);
        notes.makeOne().append("DSA notes");
        notes.makeOne().append("OOP notes");
        System.out.println("made " + notes.count() + " notes");

        StringBuilder[] arr = notes.toArray(new StringBuilder[0]);
        System.out.println("array: " + arr[0] + " | " + arr[1]);

        List<String> a = new ArrayList<>();
        List<Integer> b = new ArrayList<>();
        System.out.println("same runtime class? " + (a.getClass() == b.getClass()));
        System.out.println("runtime name: " + a.getClass().getName());

        Object o = a;
        System.out.println("o instanceof List<?> ? " + (o instanceof List<?>));

        @SuppressWarnings("unchecked")
        List<Object> sneaky = (List<Object>) (List<?>) b;
        sneaky.add("not a number");
        System.out.println("a String got into List<Integer> with no error");
        try {
            Integer first = b.get(0);
            System.out.println(first);
        } catch (ClassCastException e) {
            System.out.println("reading it back: ClassCastException");
        }
    }
}`,
      output: `made 2 notes
array: DSA notes | OOP notes
same runtime class? true
runtime name: java.util.ArrayList
o instanceof List<?> ? true
a String got into List<Integer> with no error
reading it back: ClassCastException`
    },
    behind: [
      ["javac", "Erasure replaces T with Object (or its first bound) everywhere and inserts checkcast where a T value is used as a real type. The <T> survives only in a Signature attribute for reflection."],
      ["JVM", "new T() would need the JVM to know which class to build, but the bytecode only says Object. Likewise new T[10] cannot record the element type, so both are compile errors."],
      ["Runtime", "sneaky.add(\"not a number\") runs fine, since the list stores Objects. The crash comes later at b.get(0), where javac's hidden checkcast Integer fails. That is heap pollution."],
      ["Bytes", "When a class implements Comparable<Ticket>, javac also generates a synthetic bridge method compareTo(Object) that casts and calls compareTo(Ticket), so erased callers still reach your method."]
    ],
    rules: [
      "No new T(), no new T[n], no static fields of type T.",
      "instanceof and casts work only with the raw or wildcard type: Box<?>.",
      "Use a Supplier<T> or Class<T> parameter when you need to create T objects.",
      "Never ignore unchecked warnings unless you can prove the cast is safe."
    ],
    mistake: {
      bad: `if (obj instanceof Box<String> b) { ... }`,
      good: `if (obj instanceof Box<?> b) { ... }`,
      why: "At runtime the JVM only sees Box, so it cannot check the String part. javac rejects the unsafe test; the wildcard version is honest about what can be checked."
    },
    tip: "Explain erasure in one breath: 'generics are a compile-time feature; javac checks types, erases them to Object or the bound, and inserts casts and bridge methods'. Then list two limits (no new T(), no instanceof List<String>) and the Supplier workaround.",
    check: {
      q: "Why does new T() not compile inside class Box<T>?",
      options: ["T might be abstract or have no constructor, and T is erased at runtime", "Because T is always a primitive", "Because generic classes cannot have constructors", "It compiles, but only in Java 21"],
      answer: 0,
      why: "After erasure the bytecode only knows Object, so the JVM cannot tell which class to instantiate, and javac cannot even promise that T has a no-argument constructor."
    }
  }
];
