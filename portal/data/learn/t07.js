// In-depth lessons for topic 7, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "defining-packages",
    title: "Packages: defining one",
    icon: "📦",
    hook: "Two students named Rahul Sharma in one college? The office tells them apart as CSE.Rahul and ECE.Rahul. Packages do the same for classes.",
    remember: "Packages are PIN codes: two MG Roads exist, but different PIN codes tell them apart.",
    explain: [
      "A package is a named group of related classes, like a folder with a name tag. You declare it with package cafe.menu; as the first line of the file, and the class now lives inside that package.",
      "The class's full name becomes cafe.menu.MenuBoard. That is the fully qualified name, and it is what the JVM actually uses. So cafe.menu.Item and cafe.billing.Item can both exist without a clash.",
      "Package names mirror folders: cafe.menu means the file sits in cafe/menu/. Real projects start with a reversed domain, like in.campuscafe.menu, so names stay unique across the whole world."
    ],
    visual: {
      type: "tree",
      root: {
        i: "📁", t: "src", s: "source root",
        c: [{
          i: "📁", t: "cafe",
          c: [
            { i: "📁", t: "menu", s: "package cafe.menu", c: [{ i: "☕", t: "MenuBoard.java" }, { i: "🥞", t: "Dish.java" }] },
            { i: "📁", t: "billing", s: "package cafe.billing", c: [{ i: "🧾", t: "Bill.java" }] }
          ]
        }]
      }
    },
    code: {
      file: "MenuBoard",
      src: `package cafe.menu;

public class MenuBoard {
    public static void main(String[] args) {
        java.util.List<String> dishes = java.util.List.of("Dosa", "Idli");
        System.out.println("Simple name : " + MenuBoard.class.getSimpleName());
        System.out.println("Full name   : " + MenuBoard.class.getName());
        System.out.println("Package     : " + MenuBoard.class.getPackageName());
        System.out.println("Stored as   : " + MenuBoard.class.getName().replace('.', '/') + ".class");
        System.out.println("Dishes      : " + dishes);
    }
}`,
      output: `Simple name : MenuBoard
Full name   : cafe.menu.MenuBoard
Package     : cafe.menu
Stored as   : cafe/menu/MenuBoard.class
Dishes      : [Dosa, Idli]`
    },
    behind: [
      ["javac", "The package becomes part of the class's binary name: this_class in the class file is cafe/menu/MenuBoard. With -d out, javac creates the folders out/cafe/menu/ for you."],
      ["javac", "java.util.List written in full needs no import. Imports are only shortcuts; the class file always stores full names like java/util/List."],
      ["ClassLoader", "To run it you type java -cp out cafe.menu.MenuBoard. The loader turns the dots into slashes and opens out/cafe/menu/MenuBoard.class."],
      ["JVM", "A class is identified by its full name plus the loader that loaded it, so two Item classes in different packages are completely separate types."]
    ],
    rules: [
      "The package statement must be the first statement in the file (only comments may come before it).",
      "One package per file; the folder path must match the package name.",
      "Package names are lowercase, usually a reversed domain: in.campuscafe.menu."
    ],
    mistake: {
      bad: `// file: src/MenuBoard.java
package cafe.menu;
// run from src:  java MenuBoard`,
      good: `// file: src/cafe/menu/MenuBoard.java
package cafe.menu;
// javac -d out src/cafe/menu/MenuBoard.java
// java -cp out cafe.menu.MenuBoard`,
      why: "The class's real name is cafe.menu.MenuBoard, so 'java MenuBoard' gives 'Could not find or load main class'. Keep folders matching the package and run with the full name."
    },
    tip: "If asked why packages exist, give three reasons: avoid name clashes, group related code, and control access (package-private). Then mention the reversed domain convention. Short and complete.",
    check: {
      q: "Class Bill is in package in.campuscafe.billing. What is its fully qualified name?",
      options: ["Bill", "billing.Bill", "in.campuscafe.billing.Bill", "in/campuscafe/billing/Bill.java"],
      answer: 2,
      why: "The fully qualified name is the package name, a dot, then the class name. The slashes version is the file path, not the name."
    }
  },
  {
    id: "classpath",
    title: "Finding packages and the CLASSPATH",
    icon: "🗺️",
    hook: "A hostel parcel addressed to 'Block C, Room 214' is found by walking to the block, then the room. The JVM finds classes by walking folders the same way.",
    remember: "CLASSPATH is the librarian's list of shelves; the package name is the rack path inside.",
    explain: [
      "The JVM turns a class name into a path: cafe.menu.Dish becomes cafe/menu/Dish.class. It then looks for that path inside each place listed on the classpath, folders or jar files, in order.",
      "You set the classpath with -cp (or the CLASSPATH environment variable). The entry must be the folder ABOVE the package folders. If you give no classpath, the current folder '.' is used.",
      "JDK classes like String and ArrayList are not on your classpath at all. Since Java 9 they live in platform modules (String is in java.base) and are loaded by the built-in bootstrap loader."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "⌨️", t: "java -cp out:lib/upi.jar", s: "cafe.menu.Dish" },
        { i: "🔁", t: "dots to slashes", s: "cafe/menu/Dish.class" },
        { i: "📁", t: "try out/", s: "out/cafe/menu/Dish.class" },
        { i: "🫙", t: "then lib/upi.jar", s: "same path inside the jar" },
        { i: "❌", t: "nowhere?", s: "ClassNotFoundException" }
      ]
    },
    code: {
      file: "ClassFinder",
      src: `public class ClassFinder {
    public static void main(String[] args) {
        String[] names = {"java.util.ArrayList", "ClassFinder", "cafe.menu.Missing"};
        for (String n : names) {
            try {
                Class<?> c = Class.forName(n);
                ClassLoader l = c.getClassLoader();
                System.out.println(n + " found by " + (l == null ? "bootstrap" : l.getName()) + " loader");
            } catch (ClassNotFoundException e) {
                System.out.println(n + " not found on the classpath");
            }
        }
        System.out.println("Path for cafe.menu.Dish: " + "cafe.menu.Dish".replace('.', '/') + ".class");
        System.out.println("String lives in module " + String.class.getModule().getName());
    }
}`,
      output: `java.util.ArrayList found by bootstrap loader
ClassFinder found by app loader
cafe.menu.Missing not found on the classpath
Path for cafe.menu.Dish: cafe/menu/Dish.class
String lives in module java.base`
    },
    behind: [
      ["ClassLoader", "Loaders delegate upwards: the app loader first asks the platform loader, which asks the bootstrap loader. Only if the parents fail does the app loader search your classpath. So nobody can replace java.lang.String with their own."],
      ["Runtime", "-cp on the command line overrides the CLASSPATH variable. Entries are separated by ':' on Linux and macOS, ';' on Windows."],
      ["JVM", "Classes are loaded lazily, on first real use. A missing class you never touch causes no error; a missing class you do touch gives ClassNotFoundException (forName) or NoClassDefFoundError (normal code)."],
      ["ClassLoader", "JDK classes come from the runtime image's modules, not from jar files on your path. Your own code can also be packaged as a module and run with --module-path instead of -cp."]
    ],
    rules: [
      "Package a.b.C must be found at a/b/C.class under some classpath entry.",
      "The classpath entry is the root folder or jar, never the package folder itself.",
      "Use -cp per command rather than a global CLASSPATH variable."
    ],
    mistake: {
      bad: `cd out/cafe/menu
java Dish`,
      good: `java -cp out cafe.menu.Dish`,
      why: "Inside the package folder the JVM looks for Dish.class as a class with no package, but the file says it is cafe.menu.Dish. Point the classpath at the root and use the full name."
    },
    tip: "Know the difference: ClassNotFoundException is thrown when you load by name (Class.forName) and it is missing; NoClassDefFoundError is when code compiled fine but the class vanished from the classpath at runtime. Interviewers love that distinction.",
    check: {
      q: "With java -cp out, where does the JVM look for class in.cafe.pay.Upi?",
      options: ["out/Upi.class", "out/in/cafe/pay/Upi.class", "in/cafe/pay/out/Upi.class", "out/in.cafe.pay.Upi.class"],
      answer: 1,
      why: "Dots in the package become folders under the classpath root: out + in/cafe/pay/ + Upi.class."
    }
  },
  {
    id: "package-access",
    title: "Packages and member access",
    icon: "🚦",
    hook: "In the café, the cash drawer is for the owner only, the staff room for staff, the recipe book for trained chefs anywhere, and the menu board for everyone.",
    remember: "private is home, default is your colony, protected adds relatives elsewhere, public is the whole city.",
    explain: [
      "Java has four access levels. private: only the same class. No keyword (default or package-private): the same package. protected: the same package plus subclasses in other packages. public: everyone.",
      "Each step opens one more door. That is why packages matter for access: putting two classes in the same package lets them share default members without making them public to the world.",
      "Start as closed as possible and open up only when needed. A public field is a promise you can never take back, because someone somewhere may depend on it."
    ],
    visual: {
      type: "chips",
      cols: 5,
      items: [
        ["Modifier", "who sees it?"], ["Same class", ""], ["Same package", ""], ["Subclass, other pkg", ""], ["Other package", ""],
        ["private", "cash drawer"], ["✅", "yes"], ["❌", "no"], ["❌", "no"], ["❌", "no"],
        ["default", "staff room"], ["✅", "yes"], ["✅", "yes"], ["❌", "no"], ["❌", "no"],
        ["protected", "recipe book"], ["✅", "yes"], ["✅", "yes"], ["✅", "yes"], ["❌", "no"],
        ["public", "menu board"], ["✅", "yes"], ["✅", "yes"], ["✅", "yes"], ["✅", "yes"]
      ]
    },
    code: {
      file: "AccessTable",
      src: `import java.lang.reflect.Field;
import java.lang.reflect.Modifier;

class Canteen {
    private int cashInDrawer = 4200;
    int staffCount = 6;
    protected String recipe = "secret masala";
    public String name = "Campus Cafe";
}

public class AccessTable {
    static String yes(boolean b) {
        return b ? "yes" : "no";
    }

    public static void main(String[] args) {
        String row = "%-14s %-5s %-4s %-4s %s%n";
        System.out.printf(row, "field", "class", "pkg", "sub", "world");
        for (Field f : Canteen.class.getDeclaredFields()) {
            int m = f.getModifiers();
            boolean pub = Modifier.isPublic(m);
            boolean pro = Modifier.isProtected(m);
            boolean pri = Modifier.isPrivate(m);
            System.out.printf(row, f.getName(), "yes", yes(!pri), yes(pub || pro), yes(pub));
        }
        Canteen c = new Canteen();
        System.out.println("Same package reads: " + c.staffCount + ", " + c.recipe + ", " + c.name);
    }
}`,
      output: `field          class pkg  sub  world
cashInDrawer   yes   no   no   no
staffCount     yes   yes  no   no
recipe         yes   yes  yes  no
name           yes   yes  yes  yes
Same package reads: 6, secret masala, Campus Cafe`
    },
    behind: [
      ["javac", "Each field carries flags in the class file: ACC_PRIVATE, ACC_PROTECTED, ACC_PUBLIC, or none for default. javac checks every access against them and reports e.g. 'cashInDrawer has private access in Canteen'."],
      ["JVM", "The rules are checked again when a field or method reference is resolved. If a class file was changed after you compiled against it, you get IllegalAccessError at runtime."],
      ["Runtime", "'Same package' really means same runtime package: same package name AND same class loader. Two cafe.menu classes from different loaders cannot share default members."],
      ["javac", "protected has a twist: a subclass in another package can use the member only through its own type (this or a subclass reference), not through any plain Canteen reference."]
    ],
    rules: [
      "private < default < protected < public, each adds one more group.",
      "Top-level classes can only be public or default.",
      "Prefer private fields; widen access only when a real caller needs it."
    ],
    mistake: {
      bad: `package cafe.staff;
class Chef extends cafe.Canteen {
    void peek(cafe.Canteen other) {
        System.out.println(other.recipe);
    }
}`,
      good: `package cafe.staff;
class Chef extends cafe.Canteen {
    void peek() {
        System.out.println(this.recipe);
    }
}`,
      why: "Outside its package, protected access works only on the subclass's own objects. Reading recipe through some other Canteen reference is refused."
    },
    tip: "Draw the 4x4 table from memory in the interview. Then mention two edge cases: protected also includes the whole package, and protected access from another package must go through the subclass type.",
    check: {
      q: "A field with no access modifier is visible to?",
      options: ["Only its own class", "Every class in the same package", "Every subclass anywhere", "Everyone"],
      answer: 1,
      why: "No keyword means package-private: the class itself and all classes in the same package, but not subclasses in other packages."
    }
  },
  {
    id: "importing",
    title: "Importing packages",
    icon: "📥",
    hook: "Calling your friend 'Aarav' instead of 'Aarav Mehta from Hostel B, Room 12' works once everyone knows which Aarav you mean. import sets up that nickname.",
    remember: "import is saving a contact: afterwards just 'Riya' works instead of the full number.",
    explain: [
      "Without import you must write full names like java.util.ArrayList every time. import java.util.ArrayList; tells the compiler 'when I say ArrayList I mean that one'.",
      "import java.util.*; brings in every class of that package on demand, but not sub-packages. java.lang (String, Math, Integer, System) is imported automatically into every file.",
      "import static lets you use static members without the class name, like max(a, b) instead of Math.max(a, b). Use it lightly, or readers will not know where max comes from."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["import java.util.ArrayList;", "single type: exactly one class"],
        ["import java.util.*;", "on demand: any class in java.util, not sub-packages"],
        ["import static java.lang.Math.max;", "write max(...) without Math."],
        ["java.lang.*", "always imported for free"],
        ["java.time.LocalDate.of(...)", "no import, fully qualified name"],
        ["Name clash", "List in java.util and java.awt: import one explicitly"]
      ]
    },
    code: {
      file: "ImportDemo",
      src: `import java.util.ArrayList;
import java.util.*;
import static java.lang.Math.max;
import static java.lang.Math.round;

public class ImportDemo {
    public static void main(String[] args) {
        ArrayList<String> orders = new ArrayList<>();
        orders.add("Dosa");
        orders.add("Chai");
        Map<String, Integer> prices = new TreeMap<>();
        prices.put("Dosa", 60);
        prices.put("Chai", 20);
        System.out.println("Orders: " + orders + ", prices: " + prices);
        System.out.println("Costlier: Rs." + max(prices.get("Dosa"), prices.get("Chai")));
        System.out.println("GST on 236.25, rounded: Rs." + round(236.25 * 0.05));
        String s = "java.lang is imported for free";
        System.out.println(s.length() + " chars, Integer max " + Integer.MAX_VALUE);
        java.time.LocalDate exam = java.time.LocalDate.of(2026, 3, 16);
        System.out.println("Exam day: " + exam.getDayOfWeek());
    }
}`,
      output: `Orders: [Dosa, Chai], prices: {Chai=20, Dosa=60}
Costlier: Rs.60
GST on 236.25, rounded: Rs.12
30 chars, Integer max 2147483647
Exam day: MONDAY`
    },
    behind: [
      ["javac", "Imports exist only at compile time. The class file stores full names such as java/util/TreeMap in its constant pool; there is no import instruction."],
      ["ClassLoader", "import java.util.* does not load anything. Classes are loaded lazily when first used, so a wildcard does not make the program bigger or slower."],
      ["javac", "Name lookup order: classes in the same file, then single-type imports, then the current package, then on-demand imports. A single-type import beats a wildcard, which is how you settle clashes."],
      ["javac", "max(...) after import static compiles to the same invokestatic java/lang/Math.max as writing Math.max(...)."]
    ],
    rules: [
      "Imports go after the package statement and before the class.",
      "* imports one package's classes, never its sub-packages.",
      "When two packages share a class name, import one explicitly or use full names."
    ],
    mistake: {
      bad: `import java.util.*;
import java.awt.*;

List items = new ArrayList();`,
      good: `import java.util.*;
import java.awt.*;
import java.util.List;

List<String> items = new ArrayList<>();`,
      why: "Both packages have a List, so javac says 'reference to List is ambiguous'. A single-type import wins over wildcards and settles it."
    },
    tip: "Asked 'does import java.util.* hurt performance?', answer no: imports are compile-time only and classes load lazily. Then say many teams still prefer explicit imports for readability. That is the balanced, pro answer.",
    check: {
      q: "Does import java.util.*; also import java.util.function.Function?",
      options: ["Yes, * includes sub-packages", "Only at runtime", "No, a sub-package needs its own import", "Only with import static"],
      answer: 2,
      why: "Packages are not nested in Java's eyes. java.util.function is a separate package and needs import java.util.function.*; or a single-type import."
    }
  },
  {
    id: "defining-interfaces",
    title: "Interfaces: defining one",
    icon: "📜",
    hook: "Every payment counter promises the same two things: 'I can take a payment' and 'I can tell you my mode'. How it does that is its own business.",
    remember: "An interface is a job description: it lists what must be done, never how.",
    explain: [
      "An interface is a contract: a list of method signatures with no bodies. interface Payable { boolean pay(String who, double amount); String mode(); } says what any payable thing must be able to do.",
      "Methods in an interface are automatically public and abstract, so you do not write those words. Interfaces have no constructors and no instance fields, so they carry no state.",
      "Why not an abstract class? A class can extend only one class, but it can sign many contracts. Interfaces describe abilities that cut across unrelated families: cash, cards and metro cards can all be Payable."
    ],
    visual: {
      type: "fan",
      from: { i: "📜", t: "interface Payable", s: "pay(), mode()" },
      to: [
        { i: "💵", t: "PocketMoney", s: "cash in your pocket" },
        { i: "📱", t: "UpiApp", s: "phone payment" },
        { i: "🚇", t: "MetroCard", s: "stored balance" }
      ]
    },
    code: {
      file: "ContractCheck",
      src: `import java.lang.reflect.Method;
import java.lang.reflect.Modifier;

interface Payable {
    boolean pay(String who, double amount);
    String mode();
}

class PocketMoney implements Payable {
    double left = 300;

    public boolean pay(String who, double amount) {
        if (amount > left) return false;
        left -= amount;
        return true;
    }

    public String mode() {
        return "Cash";
    }
}

public class ContractCheck {
    public static void main(String[] args) throws Exception {
        System.out.println("Payable is an interface? " + Payable.class.isInterface());
        Method pay = Payable.class.getMethod("pay", String.class, double.class);
        System.out.println("pay is declared as: " + Modifier.toString(pay.getModifiers()));
        Payable p = new PocketMoney();
        System.out.println(p.mode() + " pays canteen 120? " + p.pay("Canteen", 120));
        System.out.println(p.mode() + " pays hostel 250? " + p.pay("Hostel", 250));
    }
}`,
      output: `Payable is an interface? true
pay is declared as: public abstract
Cash pays canteen 120? true
Cash pays hostel 250? false`
    },
    behind: [
      ["javac", "Payable compiles to its own Payable.class with the flags ACC_INTERFACE and ACC_ABSTRACT. Its super_class entry is java/lang/Object."],
      ["javac", "Each method you wrote as 'boolean pay(...)' is stored with ACC_PUBLIC and ACC_ABSTRACT, and no Code attribute. Reflection reads those flags as 'public abstract'."],
      ["JVM", "An interface has no <init> method, so 'new Payable()' is impossible. Only classes that implement it can be instantiated."],
      ["Memory", "Interfaces have no instance fields, so implementing ten interfaces adds zero bytes to each object. The cost is a little metadata per class, not per object."]
    ],
    rules: [
      "Interface methods without a body are implicitly public abstract.",
      "An interface cannot be instantiated and has no constructors.",
      "Name interfaces after abilities or roles: Payable, Comparable, Runnable."
    ],
    mistake: {
      bad: `interface Payable {
    boolean pay(String who, double amount) {
        return true;
    }
}`,
      good: `interface Payable {
    boolean pay(String who, double amount);
}`,
      why: "A normal interface method is abstract, so a body gives 'interface abstract methods cannot have body'. If you really want a body, that is a default method (coming up soon)."
    },
    tip: "For 'abstract class vs interface', say: abstract class shares state and code with a closely related family, single inheritance; interface defines a capability any class can add, multiple allowed, no instance state. Mention default methods blurred the line in Java 8.",
    check: {
      q: "Which modifiers does javac give to String mode(); declared inside an interface?",
      options: ["private", "protected abstract", "static", "public abstract"],
      answer: 3,
      why: "Body-less interface methods are always public and abstract, whether or not you write those words."
    }
  },
  {
    id: "implementing-interfaces",
    title: "Implementing interfaces",
    icon: "🪪",
    hook: "Your college ID card is also a payment card and also earns canteen points. One card, one parent design, several promises.",
    remember: "implements is signing a contract: skip any promised method and the compiler rejects your class.",
    explain: [
      "A class signs a contract with implements and then provides a body for every method. It can extend one class and implement many interfaces at the same time: class CampusCard extends IdCard implements Payable, Rewardable.",
      "The implementing methods must be public. The interface already promised the whole world that pay() is callable, so the class cannot hide it.",
      "Why many interfaces? Each one is a small, focused ability. Code that only needs payment can ask for a Payable and never see the rewards part."
    ],
    visual: {
      type: "fan",
      from: { i: "🪪", t: "CampusCard", s: "one class" },
      to: [
        { i: "🆔", t: "IdCard", s: "extends (one class)" },
        { i: "💳", t: "Payable", s: "implements" },
        { i: "🎁", t: "Rewardable", s: "implements" }
      ]
    },
    code: {
      file: "CardCounter",
      src: `import java.util.Arrays;

interface Payable {
    boolean pay(int amount);
}

interface Rewardable {
    int rewardFor(int amount);
}

class IdCard {
    String owner;

    IdCard(String owner) {
        this.owner = owner;
    }
}

class CampusCard extends IdCard implements Payable, Rewardable {
    int balance;
    int points;

    CampusCard(String owner, int balance) {
        super(owner);
        this.balance = balance;
    }

    @Override
    public boolean pay(int amount) {
        if (amount > balance) return false;
        balance -= amount;
        points += rewardFor(amount);
        return true;
    }

    @Override
    public int rewardFor(int amount) {
        return amount / 10;
    }
}

public class CardCounter {
    public static void main(String[] args) {
        CampusCard card = new CampusCard("Meera", 500);
        System.out.println("Paid 230? " + card.pay(230));
        System.out.println("Paid 400? " + card.pay(400));
        System.out.println(card.owner + ": balance " + card.balance + ", points " + card.points);
        System.out.println("Payable? " + (card instanceof Payable) + ", Rewardable? " + (card instanceof Rewardable));
        System.out.println("Implements: " + Arrays.stream(CampusCard.class.getInterfaces()).map(Class::getSimpleName).toList());
    }
}`,
      output: `Paid 230? true
Paid 400? false
Meera: balance 270, points 23
Payable? true, Rewardable? true
Implements: [Payable, Rewardable]`
    },
    behind: [
      ["javac", "CampusCard.class lists IdCard as super_class and Payable, Rewardable in its interfaces table. javac checks every abstract method from both has a public implementation."],
      ["javac", "Writing 'boolean pay(int amount)' without public is an error: 'attempting to assign weaker access privileges; was public'."],
      ["JVM", "Besides its vtable, CampusCard gets an itable: for each interface, a small table mapping its methods to CampusCard's code."],
      ["Runtime", "instanceof Payable checks the class's set of implemented interfaces (including inherited ones). HotSpot caches the answer, so repeated checks are fast."]
    ],
    rules: [
      "extends comes before implements; one class, many interfaces.",
      "Methods that implement an interface must be public.",
      "A class that does not implement all methods must be declared abstract."
    ],
    mistake: {
      bad: `class CampusCard implements Payable {
    boolean pay(int amount) { return true; }
}`,
      good: `class CampusCard implements Payable {
    @Override
    public boolean pay(int amount) { return true; }
}`,
      why: "Interface methods are public, and an implementation may not reduce visibility. Add public (and @Override for safety)."
    },
    tip: "If asked 'does Java support multiple inheritance?', say: not of classes (no state conflicts), but yes of types through interfaces, and since Java 8 also of behaviour through default methods. Precise wording wins here.",
    check: {
      q: "Which class header is legal Java?",
      options: ["class A extends B, C", "class A implements B extends C", "class A extends B implements C, D", "class A implements B, extends C"],
      answer: 2,
      why: "One extends (a single class) first, then implements with a comma-separated list of interfaces."
    }
  },
  {
    id: "interface-references",
    title: "Accessing implementations through interface references",
    icon: "📣",
    hook: "'Token 101 is ready!' can go by SMS, email or app push. The counter just says 'notify', it does not care which channel does the work.",
    remember: "An interface reference is a Type-C port: any device built to that standard plugs in.",
    explain: [
      "You can declare a variable or parameter with an interface type: Notifier n. It can point to any object whose class implements Notifier. That is the same idea as a superclass reference, but across unrelated classes.",
      "Through n you can call only what Notifier declares. Which body runs is decided at runtime by the real object, so announce(n, token) works with every channel, including ones written next year.",
      "This is called programming to an interface. Your code depends on the promise, not on one specific class, so swapping SMS for push is a one-line change."
    ],
    visual: {
      type: "seq",
      actors: ["announce()", "Notifier n", "SmsNotifier"],
      msgs: [
        ["announce()", "Notifier n", "n.send(\"Aarav\", msg)"],
        ["Notifier n", "SmsNotifier", "invokeinterface: find send in object's class"],
        ["SmsNotifier", "SmsNotifier", "format SMS"],
        ["SmsNotifier", "announce()", "\"SMS to Aarav: ...\""]
      ]
    },
    code: {
      file: "OrderReady",
      src: `interface Notifier {
    String send(String to, String msg);
}

class SmsNotifier implements Notifier {
    public String send(String to, String msg) {
        return "SMS to " + to + ": " + msg;
    }
}

class EmailNotifier implements Notifier {
    public String send(String to, String msg) {
        return "EMAIL to " + to + ": " + msg + " [" + subject() + "]";
    }

    String subject() {
        return "Campus Cafe order";
    }
}

class PushNotifier implements Notifier {
    public String send(String to, String msg) {
        return "PUSH to " + to + ": " + msg;
    }
}

public class OrderReady {
    static void announce(Notifier n, int token) {
        System.out.println(n.send("Aarav", "Token " + token + " is ready"));
    }

    public static void main(String[] args) {
        Notifier[] channels = { new SmsNotifier(), new EmailNotifier(), new PushNotifier() };
        int token = 101;
        for (Notifier n : channels) {
            announce(n, token++);
        }
        Notifier n = channels[1];
        // n.subject(); would not compile: Notifier has no subject()
        System.out.println("channels[1] is really " + n.getClass().getSimpleName());
    }
}`,
      output: `SMS to Aarav: Token 101 is ready
EMAIL to Aarav: Token 102 is ready [Campus Cafe order]
PUSH to Aarav: Token 103 is ready
channels[1] is really EmailNotifier`
    },
    behind: [
      ["javac", "n.send(...) compiles to invokeinterface Notifier.send. javac checks only that Notifier declares send with matching parameters."],
      ["JVM", "A class can implement interfaces in any order, so send is not at a fixed vtable slot. The JVM searches the object's class itable for Notifier, then takes the send entry."],
      ["Runtime", "HotSpot remembers the last class seen at each call site (an inline cache). Here the site sees three classes, so it falls back to the itable search, still only a few memory reads."],
      ["Memory", "channels is a Notifier[] of three references. Each object's header names its own class, and that is what the dispatch reads."]
    ],
    rules: [
      "Declare variables and parameters with the interface type when you only need its methods.",
      "Through an interface reference you can call only interface methods (plus Object's).",
      "The object's class decides which implementation runs."
    ],
    mistake: {
      bad: `static void announce(SmsNotifier n, int token) {
    System.out.println(n.send("Aarav", "Token " + token));
}`,
      good: `static void announce(Notifier n, int token) {
    System.out.println(n.send("Aarav", "Token " + token));
}`,
      why: "The first version accepts only SMS. Switching to email means changing the method and all its callers. The interface type accepts every channel."
    },
    tip: "Quote it: 'program to an interface, not an implementation'. Back it with a real JDK case: List<String> names = new ArrayList<>(); lets you switch to LinkedList by changing one word.",
    check: {
      q: "Notifier n = new EmailNotifier(); n.subject(); What happens? (subject() exists only in EmailNotifier)",
      options: ["It runs EmailNotifier.subject()", "Compile error: Notifier has no subject()", "ClassCastException at runtime", "It returns null"],
      answer: 1,
      why: "The compiler only knows n is a Notifier. To call subject() you need an EmailNotifier variable, for example via instanceof pattern matching."
    }
  },
  {
    id: "partial-implementation",
    title: "Partial implementations",
    icon: "🛵",
    hook: "Every campus delivery starts at the café counter and charges by distance. Only the drop point differs: hostel block or library desk.",
    remember: "Implement only some methods? Mark the class abstract, like a half-built flat the next owner finishes.",
    explain: [
      "A class that implements an interface but leaves some methods unwritten must be declared abstract. It does the common part of the contract and leaves the rest to its children.",
      "CampusDelivery writes pickup() and fee() once. HostelDelivery and LibraryDelivery only add drop(), and LibraryDelivery may also override fee() to make library runs free.",
      "This interface plus abstract base plus small concrete classes pattern is everywhere in the JDK: List is the interface, AbstractList does most of the work, ArrayList finishes it."
    ],
    visual: {
      type: "tree",
      root: {
        i: "📜", t: "interface Delivery", s: "pickup(), drop(), fee(km)",
        c: [{
          i: "🧩", t: "abstract CampusDelivery", s: "writes pickup() and fee()",
          c: [
            { i: "🛏️", t: "HostelDelivery", s: "writes drop()" },
            { i: "📚", t: "LibraryDelivery", s: "writes drop(), free fee()" }
          ]
        }]
      }
    },
    code: {
      file: "DeliveryRun",
      src: `import java.lang.reflect.Modifier;

interface Delivery {
    String pickup();
    String drop();
    int fee(int km);
}

abstract class CampusDelivery implements Delivery {
    public String pickup() {
        return "Campus Cafe counter";
    }

    public int fee(int km) {
        return 10 + 5 * km;
    }
}

class HostelDelivery extends CampusDelivery {
    int block;

    HostelDelivery(int block) {
        this.block = block;
    }

    public String drop() {
        return "Hostel block " + block;
    }
}

class LibraryDelivery extends CampusDelivery {
    public String drop() {
        return "Library desk";
    }

    @Override
    public int fee(int km) {
        return 0;
    }
}

public class DeliveryRun {
    public static void main(String[] args) {
        Delivery[] runs = { new HostelDelivery(4), new LibraryDelivery() };
        for (Delivery d : runs) {
            System.out.println(d.pickup() + " -> " + d.drop() + " : Rs." + d.fee(2));
        }
        System.out.println("CampusDelivery is abstract? " + Modifier.isAbstract(CampusDelivery.class.getModifiers()));
    }
}`,
      output: `Campus Cafe counter -> Hostel block 4 : Rs.20
Campus Cafe counter -> Library desk : Rs.0
CampusDelivery is abstract? true`
    },
    behind: [
      ["javac", "CampusDelivery does not declare drop() at all. Because the class is abstract, javac lets the inherited abstract drop() from Delivery stay unimplemented."],
      ["javac", "HostelDelivery is concrete, so javac collects every abstract method still open in its whole family and finds only drop() left. Miss it and you get a compile error naming drop()."],
      ["JVM", "HostelDelivery's itable for Delivery points pickup and fee at CampusDelivery's code and drop at its own. LibraryDelivery's points fee at its override."],
      ["Memory", "A HostelDelivery object holds just its block field. The abstract class and the interface add no per-object data here."]
    ],
    rules: [
      "Implement only part of an interface? Then the class must be abstract.",
      "The first concrete subclass must fill in every remaining method.",
      "Use an abstract base to share common code among many implementers."
    ],
    mistake: {
      bad: `class CampusDelivery implements Delivery {
    public String pickup() { return "Counter"; }
    public int fee(int km) { return 10 + 5 * km; }
}`,
      good: `abstract class CampusDelivery implements Delivery {
    public String pickup() { return "Counter"; }
    public int fee(int km) { return 10 + 5 * km; }
}`,
      why: "drop() is still missing, so javac says 'CampusDelivery is not abstract and does not override abstract method drop()'. Mark the class abstract to say 'children will finish this'."
    },
    tip: "Name the JDK skeletal implementations: AbstractList, AbstractMap, AbstractSet. Explaining that they let you build a custom list by writing just get() and size() shows real depth.",
    check: {
      q: "Which JDK class is a partial implementation of the List interface?",
      options: ["Collections", "AbstractList", "Iterable", "Arrays"],
      answer: 1,
      why: "AbstractList implements most List methods on top of get() and size(), and ArrayList extends it to finish the job."
    }
  },
  {
    id: "nested-interfaces",
    title: "Nested interfaces",
    icon: "🍳",
    hook: "'Station' alone is vague: railway station? Inside the kitchen, though, Kitchen.Station clearly means a cooking station.",
    remember: "A nested interface is a club inside a college: outsiders call it College.Club.",
    explain: [
      "An interface can be declared inside a class or another interface. Outside code then refers to it with the outer name as a prefix: Kitchen.Station.",
      "This groups a helper contract with the class it belongs to and keeps the top-level namespace clean. The best-known example is Map.Entry, a key-value pair that only makes sense with a Map.",
      "A nested interface is always static: it does not belong to any Kitchen object. Inside a class it may also be private or default access, which a top-level interface cannot be."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["Kitchen.Station", "nested interface, use the outer name"],
        ["always static", "no Kitchen object needed"],
        ["Kitchen$Station.class", "compiled to its own class file"],
        ["Map.Entry", "JDK example: one key-value pair"],
        ["any access level", "public, protected, default or private inside a class"],
        ["implements Kitchen.Station", "any class can implement it if visible"]
      ]
    },
    code: {
      file: "KitchenStations",
      src: `import java.lang.reflect.Modifier;
import java.util.Map;
import java.util.TreeMap;

class Kitchen {
    public interface Station {
        String cook(String dish);
    }
}

class Tawa implements Kitchen.Station {
    public String cook(String dish) {
        return dish + " on the tawa";
    }
}

class Fryer implements Kitchen.Station {
    public String cook(String dish) {
        return dish + " in the fryer";
    }
}

public class KitchenStations {
    public static void main(String[] args) {
        Kitchen.Station[] stations = { new Tawa(), new Fryer() };
        System.out.println(stations[0].cook("Dosa"));
        System.out.println(stations[1].cook("Samosa"));
        System.out.println("Binary name: " + Kitchen.Station.class.getName());
        System.out.println("Static member? " + Modifier.isStatic(Kitchen.Station.class.getModifiers()));

        Map<String, Integer> stock = new TreeMap<>(Map.of("Dosa", 5, "Samosa", 8));
        for (Map.Entry<String, Integer> e : stock.entrySet()) {
            System.out.println(e.getKey() + " stock " + e.getValue());
        }
    }
}`,
      output: `Dosa on the tawa
Samosa in the fryer
Binary name: Kitchen$Station
Static member? true
Dosa stock 5
Samosa stock 8`
    },
    behind: [
      ["javac", "The nested interface compiles to a separate file, Kitchen$Station.class. An InnerClasses attribute in both class files records 'Station is a public static member of Kitchen'."],
      ["javac", "javac marks it static automatically, because an interface can never hold a reference to an outer object."],
      ["JVM", "To the JVM, Kitchen$Station is an ordinary interface with a $ in its name. Nesting is mostly a compile-time naming and access feature."],
      ["ClassLoader", "Loading Kitchen does not load Kitchen$Station, and vice versa. Each is loaded on first use, like any other type."]
    ],
    rules: [
      "Refer to a nested interface as Outer.Inner from outside.",
      "Nested interfaces are implicitly static.",
      "Nest an interface when it only makes sense together with its outer type."
    ],
    mistake: {
      bad: `class Tawa implements Station {
    public String cook(String dish) { return dish; }
}`,
      good: `class Tawa implements Kitchen.Station {
    public String cook(String dish) { return dish; }
}`,
      why: "Outside Kitchen, the simple name Station is unknown, so javac says 'cannot find symbol'. Use Kitchen.Station (or import it when Kitchen is in a named package)."
    },
    tip: "If asked for a real nested interface, say Map.Entry and explain entrySet() returns Map.Entry objects so you can loop over keys and values together. A concrete JDK example beats a made-up one.",
    check: {
      q: "What is the class file name of the nested interface Kitchen.Station?",
      options: ["Station.class", "Kitchen.Station.class", "Kitchen/Station.class", "Kitchen$Station.class"],
      answer: 3,
      why: "Nested types are compiled to Outer$Inner.class. The $ is how the JVM-level name encodes nesting."
    }
  },
  {
    id: "interface-constants",
    title: "Variables in interfaces",
    icon: "📏",
    hook: "The café's rules board says: discount from Rs.200, GST 5 percent. Nobody edits the board per customer; there is one board for everyone.",
    remember: "Interface fields are carved in stone: automatically public, static and final, one value forever.",
    explain: [
      "Any variable declared in an interface is automatically public, static and final. It is a constant shared by everyone, not a field inside each object.",
      "That makes sense: interfaces describe behaviour, they have no per-object state. A constant like GST_RATE belongs to the contract itself.",
      "Use them sparingly. Today a final class with static constants or an enum is usually cleaner, and implementing an interface only to grab its constants is considered a bad habit."
    ],
    visual: {
      type: "memory",
      stack: [{ name: "b", type: "Biller", ref: "#1" }],
      heap: [
        { id: "#1", type: "Biller object", fields: [["header", "class -> Biller"], ["(own fields)", "none"]] },
        { id: "class data", type: "CafeRules constants", fields: [["DISCOUNT_LIMIT", "200"], ["GST_RATE", "0.05"], ["OPEN_HOURS", "8 AM to 10 PM"]] }
      ]
    },
    code: {
      file: "RuleBook",
      src: `import java.lang.reflect.Field;
import java.lang.reflect.Modifier;

interface CafeRules {
    int DISCOUNT_LIMIT = 200;
    double GST_RATE = 0.05;
    String OPEN_HOURS = "8 AM to 10 PM";
}

class Biller {
    double total(double subtotal) {
        double discount = subtotal >= CafeRules.DISCOUNT_LIMIT ? subtotal * 0.10 : 0;
        return (subtotal - discount) * (1 + CafeRules.GST_RATE);
    }
}

public class RuleBook {
    public static void main(String[] args) throws Exception {
        Biller b = new Biller();
        System.out.println("Open: " + CafeRules.OPEN_HOURS);
        System.out.printf("Bill for 250: Rs.%.2f%n", b.total(250));
        System.out.printf("Bill for 150: Rs.%.2f%n", b.total(150));
        Field f = CafeRules.class.getField("GST_RATE");
        System.out.println("GST_RATE is " + Modifier.toString(f.getModifiers()));
        // CafeRules.GST_RATE = 0.18; would not compile: it is final
    }
}`,
      output: `Open: 8 AM to 10 PM
Bill for 250: Rs.236.25
Bill for 150: Rs.157.50
GST_RATE is public static final`
    },
    behind: [
      ["javac", "Each variable is stored with ACC_PUBLIC, ACC_STATIC and ACC_FINAL, plus a ConstantValue attribute holding 200, 0.05 or the string."],
      ["javac", "Because they are compile-time constants, javac copies the values straight into Biller's bytecode with no getstatic. It even pre-computes 1 + GST_RATE into the constant 1.05. Change GST_RATE and recompile only CafeRules, and Biller keeps using the old value."],
      ["ClassLoader", "Since the values are inlined, running Biller may never even load CafeRules. Constants that need computing, like List.of(...), are read with getstatic and do trigger loading."],
      ["Memory", "Each constant exists once in class data, never inside objects. A Biller object carries only its header here."]
    ],
    rules: [
      "Interface variables are always public static final and must be initialised.",
      "Name them in UPPER_SNAKE_CASE.",
      "Prefer a final class or enum for groups of constants."
    ],
    mistake: {
      bad: `class Biller implements CafeRules {
    double gst(double x) { return x * GST_RATE; }
}`,
      good: `class Biller {
    double gst(double x) { return x * CafeRules.GST_RATE; }
}`,
      why: "Implementing an interface just to use its constants (the constant interface anti-pattern) makes every Biller 'a CafeRules' in its public type for no real reason. Refer to the constant by its interface name or use import static."
    },
    tip: "Mention constant inlining: if a library changes a public static final primitive or String, clients must be recompiled to see it. Few candidates know this and it explains real production bugs.",
    check: {
      q: "Biller uses CafeRules.GST_RATE. You change it to 0.12 and recompile ONLY CafeRules. What does the old Biller.class use?",
      options: ["0.12", "0.05, because the value was inlined into Biller", "It throws an error", "0.0"],
      answer: 1,
      why: "Compile-time constants are copied into the using class at compile time. Biller still holds 0.05 until it is recompiled too."
    }
  },
  {
    id: "extending-interfaces",
    title: "Interfaces can be extended",
    icon: "🍛",
    hook: "Every menu item can be ordered. Some can also be customised. A parcel thali can be ordered, customised and packed.",
    remember: "An interface extending another is a licence upgrade: the bigger licence includes every basic rule.",
    explain: [
      "One interface can extend another with extends. interface Customizable extends Orderable means anything Customizable must also do everything Orderable promises.",
      "Unlike classes, an interface can extend several interfaces at once: interface ParcelMeal extends Customizable, Parcel. There is no conflict risk from state because interfaces have none.",
      "A class implementing ParcelMeal must provide every method from the whole family. In return its objects can be used as an Orderable, a Customizable, a Parcel or a ParcelMeal."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🧾", t: "Orderable", s: "name(), price()",
        c: [{
          i: "🎛️", t: "Customizable", s: "+ customize(extra)",
          c: [{
            i: "🥡", t: "ParcelMeal", s: "also extends Parcel: + packingFee()",
            c: [{ i: "🍛", t: "class Thali", s: "implements all 4 methods" }]
          }]
        }]
      }
    },
    code: {
      file: "ThaliOrder",
      src: `import java.util.Arrays;

interface Orderable {
    String name();
    int price();
}

interface Customizable extends Orderable {
    String customize(String extra);
}

interface Parcel {
    int packingFee();
}

interface ParcelMeal extends Customizable, Parcel {
}

class Thali implements ParcelMeal {
    public String name() { return "Veg Thali"; }
    public int price() { return 120; }
    public String customize(String extra) { return name() + " + " + extra; }
    public int packingFee() { return 10; }
}

public class ThaliOrder {
    public static void main(String[] args) {
        ParcelMeal t = new Thali();
        System.out.println(t.customize("extra roti"));
        System.out.println("Price with packing: Rs." + (t.price() + t.packingFee()));
        Orderable o = t;
        System.out.println("As Orderable: " + o.name());
        System.out.println("Thali is a Parcel? " + (o instanceof Parcel));
        System.out.println("ParcelMeal extends " + Arrays.stream(ParcelMeal.class.getInterfaces()).map(Class::getSimpleName).toList());
    }
}`,
      output: `Veg Thali + extra roti
Price with packing: Rs.130
As Orderable: Veg Thali
Thali is a Parcel? true
ParcelMeal extends [Customizable, Parcel]`
    },
    behind: [
      ["javac", "For an interface, the parents listed after extends go into the class file's interfaces table; super_class stays java/lang/Object."],
      ["javac", "When compiling Thali, javac gathers abstract methods across the whole tree (name, price, customize, packingFee) and requires all four to be public and present."],
      ["JVM", "o instanceof Parcel walks Thali's full set of super-interfaces, including those reached through ParcelMeal, and finds Parcel."],
      ["Runtime", "Thali's itables cover all four interfaces, so a call through any of those reference types lands on the same Thali methods."]
    ],
    rules: [
      "An interface extends interfaces (any number); it never implements anything.",
      "An implementing class must cover every method in the whole chain.",
      "Keep each interface small and combine them by extension."
    ],
    mistake: {
      bad: `interface Customizable implements Orderable {
    String customize(String extra);
}`,
      good: `interface Customizable extends Orderable {
    String customize(String extra);
}`,
      why: "implements means 'I provide bodies', which an interface does not do for abstract methods. Interfaces build on each other with extends."
    },
    tip: "Show the JDK chain: Collection extends Iterable, List extends Collection, and ArrayList implements List. Saying 'that is why a for-each loop works on any List' links the theory to daily code.",
    check: {
      q: "How many methods must class Thali implement to compile?",
      options: ["1", "2", "3", "4"],
      answer: 3,
      why: "name and price from Orderable, customize from Customizable and packingFee from Parcel. ParcelMeal adds none of its own."
    }
  },
  {
    id: "default-methods",
    title: "Default methods",
    icon: "🧩",
    hook: "The café app adds a 'print receipt' button. Should every payment partner rewrite their code overnight? Default methods say no.",
    remember: "A default method is a free app update: every existing class gets the feature without rewriting.",
    explain: [
      "Before Java 8, adding a method to an interface broke every class that implemented it, because those classes suddenly had a missing method. For popular interfaces like List, that meant thousands of broken projects.",
      "A default method has a body inside the interface. Existing classes inherit it automatically and keep compiling; any class that wants something better simply overrides it.",
      "That is how Java 8 could add forEach to Iterable and sort to List without breaking the world. Defaults can call the interface's other methods, but they still cannot touch instance fields, because interfaces have none."
    ],
    visual: {
      type: "compare",
      left: { i: "💥", t: "Add an abstract method", items: ["every implementer stops compiling", "all must be edited at once", "impossible for public libraries"] },
      right: { i: "🧩", t: "Add a default method", items: ["old classes inherit the body", "they still compile and run", "anyone can override for a better version"] }
    },
    code: {
      file: "DefaultReceipt",
      src: `import java.util.List;

interface PaymentMode {
    String name();
    double charge(double amount);

    default String receipt(double amount) {
        return name() + " paid Rs." + String.format("%.2f", charge(amount));
    }
}

class Upi implements PaymentMode {
    public String name() { return "UPI"; }
    public double charge(double amount) { return amount; }
}

class Card implements PaymentMode {
    public String name() { return "Card"; }
    public double charge(double amount) { return amount + 5; }

    @Override
    public String receipt(double amount) {
        return "Card slip: Rs." + String.format("%.2f", charge(amount)) + " incl. Rs.5 fee";
    }
}

public class DefaultReceipt {
    public static void main(String[] args) {
        PaymentMode[] modes = { new Upi(), new Card() };
        for (PaymentMode m : modes) {
            System.out.println(m.receipt(236.25));
        }
        List.of("Dosa", "Chai").forEach(item -> System.out.println("forEach (a default method) gives " + item));
    }
}`,
      output: `UPI paid Rs.236.25
Card slip: Rs.241.25 incl. Rs.5 fee
forEach (a default method) gives Dosa
forEach (a default method) gives Chai`
    },
    behind: [
      ["javac", "receipt is stored in PaymentMode.class as a public, non-abstract method WITH a Code attribute. That is all a default method is at the bytecode level."],
      ["JVM", "While linking Upi, the JVM finds no receipt in Upi or its superclasses, so Upi's itable slot for receipt is filled with PaymentMode's default code."],
      ["Runtime", "m.receipt(...) is an invokeinterface. For Card it finds Card's own override first: a class's method always beats an interface default."],
      ["javac", "Inside the default, name() and charge() are calls on this, compiled as invokeinterface, so each class's own versions are used."]
    ],
    rules: [
      "default methods have a body and are public.",
      "Implementing classes inherit them and may override them.",
      "Defaults cannot use instance fields; they work only through other methods."
    ],
    mistake: {
      bad: `interface PaymentMode {
    double total = 0;
    default void add(double x) { total += x; }
}`,
      good: `interface PaymentMode {
    double charge(double amount);
    default double withTip(double x) { return charge(x) + 10; }
}`,
      why: "total is a public static final constant, so total += x fails with 'cannot assign a value to final variable'. Keep state in classes; defaults only combine methods."
    },
    tip: "Asked 'why were default methods introduced?', say: backward-compatible evolution of interfaces, needed so Java 8 could add streams and lambdas support (forEach, stream(), removeIf) to existing collection interfaces. The 'why' is what they test.",
    check: {
      q: "What was the main reason default methods were added in Java 8?",
      options: ["To let interfaces hold instance fields", "To add new methods to existing interfaces without breaking old implementations", "To replace abstract classes completely", "To make interface calls faster"],
      answer: 1,
      why: "Libraries like the collections framework needed new methods such as forEach and stream without forcing every existing implementer to change."
    }
  },
  {
    id: "default-conflicts",
    title: "Multiple inheritance issues with defaults",
    icon: "⚖️",
    hook: "The Jain thali is both Veg ('green dot') and Jain ('no onion, no garlic'). Which label goes on the menu? Someone has to decide.",
    remember: "Two interfaces with the same default are two aunties' advice: your class must override and choose.",
    explain: [
      "With default methods, a class can inherit two bodies for the same method from two interfaces. Java will not guess. It applies three rules in order.",
      "Rule 1: a class wins. A method from the class or any superclass beats every interface default. Rule 2: the more specific interface wins. If SpicyVeg extends Veg, SpicyVeg's default beats Veg's.",
      "Rule 3: if it is still a tie, the class must override the method itself. Inside, it can call either parent with Veg.super.label() or Jain.super.label(), or combine both."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "🏛️", t: "1. Class wins", s: "class or superclass method beats any default" },
        { i: "🎯", t: "2. Specific interface wins", s: "SpicyVeg extends Veg, so SpicyVeg's default" },
        { i: "✋", t: "3. Still a tie?", s: "you must override, pick with X.super.m()" }
      ]
    },
    code: {
      file: "DiamondMenu",
      src: `interface Veg {
    default String label() {
        return "Green dot";
    }
}

interface Jain {
    default String label() {
        return "No onion, no garlic";
    }
}

class JainThali implements Veg, Jain {
    @Override
    public String label() {
        return Veg.super.label() + " + " + Jain.super.label();
    }
}

class SpecialBoard {
    public String label() {
        return "Chef's pick";
    }
}

class ChefSpecial extends SpecialBoard implements Veg {
}

interface SpicyVeg extends Veg {
    @Override
    default String label() {
        return "Green dot, extra spicy";
    }
}

class ChilliPaneer implements Veg, SpicyVeg {
}

public class DiamondMenu {
    public static void main(String[] args) {
        System.out.println("JainThali    : " + new JainThali().label());
        System.out.println("ChefSpecial  : " + new ChefSpecial().label());
        System.out.println("ChilliPaneer : " + new ChilliPaneer().label());
    }
}`,
      output: `JainThali    : Green dot + No onion, no garlic
ChefSpecial  : Chef's pick
ChilliPaneer : Green dot, extra spicy`
    },
    behind: [
      ["javac", "Without the override, JainThali fails with 'class JainThali inherits unrelated defaults for label() from types Veg and Jain'. The conflict is caught at compile time."],
      ["javac", "Veg.super.label() compiles to invokespecial on the interface method Veg.label. It is allowed only for interfaces the class directly implements."],
      ["JVM", "When linking, the JVM picks the 'maximally specific' default for each itable slot. If classes were compiled separately and a real tie appears later, the call throws IncompatibleClassChangeError."],
      ["Memory", "There is no 'diamond of state' like in C++: interfaces have no instance fields, so only behaviour can conflict, never data."]
    ],
    rules: [
      "Class methods beat interface defaults.",
      "A sub-interface's default beats its parent interface's default.",
      "Otherwise override, and use Interface.super.method() to reuse a parent."
    ],
    mistake: {
      bad: `class JainThali implements Veg, Jain {
}`,
      good: `class JainThali implements Veg, Jain {
    @Override
    public String label() { return Jain.super.label(); }
}`,
      why: "Two unrelated defaults for label() and no class method: javac refuses to choose for you. Override it and decide explicitly."
    },
    tip: "Recite the three rules in order (class wins, more specific interface wins, otherwise override) and show the X.super.m() syntax. That answers every 'diamond problem in Java 8' question.",
    check: {
      q: "class C extends B implements I. Both B and I have a label() method (I's is default). What does new C().label() run?",
      options: ["I's default", "B's method", "Compile error, ambiguous", "Whichever was declared first"],
      answer: 1,
      why: "Rule 1: a method inherited from a superclass always wins over an interface default, so B's label() runs."
    }
  },
  {
    id: "static-interface-methods",
    title: "Static methods in an interface",
    icon: "🛠️",
    hook: "Before paying, the app checks 'is riya@okbank even a valid UPI ID?'. That check belongs to UPI as a whole, not to any one payment.",
    remember: "A static interface method is a toolbox bolted to the interface: call it as Interface.method().",
    explain: [
      "Since Java 8 an interface can have static methods with a body. They are utility or factory methods for the interface, called on the interface name: UpiPay.isValid(id).",
      "Unlike default methods they are not inherited by implementing classes, and they have no this. SimpleUpi.isValid(...) or u.isValid(...) will not compile.",
      "Why? Earlier, such helpers lived in a separate class like Collections next to Collection. Now they can sit with the interface itself. List.of(...) and Comparator.comparing(...) are static interface methods."
    ],
    visual: {
      type: "compare",
      left: { i: "🛠️", t: "static interface method", items: ["called as UpiPay.isValid(id)", "not inherited by implementers", "no this, no object needed", "good for helpers and factories"] },
      right: { i: "🧩", t: "default method", items: ["called on an object: u.receipt()", "inherited by implementers", "uses this and other methods", "can be overridden"] }
    },
    code: {
      file: "UpiCheck",
      src: `import java.util.List;

interface UpiPay {
    String pay(int amount);

    static boolean isValid(String id) {
        return id != null && id.matches("[a-z0-9.]+@[a-z]+");
    }

    static UpiPay of(String id) {
        if (!isValid(id)) throw new IllegalArgumentException("bad UPI id: " + id);
        return new SimpleUpi(id);
    }
}

class SimpleUpi implements UpiPay {
    private final String id;

    SimpleUpi(String id) {
        this.id = id;
    }

    public String pay(int amount) {
        return id + " paid Rs." + amount;
    }
}

public class UpiCheck {
    public static void main(String[] args) {
        String[] ids = {"riya@okbank", "RIYA bank", "dev.k@paytm"};
        for (String id : ids) {
            System.out.println(id + " valid? " + UpiPay.isValid(id));
        }
        UpiPay u = UpiPay.of("riya@okbank");
        System.out.println(u.pay(60));
        try {
            UpiPay.of("RIYA bank");
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
        System.out.println("List.of is one too: " + List.of("Dosa", "Chai"));
    }
}`,
      output: `riya@okbank valid? true
RIYA bank valid? false
dev.k@paytm valid? true
riya@okbank paid Rs.60
Rejected: bad UPI id: RIYA bank
List.of is one too: [Dosa, Chai]`
    },
    behind: [
      ["javac", "isValid is stored in UpiPay.class with ACC_PUBLIC and ACC_STATIC and a body. Calls compile to invokestatic with an InterfaceMethodref constant."],
      ["javac", "javac refuses SimpleUpi.isValid(...) and u.isValid(...): static interface methods are deliberately not inherited, so adding one can never clash with an implementer's method."],
      ["ClassLoader", "The first invokestatic on UpiPay triggers its initialisation if it has not happened yet, just like a static call on a class."],
      ["Runtime", "No object and no dispatch are involved, so the JIT can inline isValid directly at the call site."]
    ],
    rules: [
      "Call a static interface method only through the interface name.",
      "They are not inherited by implementing classes or sub-interfaces.",
      "Use them for validation helpers and factory methods like of(...)."
    ],
    mistake: {
      bad: `boolean ok = SimpleUpi.isValid("a@bank");`,
      good: `boolean ok = UpiPay.isValid("a@bank");`,
      why: "Unlike static methods of a superclass, static methods of an interface are not visible through implementing classes, so the first line gives 'cannot find symbol'."
    },
    tip: "Contrast with classes: a static method in a parent class IS reachable through the child name, but a static method in an interface is NOT. Mention List.of and Comparator.naturalOrder as real examples.",
    check: {
      q: "UpiPay u = UpiPay.of(\"riya@okbank\"); Which call compiles?",
      options: ["u.isValid(\"x@y\")", "SimpleUpi.isValid(\"x@y\")", "UpiPay.isValid(\"x@y\")", "super.isValid(\"x@y\")"],
      answer: 2,
      why: "Static interface methods can be called only by naming the interface that declares them."
    }
  },
  {
    id: "private-interface-methods",
    title: "Private methods in an interface",
    icon: "🤫",
    hook: "The UPI slip and the card slip share the same header and footer. Write that formatting once, and keep it backstage.",
    remember: "Private interface methods are the kitchen's prep counter: default methods use it, implementers never see it.",
    explain: [
      "When two default methods need the same helper code, Java 9 lets you put it in a private method inside the interface. Both defaults call it; nobody outside can.",
      "Before Java 9 the only option was another default method, which made the helper public. Every implementer could call it, or even override it and break the slips.",
      "Private methods can be instance (called from defaults, can use this) or static (called from static or default methods). They are never abstract and never inherited."
    ],
    visual: {
      type: "fan",
      from: { i: "🧾", t: "interface Receipt", s: "shop()" },
      to: [
        { i: "📱", t: "upiSlip()", s: "default, public" },
        { i: "💳", t: "cardSlip()", s: "default, public" },
        { i: "🔒", t: "frame()", s: "private helper used by both" },
        { i: "🔒", t: "note()", s: "private static helper" }
      ]
    },
    code: {
      file: "SlipPrinter",
      src: `import java.lang.reflect.Method;
import java.lang.reflect.Modifier;

interface Receipt {
    String shop();

    default String upiSlip(double amount) {
        return frame("UPI", amount);
    }

    default String cardSlip(double amount) {
        return frame("CARD", amount + 5);
    }

    private String frame(String mode, double amount) {
        return "[" + shop() + "] " + mode + " Rs." + String.format("%.2f", amount) + " | " + note();
    }

    private static String note() {
        return "Thank you, visit again";
    }
}

class CafeReceipt implements Receipt {
    public String shop() {
        return "Campus Cafe";
    }
}

public class SlipPrinter {
    public static void main(String[] args) throws Exception {
        Receipt r = new CafeReceipt();
        System.out.println(r.upiSlip(236.25));
        System.out.println(r.cardSlip(236.25));
        // r.frame("UPI", 10); would not compile: frame is private to Receipt
        Method frame = Receipt.class.getDeclaredMethod("frame", String.class, double.class);
        System.out.println("frame is " + Modifier.toString(frame.getModifiers()));
    }
}`,
      output: `[Campus Cafe] UPI Rs.236.25 | Thank you, visit again
[Campus Cafe] CARD Rs.241.25 | Thank you, visit again
frame is private`
    },
    behind: [
      ["javac", "frame is stored in Receipt.class with ACC_PRIVATE and a body; note has ACC_PRIVATE and ACC_STATIC. The class file version must be Java 9 or newer to allow this."],
      ["javac", "frame(...) from a default method compiles to invokeinterface Receipt.frame on this (Java 11+ treats private members of the same type as nestmates), while note() compiles to a plain invokestatic."],
      ["JVM", "Private methods never get an itable slot, so they cannot be overridden or reached through an implementing class. CafeReceipt has no idea frame exists."],
      ["Runtime", "Because there is exactly one possible target, the JIT can inline frame into upiSlip and cardSlip without any type checks."]
    ],
    rules: [
      "private interface methods must have a body.",
      "They can be called only from inside the same interface.",
      "Use private static helpers for code shared with static methods."
    ],
    mistake: {
      bad: `interface Receipt {
    default String frame(String mode, double amount) {
        return mode + " Rs." + amount;
    }
}`,
      good: `interface Receipt {
    private String frame(String mode, double amount) {
        return mode + " Rs." + amount;
    }
}`,
      why: "As a default, frame becomes part of the public API: any class can call it or override it and change every slip. private keeps it an internal detail."
    },
    tip: "Give the timeline: Java 8 added default and static interface methods, Java 9 added private ones to share code between them. Knowing which version added what is a quick credibility win.",
    check: {
      q: "Which statement about private interface methods is true?",
      options: ["Implementing classes can override them", "They must be abstract", "They can be called only from code inside the same interface", "They were added in Java 8"],
      answer: 2,
      why: "They are helpers for the interface's own default and static methods. They are not inherited, not overridable, must have a body, and arrived in Java 9."
    }
  }
];
