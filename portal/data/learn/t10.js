// In-depth lessons for topic 10, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "enum-basics",
    title: "Enum fundamentals",
    icon: "🏷️",
    hook: "The chai counter sells exactly three cup sizes. Nobody can order a 'medum' or a size 7, so why should your code allow it?",
    remember: "An enum is a fixed menu board: only the items painted on it can be ordered.",
    explain: [
      "An enum is a type with a fixed, named list of values. enum CupSize { SMALL, MEDIUM, LARGE } means a CupSize variable can hold one of those three and nothing else.",
      "Before enums, people used int or String constants like SIZE_SMALL = 0. Those compile even when you pass 42 or a spelling mistake. With an enum, javac rejects any value that is not on the list, so the bug never reaches runtime.",
      "Enums fit perfectly in a switch. You write the bare constant name (SMALL) in each case, and the arrow form of switch can even tell you when you forgot a constant."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "mine", type: "CupSize", ref: "M" },
        { name: "yours", type: "CupSize", ref: "M" }
      ],
      heap: [
        { id: "S", type: "CupSize.SMALL", fields: [["name", "SMALL"], ["ordinal", 0]] },
        { id: "M", type: "CupSize.MEDIUM", fields: [["name", "MEDIUM"], ["ordinal", 1]] },
        { id: "L", type: "CupSize.LARGE", fields: [["name", "LARGE"], ["ordinal", 2]] }
      ]
    },
    code: {
      file: "ChaiOrder",
      src: `enum CupSize { SMALL, MEDIUM, LARGE }

public class ChaiOrder {
    static int price(CupSize size) {
        switch (size) {
            case SMALL:
                return 10;
            case MEDIUM:
                return 15;
            default:
                return 20;
        }
    }

    public static void main(String[] args) {
        CupSize mine = CupSize.MEDIUM;
        System.out.println("My cup: " + mine);
        System.out.println("Price: Rs " + price(mine));

        String label = switch (mine) {
            case SMALL -> "cutting chai";
            case MEDIUM -> "regular chai";
            case LARGE -> "jumbo mug";
        };
        System.out.println("Counter calls it: " + label);
        System.out.println("Is it LARGE? " + (mine == CupSize.LARGE));
    }
}`,
      output: `My cup: MEDIUM
Price: Rs 15
Counter calls it: regular chai
Is it LARGE? false`
    },
    behind: [
      ["javac", "enum CupSize becomes a final class CupSize extends java.lang.Enum<CupSize>. Each constant turns into a public static final CupSize field, and a private constructor stops anyone else from making more."],
      ["ClassLoader", "The first time CupSize is used, its static initializer runs once and creates exactly three objects: new CupSize(\"SMALL\", 0), (\"MEDIUM\", 1), (\"LARGE\", 2). After that, no new CupSize object is ever made."],
      ["JVM", "A switch on an enum does not compare names. javac builds a small lookup table indexed by ordinal() and the JVM jumps with a fast tableswitch instruction, just like a switch on int."],
      ["Memory", "mine and yours on the stack are only 4-byte references. Both point to the same single MEDIUM object, which is why == works for enums."]
    ],
    rules: [
      "Name constants in CAPITAL_SNAKE_CASE: VADA_PAV, not vadaPav.",
      "Inside case labels write SMALL, the switch already knows the type.",
      "An expression switch (with ->) on an enum must cover every constant or have a default, else it will not compile.",
      "You can never write new CupSize(); the only objects are the listed constants."
    ],
    mistake: {
      bad: `String size = "medum";
if (size.equals("medium")) price = 15; // silently skipped`,
      good: `CupSize size = CupSize.MEDIUM;
// CupSize.MEDUM would be a compile error`,
      why: "A typo inside a String compiles fine and quietly gives the wrong price. A typo in an enum constant is caught by javac before the program even runs."
    },
    tip: "If asked 'why enum over int constants?' say three things: type safety (no invalid values), readable names in logs (MEDIUM instead of 1), and a namespace so SMALL of CupSize never clashes with SMALL of PizzaSize.",
    check: {
      q: "Given enum CupSize { SMALL, MEDIUM, LARGE }, which line compiles?",
      options: ["CupSize c = CupSize.LARGE;", "CupSize c = new CupSize();", "CupSize c = \"LARGE\";", "CupSize c = 2;"],
      answer: 0,
      why: "Only the listed constants are valid CupSize values. The constructor is private, and a String or int is a different type altogether."
    }
  },
  {
    id: "values-valueof",
    title: "values() and valueOf()",
    icon: "📋",
    hook: "The metro app shows every line on the map and also turns the text printed on your card back into a real line. Enums do both for free.",
    remember: "values() reads the whole menu board; valueOf(\"TEA\") points at the exact item by its name.",
    explain: [
      "Every enum automatically gets two static methods you never wrote. values() returns an array of all constants in the order you declared them, perfect for a for-each loop or a dropdown menu.",
      "valueOf(String) does the reverse: it turns a name like \"BLUE\" into the constant Line.BLUE. This is how text from a file, a form or a database becomes a proper enum again.",
      "valueOf is strict. The text must match the constant name exactly, case included. \"blue\" or \"PINK\" throws IllegalArgumentException, so wrap it in try-catch whenever the text comes from a user."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "⌨️", t: "valueOf(\"BLUE\")", s: "text from a card or form" },
        { i: "🗂️", t: "look up the name", s: "a map of name to constant" },
        { i: "✅", t: "found: Line.BLUE", s: "the same single object" },
        { i: "💥", t: "not found", s: "IllegalArgumentException" }
      ]
    },
    code: {
      file: "MetroLines",
      src: `import java.util.Arrays;

enum Line { RED, BLUE, YELLOW, GREEN }

public class MetroLines {
    public static void main(String[] args) {
        Line[] all = Line.values();
        System.out.println("Lines in the city: " + all.length);
        System.out.println(Arrays.toString(all));

        Line fromCard = Line.valueOf("BLUE");
        System.out.println("Card says: " + fromCard);

        all[0] = Line.GREEN;
        System.out.println("Fresh copy starts with: " + Line.values()[0]);

        String[] inputs = { "YELLOW", "yellow", "PINK" };
        for (String s : inputs) {
            try {
                System.out.println("valueOf('" + s + "') = " + Line.valueOf(s));
            } catch (IllegalArgumentException e) {
                System.out.println("valueOf('" + s + "') failed: " + e.getMessage());
            }
        }
    }
}`,
      output: `Lines in the city: 4
[RED, BLUE, YELLOW, GREEN]
Card says: BLUE
Fresh copy starts with: RED
valueOf('YELLOW') = YELLOW
valueOf('yellow') failed: No enum constant Line.yellow
valueOf('PINK') failed: No enum constant Line.PINK`
    },
    behind: [
      ["javac", "javac writes both methods for you. values() is just return $VALUES.clone(); where $VALUES is a hidden (synthetic) private static final array. valueOf(name) simply calls Enum.valueOf(Line.class, name)."],
      ["Memory", "Because values() clones, every call creates a brand new array. Changing all[0] changed only your copy, the real list inside Line stays safe. Inside a hot loop, call values() once and keep the array."],
      ["Runtime", "Enum.valueOf asks the Class object for a name-to-constant HashMap. It is built once, on the first call, then every lookup is a quick hash search."],
      ["JVM", "When the name is missing, the map returns null and Enum.valueOf throws IllegalArgumentException(\"No enum constant Line.yellow\"). A null name throws NullPointerException instead."]
    ],
    rules: [
      "values() keeps declaration order and always returns a fresh copy.",
      "valueOf matches the exact constant name, case-sensitive, no trimming.",
      "Normalise user text first: Line.valueOf(input.trim().toUpperCase()).",
      "Catch IllegalArgumentException when the text is not under your control."
    ],
    mistake: {
      bad: `Line l = Line.valueOf(userText); // "blue " crashes`,
      good: `try {
    Line l = Line.valueOf(userText.trim().toUpperCase());
} catch (IllegalArgumentException e) {
    System.out.println("Unknown line");
}`,
      why: "User input has stray spaces and random case. Without cleaning and a catch block, one bad entry stops the whole program."
    },
    tip: "Interviewers like 'where do values() and valueOf() come from? They are not in Enum's docs.' Answer: the compiler generates them in every enum class, and values() returns a clone of a hidden $VALUES array.",
    check: {
      q: "What happens on Line.valueOf(\"Red\") for enum Line { RED, BLUE }?",
      options: ["Returns RED", "Returns null", "Throws IllegalArgumentException", "Compile error"],
      answer: 2,
      why: "The lookup is case-sensitive, \"Red\" is not a constant name, so it throws at runtime. javac cannot check a String value at compile time."
    }
  },
  {
    id: "enum-class-type",
    title: "Enums are classes",
    icon: "🏗️",
    hook: "A Campus Café menu item is not just a name. A samosa has a price, a spice level and a way to be served, and an enum can carry all of that.",
    remember: "Each enum constant is a menu card item with its own price, not just a word.",
    explain: [
      "An enum is a full class. It can have fields, a constructor and methods. You pass constructor arguments right after each constant: SAMOSA(15, true).",
      "The constructor is always private (you can skip the word), because only the listed constants may ever be created. It runs once per constant when the enum is first used, not each time you mention it.",
      "A constant can even get its own body with { } to override a method. That is how COLD_COFFEE is served differently from every other snack without a single if-else."
    ],
    visual: {
      type: "chips",
      cols: 3,
      items: [
        ["Fields", "price, spicy, rating"],
        ["Constructor", "always private, runs once per constant"],
        ["Methods", "priceFor(qty), serve()"],
        ["Constant body", "COLD_COFFEE { override serve() }"],
        ["Interfaces", "enum Snack implements Payable"],
        ["No extends", "it already extends Enum"]
      ]
    },
    code: {
      file: "CafeMenu",
      src: `enum Snack {
    SAMOSA(15, true),
    VADA_PAV(20, true),
    COLD_COFFEE(60, false) {
        @Override
        String serve() {
            return "shaken with ice";
        }
    };

    private final int price;
    private final boolean spicy;

    Snack(int price, boolean spicy) {
        this.price = price;
        this.spicy = spicy;
        System.out.println("kitchen prepares " + name());
    }

    int priceFor(int qty) {
        return price * qty;
    }

    boolean isSpicy() {
        return spicy;
    }

    String serve() {
        return "served hot";
    }
}

public class CafeMenu {
    public static void main(String[] args) {
        for (Snack s : Snack.values()) {
            System.out.println(s + " Rs " + s.priceFor(1) + ", spicy=" + s.isSpicy() + ", " + s.serve());
        }
        System.out.println("3 samosas: Rs " + Snack.SAMOSA.priceFor(3));
        System.out.println("COLD_COFFEE class is Snack? " + (Snack.COLD_COFFEE.getClass() == Snack.class));
        System.out.println("Declared in: " + Snack.COLD_COFFEE.getDeclaringClass().getSimpleName());
    }
}`,
      output: `kitchen prepares SAMOSA
kitchen prepares VADA_PAV
kitchen prepares COLD_COFFEE
SAMOSA Rs 15, spicy=true, served hot
VADA_PAV Rs 20, spicy=true, served hot
COLD_COFFEE Rs 60, spicy=false, shaken with ice
3 samosas: Rs 45
COLD_COFFEE class is Snack? false
Declared in: Snack`
    },
    behind: [
      ["javac", "Your constructor Snack(int, boolean) is secretly compiled as Snack(String name, int ordinal, int price, boolean spicy), and it first calls super(name, ordinal) in Enum. That is why name() already works inside the constructor."],
      ["ClassLoader", "The 'kitchen prepares' lines print only once, before the loop, because the static initializer runs once when Snack is first touched. Using Snack.SAMOSA later does not run the constructor again."],
      ["javac", "COLD_COFFEE with a body becomes an anonymous subclass, a separate file Snack$1.class. So its getClass() is Snack$1, while getDeclaringClass() still reports Snack."],
      ["Memory", "Each constant is one heap object holding name, ordinal, price and spicy. Three objects total for the whole life of the program."]
    ],
    rules: [
      "Constants must come first, ending with a semicolon if more code follows.",
      "Constructors are implicitly private; public or protected will not compile.",
      "Make enum fields final: constants are shared by everyone, so they should never change.",
      "Prefer a constant-specific body over a big switch inside a method."
    ],
    mistake: {
      bad: `enum Snack {
    private int price;
    SAMOSA(15), VADA_PAV(20);
}`,
      good: `enum Snack {
    SAMOSA(15), VADA_PAV(20);
    private final int price;
    Snack(int price) { this.price = price; }
}`,
      why: "The list of constants must be the very first thing inside an enum, and constants with arguments need a matching constructor."
    },
    tip: "A strong interview answer: 'An enum is the easiest correct singleton in Java. enum Config { INSTANCE; } is thread-safe, created once by class loading, and cannot be cloned or duplicated by reflection or serialization.'",
    check: {
      q: "How many times does the Snack constructor run if main uses Snack.SAMOSA ten times?",
      options: ["10", "1", "3, once per constant", "0, enums have no constructor"],
      answer: 2,
      why: "On first use the static initializer creates every constant, so the constructor runs once for each of the 3 constants, and never again."
    }
  },
  {
    id: "enum-inherits-enum",
    title: "Enums inherit Enum",
    icon: "🧬",
    hook: "In a cricket tournament LEAGUE comes before SEMI and SEMI before FINAL. Enums remember that order and let you compare stages directly.",
    remember: "Every enum gets Enum's toolkit free: ordinal() is its queue token number, compareTo() compares tokens.",
    explain: [
      "Every enum secretly extends java.lang.Enum, so it inherits useful methods. name() gives the exact constant name, and ordinal() gives its position starting from 0.",
      "compareTo() compares by position: a negative number means 'comes before', 0 means same, positive means 'comes after'. That lets you sort and order enum values naturally.",
      "Because each constant exists exactly once, == and equals() always agree for enums. Using == is not only safe, it is preferred: it is fast and cannot throw on null."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🌳", t: "Object", s: "toString, equals, hashCode",
        c: [{
          i: "🧬", t: "Enum<E>", s: "name(), ordinal(), compareTo()",
          c: [{
            i: "🏏", t: "final class Stage", s: "values(), valueOf()",
            c: [
              { i: "0", t: "LEAGUE" },
              { i: "1", t: "QUARTER" },
              { i: "2", t: "SEMI" },
              { i: "3", t: "FINAL" }
            ]
          }]
        }]
      }
    },
    code: {
      file: "TournamentStage",
      src: `enum Stage { LEAGUE, QUARTER, SEMI, FINAL }

public class TournamentStage {
    public static void main(String[] args) {
        Stage now = Stage.SEMI;
        Stage next = Stage.FINAL;
        System.out.println(now.name() + " has ordinal " + now.ordinal());
        System.out.println("SEMI vs FINAL compareTo: " + now.compareTo(next));
        System.out.println("FINAL vs LEAGUE compareTo: " + next.compareTo(Stage.LEAGUE));

        Stage fromText = Stage.valueOf("SEMI");
        System.out.println("== same object? " + (now == fromText));
        System.out.println("equals? " + now.equals(fromText));
        System.out.println("Is SEMI before FINAL? " + (now.compareTo(next) < 0));
        System.out.println("Superclass: " + Stage.class.getSuperclass().getSimpleName());
    }
}`,
      output: `SEMI has ordinal 2
SEMI vs FINAL compareTo: -1
FINAL vs LEAGUE compareTo: 3
== same object? true
equals? true
Is SEMI before FINAL? true
Superclass: Enum`
    },
    behind: [
      ["javac", "Since the class already extends Enum, writing enum Stage extends Something is a compile error. Java allows only one superclass, but an enum may still implement interfaces."],
      ["Runtime", "Enum.compareTo is final and simply returns this.ordinal - other.ordinal, so SEMI(2) vs FINAL(3) is -1. equals and hashCode are final too, and equals is literally return this == other."],
      ["JVM", "now == fromText compiles to if_acmpne, a single instruction comparing two references. No method call, no chance of a NullPointerException."],
      ["Runtime", "Java guards the single-copy promise: reflection refuses to call an enum constructor, and deserialization looks constants up by name instead of building new objects."]
    ],
    rules: [
      "ordinal() starts at 0 and follows declaration order.",
      "Use == to compare enums; it is null-safe and fastest.",
      "Do not store ordinal() in files or databases; store name() instead.",
      "Use EnumMap and EnumSet for fast, compact enum-keyed collections."
    ],
    mistake: {
      bad: `db.save("stage", stage.ordinal()); // saves 2`,
      good: `db.save("stage", stage.name()); // saves "SEMI"`,
      why: "If someone later adds ROUND_OF_16 before SEMI, every ordinal shifts and old saved data now means the wrong stage. Names stay stable."
    },
    tip: "If asked '== or equals() for enums?', say ==. Explain that each constant is a singleton, == is compile-time type checked (comparing Stage to CupSize will not compile) and it never throws on null.",
    check: {
      q: "For enum Stage { LEAGUE, QUARTER, SEMI, FINAL }, what is Stage.LEAGUE.compareTo(Stage.SEMI)?",
      options: ["2", "-2", "-1", "0"],
      answer: 1,
      why: "compareTo returns this.ordinal - other.ordinal, which is 0 - 2 = -2. Negative means LEAGUE comes before SEMI."
    }
  },
  {
    id: "wrappers-overview",
    title: "Type wrappers: why they exist",
    icon: "🎁",
    hook: "A courier will not ship loose chai, it ships a sealed packet. Java collections are the same: they only accept objects, so a plain int must be packed into an Integer.",
    remember: "A wrapper is a lunch box for a primitive, so box-only collections accept it.",
    explain: [
      "Primitives like int and double are fast raw values, not objects. They have no methods and cannot be null. Collections such as ArrayList and all generic classes work only with objects.",
      "So Java gives each primitive a matching wrapper class in java.lang: Byte, Short, Integer, Long, Float, Double, Character and Boolean. A wrapper is a small object that holds one primitive value inside it.",
      "Wrappers also bring useful tools: parsing text (Integer.parseInt), limits (Integer.MAX_VALUE), conversions (toBinaryString) and the ability to be null, which is handy for 'no score yet'."
    ],
    visual: {
      type: "chips",
      cols: 4,
      items: [
        ["byte -> Byte", "8-bit value"],
        ["short -> Short", "16-bit value"],
        ["int -> Integer", "the common one"],
        ["long -> Long", "64-bit value"],
        ["float -> Float", "32-bit decimal"],
        ["double -> Double", "64-bit decimal"],
        ["char -> Character", "not Char!"],
        ["boolean -> Boolean", "TRUE or FALSE"]
      ]
    },
    code: {
      file: "WrapperTour",
      src: `import java.util.ArrayList;
import java.util.List;

public class WrapperTour {
    public static void main(String[] args) {
        List<Integer> runs = new ArrayList<>();
        runs.add(Integer.valueOf(4));
        runs.add(Integer.valueOf(6));
        runs.add(Integer.valueOf(1));
        System.out.println("Runs this over: " + runs);

        int total = 0;
        for (Integer r : runs) {
            total += r.intValue();
        }
        System.out.println("Total: " + total);

        Integer noScore = null;
        System.out.println("Wrapper can be null: " + noScore);

        Object[] boxes = { Byte.valueOf((byte) 1), Short.valueOf((short) 2), Integer.valueOf(3),
                Long.valueOf(4L), Float.valueOf(5f), Double.valueOf(6.0),
                Character.valueOf('7'), Boolean.TRUE };
        String kinds = "";
        for (Object o : boxes) {
            kinds += o.getClass().getSimpleName() + " ";
        }
        System.out.println(kinds.trim());
    }
}`,
      output: `Runs this over: [4, 6, 1]
Total: 11
Wrapper can be null: null
Byte Short Integer Long Float Double Character Boolean`
    },
    behind: [
      ["Memory", "An int is 4 bytes in a stack slot. An Integer is a heap object: about 12 bytes of object header plus the 4-byte value, padded to 16 bytes, and you also need a 4 to 8 byte reference to reach it. Roughly 5 times the space."],
      ["JVM", "Wrapper classes are final and immutable. Inside Integer is a single private final int value field; methods like intValue() just return it."],
      ["javac", "List<Integer> becomes a plain List after compiling, and add(Object) stores references in an Object[] inside ArrayList. That is exactly why primitives cannot go in directly."],
      ["GC", "Every wrapper is a separate object the garbage collector must track. Millions of them in a list cost far more than one int[] array."]
    ],
    rules: [
      "Use primitives for maths and loops, wrappers only where an object is required.",
      "Wrappers are immutable: an Integer never changes, you get a new one instead.",
      "Prefer Integer.valueOf(x) over new Integer(x); the constructor is deprecated.",
      "Watch out: wrappers can be null, primitives cannot."
    ],
    mistake: {
      bad: `List<int> marks = new ArrayList<>();`,
      good: `List<Integer> marks = new ArrayList<>();`,
      why: "Type arguments must be classes, and int is a primitive. Use the wrapper Integer as the element type."
    },
    tip: "When asked 'why does Java have both int and Integer?', say: primitives for speed and memory, wrappers so values can live in collections and generics, be null, and carry utility methods. Mention the memory cost (16 bytes vs 4).",
    check: {
      q: "Which is the wrapper class for char?",
      options: ["Char", "Character", "CharWrapper", "String"],
      answer: 1,
      why: "Only two wrappers do not just capitalise the primitive name: int becomes Integer and char becomes Character."
    }
  },
  {
    id: "character-wrapper",
    title: "The Character wrapper",
    icon: "🔤",
    hook: "Signing up for a UPI app checks that your password has letters, a digit and maybe a symbol. Character does those checks one char at a time.",
    remember: "Character is the exam hall invigilator checking each char: digit? letter? uppercase? whitespace?",
    explain: [
      "Character wraps a single char, but its real power is its static helper methods. Character.isDigit(c), isLetter(c), isWhitespace(c) and isUpperCase(c) answer yes or no about any character.",
      "toUpperCase(c) and toLowerCase(c) return a converted char. They do not change the original; chars are values, so you must use the result.",
      "These helpers understand Unicode, not just English. Devanagari digits and Tamil letters are recognised too, which is why they beat home-made checks like c >= 'a' && c <= 'z'."
    ],
    visual: {
      type: "cells",
      label: "characters of pass",
      values: ["C", "h", "a", "i", "␣", "4", "␣", "M", "e", "!"],
      hi: 5
    },
    code: {
      file: "PasswordCheck",
      src: `public class PasswordCheck {
    public static void main(String[] args) {
        String pass = "Chai 4 Me!";
        int letters = 0, upper = 0, digits = 0, spaces = 0, others = 0;
        StringBuilder shout = new StringBuilder();

        for (char c : pass.toCharArray()) {
            if (Character.isLetter(c)) {
                letters++;
                if (Character.isUpperCase(c)) upper++;
            } else if (Character.isDigit(c)) {
                digits++;
            } else if (Character.isWhitespace(c)) {
                spaces++;
            } else {
                others++;
            }
            shout.append(Character.toUpperCase(c));
        }
        System.out.println("Text: " + pass);
        System.out.println("letters=" + letters + " upper=" + upper + " digits=" + digits
                + " spaces=" + spaces + " others=" + others);
        System.out.println("Shout: " + shout);
        System.out.println("isDigit('7') = " + Character.isDigit('7') + ", value " + Character.getNumericValue('7'));
        System.out.println("isLetter('@') = " + Character.isLetter('@'));
        System.out.println("toLowerCase('Q') = " + Character.toLowerCase('Q'));
        System.out.println("Devanagari four is a digit? " + Character.isDigit('\\u096A'));
    }
}`,
      output: `Text: Chai 4 Me!
letters=6 upper=2 digits=1 spaces=2 others=1
Shout: CHAI 4 ME!
isDigit('7') = true, value 7
isLetter('@') = false
toLowerCase('Q') = q
Devanagari four is a digit? true`
    },
    behind: [
      ["javac", "Character.isDigit(c) is a static method, compiled to invokestatic. Your char is passed as an int on the operand stack; no Character object is created at all."],
      ["Runtime", "For chars 0 to 255 Java uses a quick lookup table (CharacterDataLatin1). Other characters go to bigger Unicode tables, which is how it knows '\\u096A' is a digit."],
      ["Bytes", "char is a 16-bit UTF-16 unit. 'A' is 65 (0x41) and 'a' is 97 (0x61): upper and lower case differ by 32, a single bit."],
      ["Memory", "Character.valueOf caches the objects for chars 0 to 127, so boxing ASCII characters reuses existing objects instead of making new ones."]
    ],
    rules: [
      "Use Character.isLetter / isDigit instead of manual range checks.",
      "toUpperCase returns a new char; it never changes the variable you pass.",
      "Character.getNumericValue('7') gives 7; so does '7' - '0' for ASCII digits.",
      "isWhitespace covers space, tab and newline, not just ' '."
    ],
    mistake: {
      bad: `char c = 'q';
Character.toUpperCase(c);
System.out.println(c); // still q`,
      good: `char c = 'q';
c = Character.toUpperCase(c);
System.out.println(c); // Q`,
      why: "toUpperCase returns the converted char instead of editing c. If you ignore the return value, nothing changes."
    },
    tip: "A common coding round task is 'count vowels, digits and spaces in a string'. Loop with toCharArray() and use Character.isLetter, isDigit and isWhitespace, then mention that these handle Unicode, which shows maturity.",
    check: {
      q: "What does Character.isLetterOrDigit('_') return?",
      options: ["true", "false", "Compile error", "Throws an exception"],
      answer: 1,
      why: "An underscore is a punctuation character, neither a letter nor a digit, so the answer is false."
    }
  },
  {
    id: "boolean-wrapper",
    title: "The Boolean wrapper",
    icon: "✅",
    hook: "A hostel mess form asks 'Opt for dinner?' and students type yes, Y, 1 or TRUE. Java's Boolean.parseBoolean trusts only one of those.",
    remember: "Boolean.parseBoolean is a strict gatekeeper: only \"true\" (any case) gets in, everything else is false.",
    explain: [
      "Boolean wraps a boolean. Its most used method is Boolean.parseBoolean(text), which turns text into true or false.",
      "The rule is very strict and very simple: it returns true only when the text is \"true\", ignoring case. Everything else, including \"yes\", \"1\", \" true\" with a space, and even null, gives false. It never throws.",
      "There are only two possible Boolean values, so Java keeps exactly two shared objects, Boolean.TRUE and Boolean.FALSE. Boolean.valueOf always hands you one of them instead of creating a new object."
    ],
    visual: {
      type: "compare",
      left: { i: "👍", t: "parseBoolean gives true", items: ["\"true\"", "\"TRUE\"", "\"True\"", "\"tRuE\""] },
      right: { i: "👎", t: "parseBoolean gives false", items: ["\"yes\" and \"1\"", "\"on\" and \"Y\"", "\" true\" (leading space)", "null (no exception)"] }
    },
    code: {
      file: "HostelForm",
      src: `public class HostelForm {
    public static void main(String[] args) {
        String[] answers = { "true", "TRUE", "True", "yes", "1", " true", "on" };
        for (String a : answers) {
            System.out.println("'" + a + "' -> " + Boolean.parseBoolean(a));
        }
        System.out.println("null -> " + Boolean.parseBoolean(null));

        Boolean messOpted = Boolean.valueOf("TrUe");
        System.out.println("valueOf('TrUe') = " + messOpted);
        System.out.println("Same object as Boolean.TRUE? " + (messOpted == Boolean.TRUE));
        System.out.println("logicalXor(true, false) = " + Boolean.logicalXor(true, false));
        System.out.println("compare(false, true) = " + Boolean.compare(false, true));
    }
}`,
      output: `'true' -> true
'TRUE' -> true
'True' -> true
'yes' -> false
'1' -> false
' true' -> false
'on' -> false
null -> false
valueOf('TrUe') = true
Same object as Boolean.TRUE? true
logicalXor(true, false) = true
compare(false, true) = -1`
    },
    behind: [
      ["Runtime", "parseBoolean is basically one line: \"true\".equalsIgnoreCase(s). Calling it on the constant means null is safe, and there is no trim(), which is why ' true' fails."],
      ["Memory", "Boolean.TRUE and Boolean.FALSE are created once when the Boolean class loads. valueOf returns one of them, so every true Boolean in your program can share one object."],
      ["javac", "new Boolean(\"true\") still compiles but with a 'deprecated for removal' warning. Future Java versions may delete that constructor."],
      ["JVM", "A primitive boolean has no special bytecode type. In local variables it is an int 0 or 1, while a boolean[] array uses 1 byte per element."]
    ],
    rules: [
      "parseBoolean returns true only for \"true\" in any case; never throws.",
      "Use Boolean.valueOf or the TRUE / FALSE constants, never new Boolean().",
      "Clean and map your own words (yes, Y, 1) before parsing if users type freely.",
      "Boolean.compare(false, true) is negative: false sorts before true."
    ],
    mistake: {
      bad: `boolean on = Boolean.getBoolean("true"); // false!`,
      good: `boolean on = Boolean.parseBoolean("true"); // true`,
      why: "getBoolean does not parse text. It looks for a system property named \"true\" (set with -Dtrue=true), which almost never exists, so it returns false."
    },
    tip: "Mention the getBoolean trap in an interview when wrappers come up. It shows you read the API carefully: getBoolean reads system properties, parseBoolean parses strings.",
    check: {
      q: "What does Boolean.parseBoolean(\"Yes\") return?",
      options: ["true", "false", "null", "Throws an exception"],
      answer: 1,
      why: "Only the word \"true\" (any case) becomes true. \"Yes\" is just some other text, so the result is false, quietly."
    }
  },
  {
    id: "numeric-wrappers",
    title: "Numeric wrappers in action",
    icon: "🔢",
    hook: "Your metro card app reads the fare as text \"45\" from the server. You cannot subtract text from your balance, so it must become a number first.",
    remember: "Integer.parseInt is a currency exchange counter: hand in text \"45\", get back a real number.",
    explain: [
      "Integer, Long, Double and friends are toolboxes for numbers. parseInt(\"45\") gives a primitive int, while valueOf(\"45\") gives an Integer object. Use parse when you want to calculate, valueOf when you need an object.",
      "Each wrapper knows its own limits: Integer.MIN_VALUE, Integer.MAX_VALUE, Byte.MAX_VALUE and so on. No need to remember -2147483648.",
      "They also convert between number systems: toBinaryString, toHexString, and parseInt(text, radix) for the reverse. If the text is not a valid number, you get a NumberFormatException, so always catch it for user input."
    ],
    visual: {
      type: "bits",
      label: "Integer.toBinaryString(100) and toHexString(100)",
      value: 100,
      width: 8
    },
    code: {
      file: "FareParser",
      src: `public class FareParser {
    public static void main(String[] args) {
        int fare = Integer.parseInt("45");
        Integer boxedFare = Integer.valueOf("45");
        double balance = Double.parseDouble("250.75");
        long cardNo = Long.parseLong("9876543210");

        System.out.println("fare + 5 = " + (fare + 5));
        System.out.println("boxed fare doubled = " + (boxedFare.intValue() * 2));
        System.out.println("balance after ride = " + (balance - fare));
        System.out.println("card number = " + cardNo);
        System.out.println("int range: " + Integer.MIN_VALUE + " to " + Integer.MAX_VALUE);
        System.out.println("byte range: " + Byte.MIN_VALUE + " to " + Byte.MAX_VALUE);
        System.out.println("100 in binary = " + Integer.toBinaryString(100));
        System.out.println("100 in hex = " + Integer.toHexString(100));
        System.out.println("'1100100' base 2 = " + Integer.parseInt("1100100", 2));

        String[] typed = { "60", "sixty", "", "3000000000" };
        for (String t : typed) {
            try {
                System.out.println("parsed " + Integer.parseInt(t));
            } catch (NumberFormatException e) {
                System.out.println("bad input: " + e.getMessage());
            }
        }
    }
}`,
      output: `fare + 5 = 50
boxed fare doubled = 90
balance after ride = 205.75
card number = 9876543210
int range: -2147483648 to 2147483647
byte range: -128 to 127
100 in binary = 1100100
100 in hex = 64
'1100100' base 2 = 100
parsed 60
bad input: For input string: "sixty"
bad input: For input string: ""
bad input: For input string: "3000000000"`
    },
    behind: [
      ["Runtime", "parseInt walks the text one char at a time: result = result * 10 + digit, checking before each step that it will not overflow. That is how \"3000000000\" is rejected instead of wrapping around."],
      ["javac", "Integer.MAX_VALUE is a compile-time constant, so javac copies 2147483647 straight into your class file. No field is read at runtime."],
      ["Memory", "parseInt returns a 4-byte primitive in a stack slot. valueOf(\"45\") calls parseInt and then Integer.valueOf(int), which may return a cached object for -128 to 127."],
      ["Bytes", "100 is 0110 0100 in binary. Each group of 4 bits is one hex digit: 0110 = 6 and 0100 = 4, which is why toHexString gives 64."]
    ],
    rules: [
      "parseXxx returns a primitive; valueOf returns a wrapper object.",
      "Always catch NumberFormatException when parsing user or network text.",
      "parseInt does not trim: \" 45\" fails, so call trim() first.",
      "Use Long.parseLong for values beyond about 2.1 billion, like phone or card numbers."
    ],
    mistake: {
      bad: `int amount = Integer.parseInt(" 250 "); // crashes`,
      good: `int amount = Integer.parseInt(" 250 ".trim()); // 250`,
      why: "Spaces are not digits, so parseInt throws NumberFormatException. Text copied from forms often has invisible spaces at the ends."
    },
    tip: "If asked 'parseInt vs valueOf?', say parseInt returns int, valueOf returns Integer and uses the -128 to 127 cache. Then add that NumberFormatException is unchecked, so the compiler will not force you to catch it, but you should.",
    check: {
      q: "What does Integer.parseInt(\"ff\", 16) return?",
      options: ["255", "15", "Throws NumberFormatException", "0xff"],
      answer: 0,
      why: "With radix 16, f means 15, so ff = 15 x 16 + 15 = 255. Without the radix the same text would throw."
    }
  },
  {
    id: "autoboxing-basics",
    title: "Autoboxing and auto-unboxing",
    icon: "📦",
    hook: "At the café you hand over cash and the UPI app quietly converts it to a digital payment. Java similarly converts int to Integer and back without you writing a thing.",
    remember: "Autoboxing packs your lunch box automatically; unboxing opens it the moment you need the food.",
    explain: [
      "Autoboxing is Java automatically wrapping a primitive into its wrapper when an object is needed: Integer cups = 12; Auto-unboxing is the reverse: int today = cups; pulls the int back out.",
      "This is why list.add(45.5) works on a List<Double>, and why double first = list.get(0) needs no method call. Before Java 5 you had to write Double.valueOf and doubleValue() everywhere.",
      "It is a compile-time convenience, not magic. The compiler writes the valueOf and xxxValue() calls for you, so the objects and their costs still exist."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "today", type: "int", val: "12" },
        { name: "cups", type: "Integer", ref: "I" },
        { name: "grade", type: "Character", ref: "C" }
      ],
      heap: [
        { id: "I", type: "Integer", fields: [["value", 12]] },
        { id: "C", type: "Character", fields: [["value", "'A'"]] }
      ]
    },
    code: {
      file: "AutoBoxBasics",
      src: `import java.util.ArrayList;
import java.util.List;

public class AutoBoxBasics {
    public static void main(String[] args) {
        Integer cups = 12;
        int today = cups;
        System.out.println("cups = " + cups + ", today = " + today);

        List<Double> bills = new ArrayList<>();
        bills.add(45.5);
        bills.add(30.0);
        double first = bills.get(0);
        System.out.println("bills = " + bills + ", first = " + first);

        Character grade = 'A';
        char g = grade;
        Boolean paid = true;
        System.out.println("grade " + g + ", paid " + paid);

        Object anything = 7;
        Object pi = 3.14;
        System.out.println("7 boxed as: " + anything.getClass().getSimpleName());
        System.out.println("3.14 boxed as: " + pi.getClass().getSimpleName());
    }
}`,
      output: `cups = 12, today = 12
bills = [45.5, 30.0], first = 45.5
grade A, paid true
7 boxed as: Integer
3.14 boxed as: Double`
    },
    behind: [
      ["javac", "Integer cups = 12; compiles to bipush 12 then invokestatic Integer.valueOf(int). int today = cups; compiles to invokevirtual Integer.intValue(). Run javap -c AutoBoxBasics to see them."],
      ["javac", "bills.get(0) returns Object after erasure, so javac adds checkcast Double and then doubleValue(). Two hidden steps in one innocent line."],
      ["Memory", "today is 4 raw bytes on the stack. cups is only a reference; the 12 lives inside an Integer object on the heap."],
      ["Runtime", "Integer.valueOf(12) does not create a new object: 12 is in the built-in cache of -128 to 127, so a shared Integer is returned."]
    ],
    rules: [
      "Boxing happens on assignment, method calls, returns and adding to collections.",
      "Boxing never widens: Long x = 5; fails, write 5L.",
      "A literal like 7 boxes to Integer and 3.14 to Double, following the literal's type.",
      "Unboxing a null wrapper throws NullPointerException."
    ],
    mistake: {
      bad: `Long total = 0; // compile error`,
      good: `Long total = 0L;`,
      why: "0 is an int literal, and Java can box it only to Integer, not Long. It will not widen and box in the same step, so add the L."
    },
    tip: "In interviews, say 'autoboxing is syntactic sugar: javac inserts valueOf() and xxxValue() calls'. Offering to show it with javap -c is a great way to stand out.",
    check: {
      q: "Which line fails to compile?",
      options: ["Integer a = 5;", "Double d = 5;", "double e = 5;", "Object o = 5;"],
      answer: 1,
      why: "5 is an int. It can widen to double, or box to Integer (which is an Object), but it cannot box straight into a Double."
    }
  },
  {
    id: "autoboxing-methods",
    title: "Autoboxing and methods",
    icon: "🔁",
    hook: "Your teacher's marks app takes marks as Integer objects but you have a plain int 80. You just pass it and it works, because Java packs and unpacks at the method door.",
    remember: "At a method's door, a porter boxes or unboxes your value to match the parameter type.",
    explain: [
      "When a method expects Integer and you pass an int, Java boxes the argument. When it returns Integer and you store it in an int, Java unboxes the result. The same works the other way round.",
      "Inside the method you are holding a real object, so you can call methods on it, like getClass() or compareTo().",
      "Overloading has a twist: Java first tries to match a method WITHOUT boxing, even if that means widening int to long. Only if nothing fits does it try boxing. Old code keeps working exactly as before."
    ],
    visual: {
      type: "seq",
      actors: ["main", "addBonus(Integer)"],
      msgs: [
        ["main", "addBonus(Integer)", "Integer.valueOf(80)"],
        ["addBonus(Integer)", "addBonus(Integer)", "intValue() + 5"],
        ["addBonus(Integer)", "main", "Integer.valueOf(85)"],
        ["main", "main", "store or intValue()"]
      ]
    },
    code: {
      file: "BonusPoints",
      src: `public class BonusPoints {
    static Integer addBonus(Integer marks) {
        System.out.println("  addBonus received: " + marks.getClass().getSimpleName());
        return marks + 5;
    }

    static int half(int value) {
        return value / 2;
    }

    static String pick(long x) {
        return "long version";
    }

    static String pick(Integer x) {
        return "Integer version";
    }

    public static void main(String[] args) {
        int internal = 80;
        Integer withBonus = addBonus(internal);
        System.out.println("with bonus = " + withBonus);

        int plain = addBonus(40);
        System.out.println("plain int = " + plain);

        Integer boxed = 90;
        System.out.println("half of boxed 90 = " + half(boxed));

        Integer missing = null;
        try {
            half(missing);
        } catch (NullPointerException e) {
            System.out.println("half(null) failed: NullPointerException");
        }
        System.out.println("pick(5) chose the " + pick(5));
    }
}`,
      output: `  addBonus received: Integer
with bonus = 85
  addBonus received: Integer
plain int = 45
half of boxed 90 = 45
half(null) failed: NullPointerException
pick(5) chose the long version`
    },
    behind: [
      ["javac", "At the call addBonus(internal) javac inserts Integer.valueOf(internal). The method's bytecode signature is (Ljava/lang/Integer;)Ljava/lang/Integer; so it only ever sees references."],
      ["javac", "return marks + 5 becomes marks.intValue(), iconst_5, iadd, Integer.valueOf(...). Unbox, add, box again."],
      ["javac", "Overload choice runs in phases: phase 1 allows only widening (int to long), phase 2 allows boxing, phase 3 allows varargs. pick(long) wins in phase 1, so the Integer version is never considered."],
      ["Runtime", "half(missing) unboxes with missing.intValue() before the call. Calling a method on null throws NullPointerException at the caller's line, not inside half."]
    ],
    rules: [
      "Passing int to an Integer parameter boxes; passing Integer to int unboxes.",
      "Passing a null Integer to an int parameter throws NullPointerException.",
      "Overload resolution prefers widening over boxing, and boxing over varargs.",
      "Prefer primitive parameters unless null has a real meaning."
    ],
    mistake: {
      bad: `static int total(int a, int b) { return a + b; }
Integer bonus = map.get("Riya"); // may be null
total(80, bonus);`,
      good: `Integer bonus = map.get("Riya");
total(80, bonus == null ? 0 : bonus);`,
      why: "Map.get returns null for a missing key. Passing that into an int parameter unboxes null and crashes; supply a default first."
    },
    tip: "A classic puzzle: list.remove(1) on a List<Integer> removes the element at INDEX 1, because remove(int) matches without boxing. To remove the value 1 write list.remove(Integer.valueOf(1)). Knowing this shows you understand the overload phases.",
    check: {
      q: "With methods show(long x) and show(Integer x), which runs for show(10)?",
      options: ["show(long)", "show(Integer)", "Compile error: ambiguous", "Neither, it throws"],
      answer: 0,
      why: "Java first looks for a match without boxing. int widens to long, so show(long) is picked in the first phase and boxing is never tried."
    }
  },
  {
    id: "autoboxing-expressions",
    title: "Autoboxing in expressions",
    icon: "🧮",
    hook: "Your fitness band adds today's steps to a running total. If that total is an Integer instead of an int, every single step quietly creates a new object.",
    remember: "Integer in a loop is buying a new lunch box for every bite: unbox, add, rebox.",
    explain: [
      "You can use wrappers directly in maths: steps + more, total++, steps > more. Java unboxes the values, does the calculation on primitives, and boxes the result again if you store it in a wrapper.",
      "Because wrappers are immutable, total++ cannot change the existing Integer. It builds a brand new Integer and points total at it. The old object becomes garbage.",
      "That is fine once, but costly in a big loop: a Long sum that is updated a million times creates up to a million objects. And if a wrapper is null, the hidden unboxing throws NullPointerException."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📦", t: "steps + more", s: "two Integer objects" },
        { i: "🔓", t: "unbox", s: "intValue() on each" },
        { i: "➕", t: "iadd", s: "plain int maths on the CPU" },
        { i: "🎁", t: "rebox", s: "Integer.valueOf(6500)" },
        { i: "👉", t: "total", s: "now points to the new object" }
      ]
    },
    code: {
      file: "StepCounter",
      src: `public class StepCounter {
    public static void main(String[] args) {
        Integer steps = 4000;
        Integer more = 2500;
        Integer total = steps + more;
        System.out.println("total steps = " + total);

        total++;
        System.out.println("after one more step = " + total);

        Double avg = total / 2.0;
        System.out.println("average per half = " + avg);
        System.out.println("steps > more? " + (steps > more));

        Long sum = 0L;
        for (int i = 1; i <= 1000; i++) {
            sum += i;
        }
        System.out.println("sum 1..1000 = " + sum);

        Integer pending = null;
        try {
            int left = pending + 10;
            System.out.println(left);
        } catch (NullPointerException e) {
            System.out.println("null + 10 -> NullPointerException");
        }
    }
}`,
      output: `total steps = 6500
after one more step = 6501
average per half = 3250.5
steps > more? true
sum 1..1000 = 500500
null + 10 -> NullPointerException`
    },
    behind: [
      ["javac", "total++ is rewritten as total = Integer.valueOf(total.intValue() + 1). Three steps: unbox, add, box. The ++ never touches the old object."],
      ["GC", "sum += i in the loop allocates a new Long almost every round (only values up to 127 are cached). About a thousand short-lived objects for a simple sum; with a primitive long it would be zero."],
      ["JVM", "The JIT compiler can sometimes remove these boxes with escape analysis, but you cannot count on it. Primitives are always fast."],
      ["Runtime", "pending + 10 becomes pending.intValue() + 10. Calling intValue() on null throws NullPointerException before any adding happens."]
    ],
    rules: [
      "Arithmetic always runs on primitives; wrappers are unboxed first.",
      "Use primitive types for counters, sums and loop variables.",
      "Every update of a wrapper variable creates or fetches a different object.",
      "Check wrappers for null before using them in maths."
    ],
    mistake: {
      bad: `Long sum = 0L;
for (int i = 0; i < 1_000_000; i++) sum += i;`,
      good: `long sum = 0L;
for (int i = 0; i < 1_000_000; i++) sum += i;`,
      why: "One capital letter turns a tight loop into a million object allocations. The primitive version does the same maths in a CPU register."
    },
    tip: "If an interviewer shows a slow loop, look for a wrapper used as an accumulator, like Long sum. Spotting that one-letter performance bug is a well-known senior-level signal.",
    check: {
      q: "Integer x = 10; x++; What happens to the original Integer object holding 10?",
      options: ["Its value becomes 11", "It is unchanged; x now points to another Integer", "It is deleted immediately", "Compile error, ++ is not allowed on Integer"],
      answer: 1,
      why: "Integer is immutable. x++ unboxes, adds 1 and boxes a different Integer for 11; the object for 10 still exists (it is even cached)."
    }
  },
  {
    id: "boxing-boolean-character",
    title: "Boxed Boolean and Character in control flow",
    icon: "🚦",
    hook: "The hostel gate checks your ID card and how late it is. Even if those answers come as Boolean objects, if and while can use them directly.",
    remember: "if and while unwrap a Boolean like a toffee and use the true or false inside.",
    explain: [
      "if, while, do-while and the ternary ?: need a boolean. If you give them a Boolean object, Java unboxes it automatically with booleanValue().",
      "switch works on Character, Byte, Short and Integer objects too. The wrapper is unboxed to its primitive and the matching case runs, just as with a plain char.",
      "Even ++ works on a Character: Java unboxes, adds one to the char code, and boxes the next letter. The danger is the same as before: a null Boolean in an if throws NullPointerException."
    ],
    visual: {
      type: "fan",
      from: { i: "📦", t: "Boolean / Character", s: "unboxed automatically" },
      to: [
        { i: "❓", t: "if (hasIdCard)", s: "booleanValue()" },
        { i: "🔁", t: "while (waiting)", s: "checked every round" },
        { i: "🔀", t: "switch (block)", s: "charValue()" },
        { i: "⚖️", t: "cond ? a : b", s: "booleanValue()" }
      ]
    },
    code: {
      file: "HostelGate",
      src: `public class HostelGate {
    public static void main(String[] args) {
        Boolean hasIdCard = true;
        Boolean isLate = false;
        if (hasIdCard && !isLate) {
            System.out.println("Gate opens");
        }

        Character block = 'B';
        switch (block) {
            case 'A' -> System.out.println("Block A: first years");
            case 'B' -> System.out.println("Block B: second years");
            default -> System.out.println("Other block");
        }

        Boolean waiting = true;
        Integer tokens = 3;
        while (waiting) {
            System.out.println("serving token " + tokens);
            tokens--;
            waiting = tokens > 0;
        }

        Character next = block;
        next++;
        System.out.println("next block = " + next);
        String status = hasIdCard ? "verified" : "check ID";
        System.out.println("status: " + status);

        Boolean unknown = null;
        try {
            if (unknown) {
                System.out.println("never printed");
            }
        } catch (NullPointerException e) {
            System.out.println("if (null Boolean) -> NullPointerException");
        }
    }
}`,
      output: `Gate opens
Block B: second years
serving token 3
serving token 2
serving token 1
next block = C
status: verified
if (null Boolean) -> NullPointerException`
    },
    behind: [
      ["javac", "if (hasIdCard && !isLate) becomes hasIdCard.booleanValue() then ifeq, and isLate.booleanValue() then ifne. The conditional jump instructions only understand 0 and 1."],
      ["javac", "switch (block) first calls block.charValue(), then uses a lookupswitch or tableswitch on the char code (66 for 'B'), exactly like a primitive switch."],
      ["Runtime", "next++ is next = Character.valueOf((char) (next.charValue() + 1)). 'B' is 66, plus one is 67 which is 'C'."],
      ["Memory", "Boolean.valueOf always returns the shared TRUE or FALSE, and Character caches 0 to 127, so this program creates no new wrapper objects at all."]
    ],
    rules: [
      "if, while and ?: unbox a Boolean automatically.",
      "switch accepts Character, Byte, Short and Integer, unboxing them first.",
      "A null Boolean or Character in a condition or switch throws NullPointerException.",
      "Use Boolean.TRUE.equals(flag) when flag might be null."
    ],
    mistake: {
      bad: `Boolean optedIn = form.get("mess"); // might be null
if (optedIn) { addDinner(); }`,
      good: `Boolean optedIn = form.get("mess");
if (Boolean.TRUE.equals(optedIn)) { addDinner(); }`,
      why: "Unboxing a missing (null) value crashes. Boolean.TRUE.equals(x) is null-safe: it simply returns false for null."
    },
    tip: "When asked about three-valued logic (yes, no, unknown), say a Boolean can model it with null, but explain the unboxing risk and suggest an enum like Answer { YES, NO, UNKNOWN } for clarity.",
    check: {
      q: "Character c = 'y'; c++; What is c now?",
      options: ["'y'", "'z'", "Compile error", "122"],
      answer: 1,
      why: "c is unboxed to the char 'y' (121), increased to 122 which is 'z', then boxed back into a Character."
    }
  },
  {
    id: "integer-cache-trap",
    title: "The Integer cache trap",
    icon: "🪤",
    hook: "Two friends both scored 128 in the cricket match, yet your code says their scores are not equal. At 127 it worked fine. Welcome to the Integer cache.",
    remember: "== compares locker numbers, not contents; only -128 to 127 share the same cached lockers.",
    explain: [
      "== on objects checks whether two references point to the SAME object, not whether the values match. For wrappers you almost always want equals().",
      "Java keeps a ready-made Integer object for every value from -128 to 127. Autoboxing 127 twice returns the same cached object, so == happens to say true.",
      "128 is outside the cache, so each boxing creates a separate object and == says false. The code looked correct in small tests and fails with real data. Always use equals() or compare unboxed ints."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "a = 127", type: "Integer", ref: "cache[255]" },
        { name: "b = 127", type: "Integer", ref: "cache[255]" },
        { name: "c = 128", type: "Integer", ref: "#1" },
        { name: "d = 128", type: "Integer", ref: "#2" }
      ],
      heap: [
        { id: "cache[255]", type: "Integer (cached)", fields: [["value", 127]] },
        { id: "#1", type: "Integer (new)", fields: [["value", 128]] },
        { id: "#2", type: "Integer (new)", fields: [["value", 128]] }
      ]
    },
    code: {
      file: "CacheTrap",
      src: `public class CacheTrap {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println("127 == 127 ? " + (a == b));
        System.out.println("128 == 128 ? " + (c == d));
        System.out.println("128 equals 128 ? " + c.equals(d));
        System.out.println("128 intValue == ? " + (c.intValue() == d.intValue()));

        int raw = 128;
        System.out.println("Integer 128 == int 128 ? " + (c == raw));

        Integer e = -128, f = -128;
        System.out.println("-128 == -128 ? " + (e == f));

        Long big = 128L;
        System.out.println("Integer 128 equals Long 128 ? " + c.equals(big));
        System.out.println("Integer.compare(c, d) = " + Integer.compare(c, d));
    }
}`,
      output: `127 == 127 ? true
128 == 128 ? false
128 equals 128 ? true
128 intValue == ? true
Integer 128 == int 128 ? true
-128 == -128 ? true
Integer 128 equals Long 128 ? false
Integer.compare(c, d) = 0`
    },
    behind: [
      ["javac", "Integer a = 127 compiles to Integer.valueOf(127). Inside, valueOf checks if the value is between -128 and 127 and, if so, returns IntegerCache.cache[value + 128]; otherwise it does new Integer(value)."],
      ["ClassLoader", "The IntegerCache array of 256 objects is built once when Integer is first used. Its upper limit can be raised with the JVM flag -XX:AutoBoxCacheMax, so == results may even change between machines."],
      ["JVM", "c == d on two Integer references is if_acmpne: it compares addresses. But c == raw has one primitive side, so javac unboxes c and compares ints, giving true."],
      ["Runtime", "Integer.equals(Object) first checks the argument is an Integer, then compares values. A Long is a different class, so equals returns false even for the same number."]
    ],
    rules: [
      "Never compare wrapper objects with ==; use equals() or Objects.equals().",
      "Byte, Short, Integer, Long and Character cache small values; Float and Double never do.",
      "If one side of == is a primitive, the wrapper is unboxed and values are compared.",
      "equals() across different wrapper types (Integer vs Long) is always false."
    ],
    mistake: {
      bad: `if (scores.get(0) == scores.get(1)) {
    System.out.println("Tie!");
}`,
      good: `if (scores.get(0).equals(scores.get(1))) {
    System.out.println("Tie!");
}`,
      why: "Elements of a List<Integer> are objects. == works only by luck for -128 to 127 and silently fails for bigger scores."
    },
    tip: "This is one of the most asked Java puzzles. Answer: true for 127, false for 128, because Integer.valueOf caches -128 to 127. Then add the fix (equals) and that the cache size is tunable, and you have nailed it.",
    check: {
      q: "Integer x = 100, y = 100; Integer p = 1000, q = 1000; What is (x == y) + \" \" + (p == q)?",
      options: ["true true", "true false", "false false", "false true"],
      answer: 1,
      why: "100 is inside the -128 to 127 cache, so x and y share one object. 1000 is outside it, so p and q are two different objects."
    }
  }
];
