// Slide agenda: one slide per idea; `from` lists the portal concepts it covers ("N/id" points at another topic).
export default {
  0: [
    { icon: "💾", title: "The chip only reads numbers", idea: "A CPU understands nothing but numbers; letters, prices and even programs are stored as bits.", from: ["machine-code"],
      code: `System.out.println(Integer.toBinaryString(5));
System.out.println(Integer.toBinaryString('A'));
System.out.println(1 << 8);  // patterns in one byte
System.out.println(Integer.toHexString(0xCAFEBABE));`,
      out: "101\n1000001\n256\ncafebabe", mem: ["Bytes", "5 sits in 32 switches: 00000000 00000000 00000000 00000101. Only two are on."] },
    { icon: "🔧", title: "Assembly: numbers with name tags", idea: "Assembly gives each machine instruction a short name; the assembler swaps the names back to numbers.", from: ["assembly"] },
    { icon: "🚀", title: "High-level languages", idea: "One readable line in Java becomes several tiny steps for the chip; translators do that work for you.", from: ["high-level"],
      code: `int price = 60;
int qty = 3;
int total = price * qty;  // 1 line here, 4 bytecode steps below
System.out.println("Total: " + total);`,
      out: "Total: 180", mem: ["javac", "total = price * qty becomes iload, iload, imul, istore. The JIT later turns hot bytecode into real CPU instructions."] },
    { icon: "🏭", title: "Compiler, interpreter, JIT", idea: "A compiler translates everything first, an interpreter translates as it goes, and Java uses both plus a JIT.", from: ["translators"] },
    { icon: "🔍", title: "Reading bytecode", idea: "javap -c shows the bytecode: values are loaded onto a stack, worked on, then stored back into numbered slots.", from: ["read-bytecode", "bytecode-cheatsheet"] }
  ],
  1: [
    { icon: "🧠", title: "Why objects", idea: "Plain steps scatter data and logic; an object keeps a thing's data and its actions together.", from: ["two-paradigms"],
      code: `// steps: loose values, logic anywhere
double price = 60;
int qty = 2;
System.out.println(price * qty);

// objects: data travels with its behaviour
record MenuItem(String name, double price) {
    double priceFor(int q) { return price * q; }
}
System.out.println(new MenuItem("Masala Dosa", 60).priceFor(2));`,
      out: "120.0\n120.0", mem: ["Memory", "price and qty are two loose slots on the stack; the MenuItem is one object on the heap holding name and price together."] },
    { icon: "⚙️", title: "javac, bytecode and the JVM", idea: "javac translates your code once into bytecode; the JVM runs that bytecode on any machine.", from: ["how-java-runs"],
      code: `public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Campus Café!");
    }
}
// javac Hello.java  ->  Hello.class (bytecode)
// java Hello        ->  JVM loads, verifies, runs main`,
      run: false, out: "Hello, Campus Café!", mem: ["javac", "Hello.class starts with the bytes CA FE BA BE, then a constant pool and bytecode such as getstatic, ldc, invokevirtual."] },
    { icon: "🔤", title: "A program, word by word", idea: "Every program is made of the same small pieces: keywords, names, values, separators, blocks and comments.", from: ["first-program", "blocks", "whitespace-separators", "identifiers", "literals", "comments", "keywords"],
      code: `// a comment: javac ignores it
public class Cafe {  // keywords: public class
    public static void main(String[] args) {
        int tables = 12;  // name: tables, literal: 12
        String name = "Campus Café";  // ; ends a statement
        { int temp = 1; }  // block: temp lives only here
        System.out.println(name + ", " + tables + " tables");
    }
}`,
      run: false, out: "Campus Café, 12 tables", mem: ["javac", "javac first splits the file into tokens, drops comments and spaces, then checks that every name is used inside the block where it lives."] }
  ],
  2: [
    { icon: "🔢", title: "Primitive types are bits", idea: "Each type is a fixed number of switches; go past the top value and it wraps around.", from: ["integers", "floats", "characters", "booleans"], widget: "int",
      code: `byte b = 127;
b++;  // wraps to -128
long views = 9_000_000_000L;  // too big for int
double bill = 0.1 + 0.2;  // not exactly 0.3
char c = 'A';  // stored as 65
boolean open = true;
System.out.println(b + " " + bill + " " + (int) c + " " + open);`,
      out: "-128 0.30000000000000004 65 true", mem: ["Bytes", "byte is 8 bits, int 32, long 64, char 16. A double splits 64 bits into sign, exponent and fraction, so some decimals are never exact."] },
    { icon: "📦", title: "Variables, scope and lifetime", idea: "A variable is a named box; it exists only inside the block that declared it.", from: ["variables", "scope-lifetime"],
      code: `int total = 0;  // declare and initialise
for (int i = 1; i <= 3; i++) {  // i lives only in the loop
    int line = i * 60;  // a fresh line every pass
    total += line;
}
System.out.println(total);  // i and line are gone here`,
      out: "360", mem: ["Memory", "Every local gets a numbered slot in the method's stack frame; when its block ends, javac reuses that slot."] },
    { icon: "🔄", title: "Casting and promotion", idea: "Small types widen on their own; squeezing into a smaller type needs a cast and may lose data.", from: ["casting", "type-promotion"],
      code: `int qty = 3;
double price = qty * 49.5;  // int widened to double
int rounded = (int) 236.75;  // cast: the fraction is cut
byte a = 10, b = 20;
int sum = a + b;  // byte + byte becomes int
System.out.println(price + " " + rounded + " " + sum);`,
      out: "148.5 236 30", mem: ["JVM", "Widening is free; a narrowing cast becomes an instruction like d2i that simply drops the bits that do not fit."] },
    { icon: "🗃️", title: "Arrays: rows of boxes", idea: "An array is a numbered row of same-type boxes; a 2D array is an array of rows.", from: ["arrays-1d", "arrays-2d", "array-syntax-copy"],
      code: `String[] menu = {"Dosa", "Roll", "Coffee"};
int[] stock = new int[3];  // starts as 0, 0, 0
int[][] tables = new int[2][4];  // 2 rows of 4 seats
int[][] jagged = {{1}, {1, 2, 3}};  // rows can differ
int[] copy = java.util.Arrays.copyOf(stock, 5);
System.out.println(menu[2] + " " + tables[1].length);
System.out.println(jagged[1].length + " " + copy.length);`,
      out: "Coffee 4\n3 5", mem: ["Memory", "The variable holds only an address; the elements sit side by side in one heap block that also stores length."] },
    { icon: "🧵", title: "var and a first look at String", idea: "var lets javac work out the type; a String is an object holding text.", from: ["var-inference", "strings-first-look"],
      code: `var count = 5;  // javac infers int
var cafe = "Campus Café";  // javac infers String
String a = "Dosa";
String b = "Dosa";
System.out.println(cafe.length() + " " + cafe.toUpperCase());
System.out.println(a == b);  // true: one pooled object`,
      out: "11 CAMPUS CAFÉ\ntrue", mem: ["javac", "var vanishes after compiling: the bytecode holds a normal int or String. Equal string literals share one object in the string pool."] }
  ],
  3: [
    { icon: "➕", title: "Arithmetic and assignment", idea: "Integer division drops the fraction, % gives the remainder, ++ and += are shortcuts.", from: ["arithmetic", "compound-increment", "assignment"],
      code: `int total = 250, tables = 7;
System.out.println(total / tables);  // 35, fraction dropped
System.out.println(total % tables);  // 5, the remainder
int token = 101;
token++;  // 102
total += 25;  // total = total + 25
System.out.println(token + " " + total);`,
      out: "35\n5\n102 275", mem: ["JVM", "total / tables runs the idiv instruction, which throws the fraction away; token++ is one iinc instruction on the local slot."] },
    { icon: "⚖️", title: "Comparisons, logic and ? :", idea: "Comparisons give true or false; && and || stop early; ? : picks one of two values.", from: ["relational", "logical-short-circuit", "ternary"],
      code: `double total = 260;
boolean big = total >= 200;
boolean member = false;
if (member || big) System.out.println("Discount!");
String gift = total >= 250 ? "Free cookie" : "No cookie";
String note = null;  // && below stops before note.length()
if (note != null && note.length() > 0) System.out.println(note);
System.out.println(gift);`,
      out: "Discount!\nFree cookie", mem: ["JVM", "&& and || compile to jumps: when the left side already decides the answer, the right side's bytecode is skipped."] },
    { icon: "🔣", title: "Bitwise, shifts and precedence", idea: "Bitwise operators work on each binary digit; shifting left doubles, shifting right halves.", from: ["bitwise", "shifts", "precedence"], widget: "ops",
      code: `int a = 12, b = 10;  // 1100 and 1010
System.out.println(a & b);  // 1000 = 8
System.out.println(a | b);  // 1110 = 14
System.out.println(a ^ b);  // 0110 = 6
System.out.println(a << 1);  // 11000 = 24
System.out.println(-16 >> 2);  // -4, sign kept
System.out.println(2 + 3 * 4);  // * before +, so 14`,
      out: "8\n14\n6\n24\n-4\n14", mem: ["Bytes", "Each operator lines up the 32 bits and works column by column; >> copies the sign bit in, >>> fills with zeros."] },
    { icon: "🔀", title: "Choosing: if and switch", idea: "if checks conditions top to bottom; switch jumps straight to the matching case.", from: ["if-else", "switch"],
      code: `int total = 236;
if (total >= 250) {
    System.out.println("Cookie");
} else if (total >= 200) {
    System.out.println("Discount");
} else System.out.println("Thanks");
char pay = 'U';
switch (pay) {
    case 'U' -> System.out.println("UPI, no fee");
    case 'K' -> System.out.println("Card, Rs.5 fee");
    default -> System.out.println("Cash");
}`,
      out: "Discount\nUPI, no fee", mem: ["JVM", "if becomes compare and jump; a switch on close values becomes a tableswitch, one indexed jump instead of many compares."] },
    { icon: "🔁", title: "Every kind of loop", idea: "while checks first, do-while runs once first, for counts, for-each walks every item.", from: ["while-loop", "do-while", "for-loop", "for-each", "var-loops", "nested-loops"],
      code: `int n = 3;
while (n > 0) n--;  // check, then run
do { n++; } while (n < 2);  // run, then check
for (int i = 0; i < 2; i++)  // counted loop
    for (int j = 0; j < 2; j++)  // nested loop
        System.out.print(i + "" + j + " ");
for (var dish : new String[] {"Dosa", "Roll"})  // for-each
    System.out.print(dish + " ");
System.out.println(n);`,
      out: "00 01 10 11 Dosa Roll 2", mem: ["JVM", "Every loop compiles to the same shape: a condition check and a goto back to the top. for-each over an array is an index loop."] },
    { icon: "⏭️", title: "break, continue and return", idea: "break leaves the loop, continue skips to the next pass, return leaves the whole method.", from: ["break", "continue", "return"],
      code: `static int firstEmpty(int[] stock) {
    for (int i = 0; i < stock.length; i++) {
        if (stock[i] > 0) continue;  // skip items in stock
        return i;  // leave the method now
    }
    return -1;
}
System.out.println(firstEmpty(new int[] {5, 0, 2}));
outer:
for (int r = 0; r < 3; r++)
    for (int c = 0; c < 3; c++) if (c == 1) break outer;  // leaves both`,
      out: "1", mem: ["JVM", "break and continue are plain jumps; return pops the method's stack frame and hands the value back to the caller."] }
  ],
  4: [
    { icon: "🏗️", title: "Class, new and references", idea: "A class is the blueprint, new builds the object, the variable only holds its address.", from: ["class-fundamentals", "declaring-objects", "reference-assignment"],
      code: `class MenuItem {
    String name;
    double price;
}
MenuItem a = new MenuItem();  // object built on the heap
a.price = 25;
MenuItem b = a;  // copies the address, not the object
b.price = 30;
System.out.println(a.price);  // 30.0, same object`,
      out: "30.0", mem: ["Memory", "new reserves heap space, zeroes it and returns the address; a and b are two stack slots holding that same address."] },
    { icon: "📤", title: "Methods: inputs and outputs", idea: "Parameters carry values in, return carries one value out.", from: ["methods-return", "method-parameters", "stack-class"],
      code: `class Order {
    double subtotal;
    void add(double price, int qty) { subtotal += price * qty; }  // inputs
    double total() { return subtotal + subtotal * 0.05; }  // output
}
Order o = new Order();
o.add(60, 2);
o.add(25, 2);
System.out.println(o.total());`,
      out: "178.5", mem: ["Memory", "Each call pushes a frame holding this, price and qty; return leaves the value for the caller and the frame is popped."] },
    { icon: "🛠️", title: "Constructors", idea: "A constructor sets up a new object; write none and javac adds an empty one.", from: ["constructors", "parameterized-constructors"],
      code: `class MenuItem {
    String name = "Unnamed";
    double price;
    MenuItem(String n, double p) { name = n; price = p; }
}
class Table { int seats; }  // no constructor: javac adds Table()
var dosa = new MenuItem("Masala Dosa", 60);
var t = new Table();
System.out.println(dosa.name + " " + t.seats);`,
      out: "Masala Dosa 0", mem: ["JVM", "new zeroes every field, runs the field initialisers, then your constructor body. That is why seats is 0, not garbage."] },
    { icon: "👉", title: "this and hidden names", idea: "A parameter with the field's name hides the field; this.name means the field.", from: ["this-keyword", "variable-hiding"],
      code: `class Customer {
    String name;
    Customer(String name) { name = name; }  // bug: field stays null
    void rename(String name) { this.name = name; }  // the field
}
var c = new Customer("Aarav");
System.out.println(c.name);
c.rename("Diya");
System.out.println(c.name);`,
      out: "null\nDiya", mem: ["Memory", "this is a hidden first parameter in local slot 0 holding the object's address; this.name writes to the heap, plain name to the stack."] },
    { icon: "🧹", title: "Garbage collection", idea: "Objects nobody can reach are cleaned up for you; Java has no delete.", from: ["garbage-collection"],
      code: `var order = new StringBuilder("order 101");  // reachable
order = new StringBuilder("order 102");  // 101 is now unreachable
order = null;  // 102 too
System.gc();  // only a request
System.out.println(order);`,
      out: "null", mem: ["GC", "The collector starts from live references on stacks and in statics, marks what it can reach, and frees everything else."] }
  ],
  5: [
    { icon: "🎛️", title: "Overloading", idea: "Same name, different parameter lists; javac picks the one that fits.", from: ["method-overloading", "constructor-overloading"],
      code: `class Bill {
    static double tax(double amt) { return amt * 5 / 100; }
    static double tax(double amt, double pct) { return amt * pct / 100; }
    String who;
    Bill() { this("Guest"); }  // reuse the other constructor
    Bill(String who) { this.who = who; }
}
System.out.println(Bill.tax(200) + " " + Bill.tax(200, 12));
System.out.println(new Bill().who);`,
      out: "10.0 24.0\nGuest", mem: ["javac", "The choice is made at compile time: javac writes the exact signature, such as tax(D)D, into the bytecode."] },
    { icon: "📨", title: "Passing and returning objects", idea: "Java always passes a copy; for an object, that copy is its address.", from: ["objects-as-parameters", "pass-by-value", "returning-objects"],
      code: `class Cup { int ml = 200; }
static void refill(Cup c) { c.ml = 250; }  // changes the shared object
static void swap(Cup c) { c = new Cup(); }  // changes only the local copy
static Cup large() { Cup c = new Cup(); c.ml = 400; return c; }
Cup mine = new Cup();
refill(mine);
swap(mine);
System.out.println(mine.ml + " " + large().ml);`,
      out: "250 400", mem: ["Memory", "Both frames hold the same address, so refill changes the one heap object; swap only overwrites its own copy of the address."] },
    { icon: "🪞", title: "Recursion", idea: "A method that calls itself on a smaller problem until it hits a base case.", from: ["recursion"],
      code: `static int fact(int n) {
    if (n <= 1) return 1;  // base case stops the calls
    return n * fact(n - 1);  // each call waits for the next
}
System.out.println(fact(5));`,
      out: "120", mem: ["Memory", "Each call pushes a new frame with its own n; with no base case the stack fills up and you get StackOverflowError."] },
    { icon: "🔒", title: "Access control is encapsulation", idea: "Hide the data with private; let methods be the only door, and check at the door.", from: ["access-control", "1/encapsulation"],
      code: `class Wallet {
    private double balance;  // hidden from outside
    public void topUp(double amt) { balance += amt; }
    public void pay(double amt) {
        if (amt > 0 && amt <= balance) balance -= amt;  // the door checks
    }
    public double balance() { return balance; }
}
var w = new Wallet(); w.topUp(300); w.pay(-50); w.pay(120);
System.out.println(w.balance());`,
      out: "180.0", mem: ["javac", "private is enforced by javac and again by the JVM verifier: w.balance = 0 from outside does not even compile."] },
    { icon: "📌", title: "static and final", idea: "static means one copy for the whole class; final means it can be set only once.", from: ["static-keyword", "final-keyword"],
      code: `class Order {
    static int next = 101;  // one shared counter
    static final double GST = 0.05;  // a constant
    final int token;  // set once per object
    Order() { token = next++; }
}
var a = new Order();
var b = new Order();
System.out.println(a.token + " " + b.token + " " + Order.next);`,
      out: "101 102 103", mem: ["Memory", "static fields live once, with the class; each object carries only its own fields, like token."] },
    { icon: "🪆", title: "Nested and inner classes", idea: "A class inside a class: inner ones belong to an outer object, static ones do not.", from: ["nested-inner-classes"],
      code: `class Cafe {
    int served;
    class Counter { void serve() { served++; } }  // inner: needs a Cafe
    static class Menu { String[] items = {"Dosa", "Tea"}; }  // standalone
}
var cafe = new Cafe();
Cafe.Counter c = cafe.new Counter();
c.serve(); c.serve();
System.out.println(cafe.served + " " + new Cafe.Menu().items.length);`,
      out: "2 2", mem: ["javac", "Each nested class becomes its own file, Cafe$Counter.class; the inner one gets a hidden field pointing at its Cafe."] },
    { icon: "🎒", title: "Varargs, arrays of objects, args", idea: "double... takes any number of values; an array of objects starts as nulls.", from: ["varargs", "arrays-revisited", "command-line-args"],
      code: `static double sum(double... prices) {  // prices is a double[]
    double s = 0;
    for (double p : prices) s += p;
    return s;
}
System.out.println(sum() + " " + sum(60, 80, 25));
String[] dishes = new String[3];  // 3 null slots, no Strings yet
System.out.println(dishes.length + " " + dishes[0]);
// java Cafe Aarav 2  gives main  args = {"Aarav", "2"}`,
      out: "0.0 165.0\n3 null", mem: ["javac", "sum(60, 80, 25) is rewritten as sum(new double[] {60, 80, 25}); main's args arrive the same way, as a String[]."] }
  ],
  6: [
    { icon: "🌳", title: "extends: the is-a family", idea: "A child class gets everything the parent has and adds its own.", from: ["inheritance-basics", "member-access", "superclass-reference", "1/inheritance"],
      code: `class MenuItem {
    String name;
    private int stock = 5;  // inherited, but hidden
    MenuItem(String n) { name = n; }
}
class Beverage extends MenuItem {  // a Beverage is a MenuItem
    String size = "M";
    Beverage(String n) { super(n); }
}
MenuItem m = new Beverage("Filter Coffee");  // parent type, child object
System.out.println(m.name + " " + (m instanceof Beverage));`,
      out: "Filter Coffee true", mem: ["Memory", "One heap object holds the parent's fields followed by the child's; stock is there, but only MenuItem's own code can touch it."] },
    { icon: "⬆️", title: "super and constructor order", idea: "Constructors run from the top of the family down; super reaches the parent.", from: ["super-constructor", "super-member", "multilevel", "constructor-order"],
      code: `class A { A() { System.out.println("A"); } String hi() { return "A.hi"; } }
class B extends A { B() { System.out.println("B"); } }
class C extends B {
    C() { super(); System.out.println("C"); }  // super() always runs first
    String hi() { return "C + " + super.hi(); }  // the parent's version
}
System.out.println(new C().hi());`,
      out: "A\nB\nC\nC + A.hi", mem: ["JVM", "Every constructor begins with a super(...) call, so the chain runs Object, then A, B and C."] },
    { icon: "🎭", title: "Overriding is polymorphism", idea: "One call, many behaviours: the real object decides which method runs.", from: ["overriding", "dynamic-dispatch", "why-overriding", "1/polymorphism"],
      code: `class Item { double price() { return 60; } }
class Coffee extends Item { @Override double price() { return 25; } }
class Shake extends Item { @Override double price() { return 70; } }
Item[] order = { new Item(), new Coffee(), new Shake() };
double total = 0;
for (Item i : order) total += i.price();  // chosen at run time
System.out.println(total);`,
      out: "155.0", mem: ["JVM", "i.price() compiles to invokevirtual; at run time the JVM looks in the real object's method table and calls that version."] },
    { icon: "🧩", title: "Abstract classes are abstraction", idea: "Say what must be done, leave how to each child; nobody can create the abstract parent.", from: ["abstract-classes", "1/abstraction"],
      code: `abstract class Payment {
    abstract double fee(double amt);  // no body
    double pay(double amt) { return amt + fee(amt); }  // shared logic
}
class Card extends Payment { double fee(double a) { return 5; } }
class Upi extends Payment { double fee(double a) { return 0; } }
Payment p = new Card();  // new Payment() will not compile
System.out.println(p.pay(236.25) + " " + new Upi().pay(236.25));`,
      out: "241.25 236.25", mem: ["JVM", "The class file is flagged ACC_ABSTRACT, so the JVM refuses to create it; a Card object still carries Payment's code."] },
    { icon: "🧱", title: "final, var and the Object class", idea: "final stops extending or overriding; every class quietly extends Object.", from: ["final-inheritance", "var-inheritance", "object-class"],
      code: `final class Token { }  // nobody can extend Token
class Dish {
    String name = "Dosa";
    @Override public String toString() { return "Dish " + name; }
    final String label() { return name; }  // children cannot override
}
Object o = new Dish();  // every class is an Object
var d = new Dish();  // var is Dish, not Object
System.out.println(o + " " + o.equals(d) + " " + d.label());`,
      out: "Dish Dosa false Dosa", mem: ["JVM", "Object is the root, so every object has toString, equals and hashCode in its method table; equals compares addresses unless overridden."] }
  ],
  7: [
    { icon: "📁", title: "Packages and import", idea: "A package is a folder of classes; import lets you use short names.", from: ["defining-packages", "classpath", "package-access", "importing"],
      code: `// file: cafe/menu/MenuItem.java
package cafe.menu;
public class MenuItem { String code; }  // no modifier: package only

// file: app/Main.java
package app;
import cafe.menu.MenuItem;  // or cafe.menu.*
// javac -d out cafe/menu/MenuItem.java app/Main.java
// java -cp out app.Main`,
      run: false, mem: ["ClassLoader", "The package name becomes a folder path; the class loader searches every classpath entry for cafe/menu/MenuItem.class."] },
    { icon: "🔌", title: "Interfaces: a contract", idea: "An interface lists what a class can do; any class that signs it must provide it.", from: ["defining-interfaces", "implementing-interfaces", "interface-references", "partial-implementation", "interface-constants"],
      code: `interface Payment {
    double MIN = 1;  // public static final
    double fee(double amt);  // public abstract
}
class Upi implements Payment { public double fee(double a) { return 0; } }
class Card implements Payment { public double fee(double a) { return 5; } }
abstract class Wallet implements Payment { }  // may leave fee() for later
Payment p = new Card();  // interface reference
System.out.println(p.fee(236.25) + " " + Payment.MIN);`,
      out: "5.0 1.0", mem: ["JVM", "p.fee() compiles to invokeinterface; the JVM finds fee in the real object's class at run time."] },
    { icon: "🌲", title: "Extending and nesting interfaces", idea: "An interface can extend others; a class then owes every method in the chain.", from: ["extending-interfaces", "nested-interfaces"],
      code: `interface Payable { double fee(double a); }
interface Refundable extends Payable { double refund(double a); }
class Card implements Refundable {
    public double fee(double a) { return 5; }
    public double refund(double a) { return a - 5; }
    interface Receipt { String print(); }  // nested interface
}
Payable p = new Card();
System.out.println(p.fee(100) + " " + ((Refundable) p).refund(100));`,
      out: "5.0 95.0", mem: ["javac", "javac checks that Card implements every abstract method of the whole chain; Card.Receipt compiles to Card$Receipt.class."] },
    { icon: "🧰", title: "default, static and private methods", idea: "Interfaces can ship code: default for every class, static as helpers, private to share inside.", from: ["default-methods", "default-conflicts", "static-interface-methods", "private-interface-methods"],
      code: `interface Payment {
    double fee(double a);
    default double total(double a) { return a + fee(a); }
    static double gst(double a) { return pct(a, 5); }
    private static double pct(double a, double p) { return a * p / 100; }
}
interface Loyalty { default double total(double a) { return a * 0.9; } }
class Card implements Payment, Loyalty {
    public double fee(double a) { return 5; }
    public double total(double a) { return Payment.super.total(a); }
}
System.out.println(new Card().total(236.25) + " " + Payment.gst(200));`,
      out: "241.25 10.0", mem: ["JVM", "A default method lives only in the interface; the JVM uses it when the class has no version. Two clashing defaults must be settled by hand."] }
  ],
  8: [
    { icon: "💥", title: "What an exception is", idea: "When something goes wrong, Java throws an object; unchecked ones are bugs, checked ones must be handled.", from: ["exception-fundamentals", "exception-types", "uncaught-exceptions", "built-in-exceptions"],
      code: `int[] stock = {5, 3};
// unchecked: ArrayIndexOutOfBounds, Arithmetic, NullPointer
// checked: IOException and friends, javac makes you handle them
System.out.println(stock[2]);  // nobody catches it: the program stops`,
      run: false, out: "Exception in thread \"main\" java.lang.ArrayIndexOutOfBoundsException:\n    Index 2 out of bounds for length 2\n    at Cafe.main(Cafe.java:4)", mem: ["JVM", "The JVM builds an exception object, then pops frames looking for a matching catch; with none, the default handler prints the trace and ends the thread."] },
    { icon: "🪤", title: "try and catch", idea: "Put risky code in try; catch the problem and keep the program running.", from: ["try-catch", "exception-description", "multiple-catch", "nested-try"],
      code: `String[] qty = {"2", "two"};
for (String q : qty) {
    try {
        int n = Integer.parseInt(q);
        System.out.println(120 / (n - 2));
    } catch (ArithmeticException | NumberFormatException e) {
        System.out.println("Skipped: " + e.getMessage());
    }
}`,
      out: "Skipped: / by zero\nSkipped: For input string: \"two\"", mem: ["JVM", "javac writes an exception table (from, to, handler, type); on a throw the JVM scans it, so the normal path costs nothing extra."] },
    { icon: "🧯", title: "throw, throws and finally", idea: "throw raises a problem, throws warns callers, finally always runs, try-with-resources closes for you.", from: ["throw", "throws", "finally", "try-with-resources"],
      code: `static void order(int qty) throws Exception {  // warns callers
    if (qty <= 0) throw new IllegalArgumentException("qty " + qty);
}
try (var sc = new java.util.Scanner("3")) {  // closed automatically
    order(sc.nextInt());
    order(0);
} catch (Exception e) {
    System.out.println("Caught " + e.getMessage());
} finally {
    System.out.println("Kitchen notified");  // always runs
}`,
      out: "Caught qty 0\nKitchen notified", mem: ["javac", "try-with-resources is rewritten into a finally that calls close(); the finally code is copied onto every exit path."] },
    { icon: "🧾", title: "Your own and chained exceptions", idea: "Extend Exception to name your own problem; pass the original as the cause.", from: ["custom-exceptions", "chained-exceptions"],
      code: `class OutOfStockException extends Exception {
    OutOfStockException(String m, Throwable cause) { super(m, cause); }
}
try {
    try { throw new ArithmeticException("stock -1"); }
    catch (ArithmeticException e) {
        throw new OutOfStockException("Mango Shake", e);  // keep the cause
    }
} catch (OutOfStockException e) {
    System.out.println(e.getMessage() + " <- " + e.getCause().getMessage());
}`,
      out: "Mango Shake <- stock -1", mem: ["Memory", "An exception is an ordinary heap object: a message, a stack trace array and a cause reference linking one failure to the next."] }
  ],
  9: [
    { icon: "🧵", title: "Threads and their states", idea: "A thread is a separate worker; every program starts with one called main.", from: ["thread-model", "main-thread", "thread-states"],
      code: `Thread t = Thread.currentThread();
System.out.println(t.getName());  // main
Thread cook = new Thread(() -> { });
System.out.println(cook.getState());  // NEW
cook.start();
cook.join();
System.out.println(cook.getState());  // TERMINATED`,
      out: "main\nNEW\nTERMINATED", mem: ["Threads", "Each thread gets its own stack of frames; all threads share one heap. The OS decides which thread runs on which core."] },
    { icon: "🏃", title: "Creating threads: start, not run", idea: "Give a Runnable to a Thread (or extend Thread), then call start().", from: ["implementing-runnable", "extending-thread", "choosing-approach", "start-vs-run", "multiple-threads"],
      code: `class Cook implements Runnable {  // preferred: can still extend
    public void run() {
        System.out.println("cook on " + Thread.currentThread().getName());
    }
}
class Barista extends Thread {  // simpler, uses up extends
    public void run() { System.out.println("brew on " + getName()); }
}
new Thread(new Cook(), "kitchen").start();  // new thread
new Barista().start();  // new thread
new Cook().run();  // plain call on main`,
      nd: true, out: "cook on main\ncook on kitchen\nbrew on Thread-0", mem: ["Threads", "start() asks the OS for a new thread with its own stack, which then calls run(). Calling run() yourself is an ordinary call."] },
    { icon: "⏳", title: "join, isAlive and priority", idea: "join waits for a thread to finish; priority is only a hint.", from: ["isalive-join", "thread-priorities"],
      code: `Thread chef = new Thread(() -> System.out.println("Dosa ready"));
chef.setPriority(Thread.MAX_PRIORITY);  // a hint, not a promise
chef.start();
chef.join();  // main waits here
System.out.println("alive? " + chef.isAlive() + ", serve it");`,
      out: "Dosa ready\nalive? false, serve it", mem: ["Threads", "join() parks the calling thread until the other one ends; the priority is passed to the OS scheduler, which may ignore it."] },
    { icon: "🔐", title: "synchronized", idea: "When threads share data, let only one change it at a time.", from: ["synchronization"],
      code: `class Counter {
    int sold;
    synchronized void sell() { sold++; }  // one thread at a time
}
Counter c = new Counter();
Runnable r = () -> { for (int i = 0; i < 10000; i++) c.sell(); };
Thread a = new Thread(r), b = new Thread(r);
a.start(); b.start(); a.join(); b.join();
System.out.println(c.sold);  // always 20000`,
      out: "20000", mem: ["JVM", "sold++ is read, add, write: three steps that can interleave. synchronized takes the object's monitor lock first."] },
    { icon: "📣", title: "wait and notify", idea: "One thread waits for a signal; another sends it when the work is ready.", from: ["wait-notify"],
      code: `class Hatch {
    String dish;
    synchronized void put(String d) { dish = d; notify(); }  // wake waiter
    synchronized String take() throws InterruptedException {
        while (dish == null) wait();  // release lock, sleep
        return dish;
    }
}
Hatch h = new Hatch();
new Thread(() -> h.put("Masala Dosa")).start();
System.out.println("Serving " + h.take());`,
      out: "Serving Masala Dosa", mem: ["Threads", "wait() releases the lock and parks the thread in the object's wait set; notify() wakes one so it can take the lock again."] }
  ],
  10: [
    { icon: "🏷️", title: "Enums", idea: "A fixed set of named constants; each one is a full object with fields.", from: ["enum-basics", "values-valueof", "enum-class-type", "enum-inherits-enum"],
      code: `enum Size {
    S(0), M(10), L(20);  // three objects, made once
    final int extra;
    Size(int extra) { this.extra = extra; }
}
for (Size s : Size.values()) System.out.print(s + "+" + s.extra + " ");
Size big = Size.valueOf("L");
System.out.println(big.ordinal() + " " + (big == Size.L));`,
      out: "S+0 M+10 L+20 2 true", mem: ["javac", "An enum becomes a final class extending Enum, with one static final field per constant, created once when the class loads."] },
    { icon: "🎁", title: "Wrapper classes", idea: "Each primitive has an object twin with handy helpers like parseInt.", from: ["wrappers-overview", "character-wrapper", "boolean-wrapper", "numeric-wrappers"],
      code: `int qty = Integer.parseInt("3");  // text to number
double price = Double.parseDouble("60.5");
Integer boxed = Integer.valueOf(qty);  // an int inside an object
boolean digit = Character.isDigit('7');
System.out.println(digit + " " + Character.toUpperCase('a'));
System.out.println(Boolean.parseBoolean("TRUE") + " " + Integer.MAX_VALUE);
System.out.println(Integer.toBinaryString(boxed) + " " + price * qty);`,
      out: "true A\ntrue 2147483647\n11 181.5", mem: ["Memory", "An int is 4 bytes in a stack slot; an Integer is a heap object of about 16 bytes: a header plus that int."] },
    { icon: "📦", title: "Autoboxing and the cache trap", idea: "Java wraps and unwraps for you; but == on wrappers compares addresses.", from: ["autoboxing-basics", "autoboxing-methods", "autoboxing-expressions", "boxing-boolean-character", "integer-cache-trap"],
      code: `Integer a = 100, b = 100;  // boxed by Integer.valueOf
Integer c = 1000, d = 1000;
System.out.println(a == b);  // true: -128 to 127 are cached
System.out.println(c == d);  // false: two objects
System.out.println(c.equals(d));  // true: compare values
var list = new java.util.ArrayList<Integer>();
list.add(5);  // 5 boxed to fit the list
System.out.println(c + d + list.get(0));  // unboxed to add`,
      out: "true\nfalse\ntrue\n2005", mem: ["javac", "javac quietly inserts Integer.valueOf(...) to box and .intValue() to unbox; == on two Integers compares addresses."] }
  ],
  11: [
    { icon: "🧺", title: "Generics: a typed tray", idea: "Write the class once with a type slot T; javac checks every use.", from: ["what-are-generics", "simple-generic-class", "reference-types-only", "generics-type-safety", "general-form"],
      code: `class Tray<T> {  // T is filled in by the user
    private T item;
    void put(T x) { item = x; }
    T take() { return item; }
}
Tray<String> t = new Tray<>();
t.put("Masala Dosa");  // t.put(42) will not compile
String s = t.take();  // no cast needed
Tray<Integer> n = new Tray<>();  // objects only: not Tray<int>
System.out.println(s);`,
      out: "Masala Dosa", mem: ["javac", "javac checks every T, then erases it: the bytecode stores Object and inserts the cast for you (type erasure)."] },
    { icon: "🔗", title: "Two type parameters and bounds", idea: "Use several slots like <K, V>; limit a slot with extends.", from: ["two-type-parameters", "bounded-types"],
      code: `class Pair<K, V> {
    final K key; final V value;
    Pair(K k, V v) { key = k; value = v; }
}
class Bill<T extends Number> {  // numbers only
    T amt; Bill(T a) { amt = a; }
    double gst() { return amt.doubleValue() * 5 / 100; }  // Number's method
}
var p = new Pair<>("Dosa", 60);
System.out.println(p.key + " " + p.value + " " + new Bill<>(200).gst());`,
      out: "Dosa 60 10.0", mem: ["javac", "With a bound, T erases to Number instead of Object, which is why doubleValue() can be called on it."] },
    { icon: "🃏", title: "Generic methods, wildcards, limits", idea: "A single method can be generic; ? accepts a family of types.", from: ["generic-methods-wildcards", "generics-limits"],
      code: `static <T> T first(T[] arr) { return arr[0]; }  // generic method
static double total(java.util.List<? extends Number> xs) {  // any numbers
    double s = 0;
    for (Number n : xs) s += n.doubleValue();
    return s;
}
System.out.println(first(new String[] {"Dosa", "Roll"}));
System.out.println(total(java.util.List.of(60, 80.5, 25)));
// not allowed: new T(), new T[3], static T field, T = int`,
      out: "Dosa\n165.5", mem: ["javac", "After erasure there is no T at run time, so new T() and instanceof List<String> cannot work."] }
  ]
};
