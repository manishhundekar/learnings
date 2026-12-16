// X-ray programs: memory and bytecode spotlight per topic. Code lives in tNN/<file>.java.
export default {
  1: {
    file: "Hello",
    title: "Strings and the Stack",
    focus: ["string pool", "stack frame", "args array", "invokevirtual println"],
    output: `Welcome to Campus Cafe
Args received: 0
Same pooled literal? true
`,
    nondeterministic: false,
    beats: {
      "3": "main's frame is on the stack; ldc loads \"Campus Cafe\" from the string pool into slot cafe.",
      "4": "Concatenation builds a NEW heap String via invokedynamic makeConcatWithConstants; greeting points to it.",
      "5": "getstatic System.out, then invokevirtual println prints the greeting.",
      "6": "arraylength reads args.length, which is 0 because no arguments were passed.",
      "7": "Same literal again: ldc returns the SAME pooled String object, no new allocation.",
      "8": "if_acmpne compares two references; both point to one pooled object, so true.",
      "9": "return pops main's frame; the stack is empty and the program ends."
    }
  },
  2: {
    file: "Primitives",
    title: "Primitive Boxes in Memory",
    focus: ["primitive slots", "long/double 2 slots", "int[] on heap", "narrowing cast", "byte overflow"],
    output: `Open true, 12 tables, 480 seats
Orders 125000, rating 4.5, coffee 25.0
Stock of item 1: 2
(int) 7.9 = 7, (byte) 130 = -126
60 / 8.0 = 7.5, 'B' + 1 = 67
`,
    nondeterministic: false,
    beats: {
      "3": "Primitives live directly in main's frame slots; bipush 12 stores a byte (-128 to 127).",
      "4": "sipush 480 stores a short; too big for a byte but fits 16 bits.",
      "5": "bipush 60 into an int slot, the everyday 32-bit whole number.",
      "6": "ldc2_w loads a long; long and double take TWO local slots each.",
      "7": "ldc loads a 32-bit float 4.5f into its slot.",
      "8": "ldc2_w loads the 64-bit double 25.0, using two slots.",
      "9": "A char is a 16-bit number: 'B' is stored as 66.",
      "10": "boolean true is stored as int 1 in the frame; iconst_1.",
      "11": "newarray int creates a 3-slot array object on the heap; stock holds its reference.",
      "12": "iaload reads stock[1], isub subtracts 1, iastore writes 2 back into the heap array.",
      "13": "The compiler folds (int) 7.9 to 7; the fraction is simply dropped.",
      "14": "(byte) 130 keeps only the low 8 bits, wrapping around to -126.",
      "15": "i2d widens dosaPrice to double before ddiv: 60 / 8.0 = 7.5.",
      "16": "char promoted to int for addition: 66 + 1 = 67.",
      "17": "Concatenation turns boolean, byte and short into text for println.",
      "18": "long, float and double are converted to text; 125_000L prints without underscores.",
      "19": "Reads stock[1] from the heap array: the updated value 2.",
      "20": "Prints the cast results 7 and -126.",
      "21": "Prints 7.5 and 67, showing promotion results.",
      "22": "return pops the frame; every primitive slot disappears with it."
    }
  },
  3: {
    file: "Loops",
    title: "Loops and Branch Jumps",
    focus: ["if_icmpge jump", "short-circuit &&", "iinc", "i++ vs ++i"],
    output: `Line 0: even plates 2
Line 1: odd or empty
Line 2: odd or empty
Line 3: even plates 2
plates=5 token=7 before=5 after=7
`,
    nondeterministic: false,
    beats: {
      "3": "newarray creates {2, 1, 0, 2} on the heap; qty holds the reference.",
      "4": "iconst_0 stores 0 in the plates slot.",
      "5": "Loop test: if_icmpge jumps out when i reaches qty.length; i++ is iinc.",
      "6": "&& short-circuits: when qty[i] > 0 is false, the % check never runs.",
      "7": "Even, non-zero quantity: this branch prints and then jumps past else.",
      "9": "Odd or zero quantity lands here via the conditional jump.",
      "11": "plates += qty[i] loads, adds and stores back into the local slot.",
      "13": "token slot gets 5.",
      "14": "token++: copy 5 into before FIRST, then iinc bumps token to 6.",
      "15": "++token: iinc bumps token to 7 FIRST, then after copies 7.",
      "16": "Concatenation reads four int slots: plates 5, token 7, before 5, after 7.",
      "17": "return pops main's frame."
    }
  },
  4: {
    file: "References",
    title: "Two References, One Object",
    focus: ["new + invokespecial", "heap objects", "shared reference", "null", "garbage collection"],
    output: `Masala Dosa now Rs.55.0
Same object? true
special still sees Masala Dosa
Dosa object unreachable now; coffee is Rs.25.0
`,
    nondeterministic: false,
    beats: {
      "3": "new allocates a MenuItem on the heap, dup, then invokespecial runs the constructor.",
      "4": "A second, separate MenuItem object for Filter Coffee.",
      "5": "aload/astore copies the reference only; special and dosa now point to ONE object.",
      "6": "putfield writes 55 into the shared object's price field.",
      "7": "Reading through dosa shows 55.0: same object, change is visible.",
      "8": "if_acmpne compares addresses: dosa == special is true.",
      "9": "aconst_null clears dosa; the object survives because special still points to it.",
      "10": "special.name still reads Masala Dosa from the heap object.",
      "11": "Last reference cleared; the Masala Dosa object is now unreachable, eligible for GC.",
      "12": "coffee is untouched; getfield reads 25.0 from its own object.",
      "13": "return pops main's frame; coffee's object also becomes unreachable.",
      "20": "Constructor frame pushed; this points to the new object; Object's constructor runs first.",
      "21": "putfield stores the name reference into this object's name field.",
      "22": "putfield stores the price into the double field.",
      "23": "Constructor frame pops; the new reference returns to main's slot."
    }
  },
  5: {
    file: "Recursion",
    title: "Frames Push and Pop",
    focus: ["call stack", "recursion", "return values", "pass-by-value", "object reference copy"],
    output: `4 plates can be served in 24 orders
amount = 100, bill.total = 110
`,
    nondeterministic: false,
    beats: {
      "3": "Each factorial call gets its own frame with its own n; checks the base case.",
      "4": "Base case n = 1: ireturn hands 1 back and this frame pops.",
      "6": "n * factorial(n - 1) waits: a NEW frame is pushed before multiplying.",
      "10": "amount here is a COPY; changing it never touches main's amount.",
      "11": "bill is a copied reference to the SAME heap object; putfield changes it for everyone.",
      "12": "addTip's frame pops; its amount copy vanishes.",
      "15": "invokestatic factorial(4): frames for 4, 3, 2, 1 stack up, then unwind to 24.",
      "16": "Prints 24 after all recursive frames have popped.",
      "17": "main's amount slot holds 100.",
      "18": "new Bill on the heap; field initializer sets total to 100.",
      "19": "Java passes values: a copy of 100 and a copy of the reference.",
      "20": "amount is still 100, but bill.total became 110 through the shared object.",
      "21": "return pops main's frame.",
      "24": "Bill's default constructor runs; Object's constructor is called first.",
      "25": "Field initializer writes 100 into the new object's total."
    }
  },
  6: {
    file: "Dispatch",
    title: "Dynamic Dispatch in Action",
    focus: ["upcasting", "super(...) chain", "invokevirtual", "vtable lookup", "invokespecial super"],
    output: `Filter Coffee costs Rs.45.0
Masala Dosa costs Rs.60.0
`,
    nondeterministic: false,
    beats: {
      "3": "new Beverage on the heap, stored in a MenuItem reference: upcasting.",
      "4": "invokevirtual price() checks the REAL object type at runtime: Beverage's version runs.",
      "5": "A plain MenuItem object for Masala Dosa.",
      "6": "Same call site, different object: MenuItem's price() runs this time.",
      "7": "return pops main's frame.",
      "12": "MenuItem constructor frame: Object's constructor runs before the fields are set.",
      "13": "putfield name into the object being built.",
      "14": "putfield basePrice into the same object.",
      "15": "MenuItem constructor finishes and its frame pops.",
      "17": "Base version simply returns the stored basePrice.",
      "24": "super(...) is invokespecial: the MenuItem part of the object is built first.",
      "25": "Only now is the Beverage field size set to 'L'.",
      "26": "Beverage constructor frame pops; the object is complete.",
      "28": "invokespecial super.price() calls MenuItem's version directly, then adds the 20 surcharge."
    }
  },
  7: {
    file: "Payments",
    title: "Calls Through an Interface",
    focus: ["interface reference", "invokeinterface", "default method", "itable lookup"],
    output: `UpiPayment paid Rs.236.25
CardPayment paid Rs.241.25
`,
    nondeterministic: false,
    beats: {
      "3": "new UpiPayment on the heap; the variable's type is the interface Payment.",
      "4": "A CardPayment object behind another Payment reference.",
      "5": "invokeinterface receipt(): the JVM finds the default method through the interface.",
      "6": "Same default method, but now this is a CardPayment.",
      "7": "return pops main's frame.",
      "13": "Inside the default method, pay(amount) is invokeinterface: the real class decides the amount.",
      "17": "Implicit constructor runs for the new payment object.",
      "19": "UpiPayment.pay returns the amount unchanged: 236.25.",
      "23": "Implicit constructor runs for CardPayment.",
      "25": "CardPayment.pay adds the Rs.5 fee: 241.25."
    }
  },
  8: {
    file: "Exceptions",
    title: "Exception Unwinds the Stack",
    focus: ["athrow", "stack unwinding", "exception table", "finally"],
    output: `Placing order for 3
Caught: Mango Shake: wanted 3, only 2 left
Finally: counter is open
`,
    nondeterministic: false,
    beats: {
      "3": "reduceStock frame: 3 wanted, 2 in stock, so the if is true.",
      "4": "new OutOfStockException on the heap, then athrow starts unwinding frames.",
      "6": "Skipped: the throw left reduceStock before this line.",
      "7": "Normal return point, never reached in this run.",
      "10": "placeOrder frame pushed; prints the request.",
      "11": "Calls deeper; this frame will be unwound without finishing.",
      "12": "Skipped: the exception passes straight through placeOrder.",
      "13": "Normal return point, never reached in this run.",
      "17": "main calls placeOrder inside the try range of the exception table.",
      "18": "Exception table matches OutOfStockException; the JVM jumps here with e on the stack.",
      "19": "getMessage reads the text stored when the exception was created.",
      "21": "finally code runs after the catch, whatever happened.",
      "22": "Only for an uncaught exception: athrow rethrows it after the finally copy runs.",
      "23": "main returns normally; the program did not crash.",
      "28": "Constructor frame: super(msg) stores the message and fills in the stack trace.",
      "29": "Constructor frame pops; the exception object is ready to throw."
    }
  },
  9: {
    file: "Threads",
    title: "A Second Call Stack",
    focus: ["Thread object", "start() new stack", "thread states", "join() waits"],
    output: `Chef Ravi is NEW
Chef Ravi is RUNNABLE, cooking Masala Dosa
Chef Ravi is TERMINATED
main thread finishes
`,
    nondeterministic: false,
    beats: {
      "3": "new Chef creates a Thread object on the heap; no new stack exists yet.",
      "4": "getState() reports NEW: created but not started.",
      "5": "start() asks the JVM for a brand new call stack that will run run().",
      "6": "join() parks main in WAITING until Chef Ravi's stack finishes.",
      "7": "Chef Ravi has finished: state TERMINATED, its stack is gone.",
      "8": "currentThread() here is the original main thread.",
      "9": "main's frame pops and the program ends.",
      "14": "super(name) runs Thread's constructor and stores the name Chef Ravi.",
      "15": "Constructor frame pops; the thread object is ready.",
      "17": "First frame on the NEW stack: currentThread() is Chef Ravi, not main.",
      "18": "Inside run() the thread reports RUNNABLE.",
      "19": "run() returns; the Chef Ravi stack is torn down."
    }
  },
  10: {
    file: "Wrappers",
    title: "Enums and Boxed Integers",
    focus: ["enum constants", "values() copy", "Integer cache", "autoboxing", "unboxing"],
    output: `0 PLACED
1 COOKING
2 READY
3 SERVED
127 same object? true, 128 same object? false
READY | tokens [101, 102] | gap 1
`,
    nondeterministic: false,
    beats: {
      "5": "values() returns a new array copy of the four enum constant objects.",
      "6": "ordinal() is the constant's position; println calls toString() for the name.",
      "8": "valueOf finds the constant by name; READY is a singleton object.",
      "9": "Autoboxing calls Integer.valueOf(127) twice; both come from the cache: one object.",
      "10": "Integer.valueOf(128) is outside the cache, so two separate heap objects.",
      "11": "== compares references: true for 127, false for 128.",
      "12": "A new ArrayList object holding an internal Object[] on the heap.",
      "13": "101 is autoboxed with Integer.valueOf, then stored as a reference.",
      "14": "102 is boxed the same way.",
      "15": "get returns Integer; intValue() unboxes both before isub.",
      "16": "Prints the enum, the list and the int gap 1.",
      "17": "return pops main's frame.",
      "20": "Enum class initializer creates the four constants once, the first time it is used."
    }
  },
  11: {
    file: "Generics",
    title: "Generics After Erasure",
    focus: ["type erasure", "checkcast", "autoboxing", "Pair<K, V>"],
    output: `Masala Dosa x 2
Same class at runtime? true
`,
    nondeterministic: false,
    beats: {
      "3": "new Box stores a String; at runtime T is erased to Object.",
      "4": "2 is autoboxed to Integer and stored as an Object reference.",
      "5": "get() returns Object; the compiler inserts checkcast String.",
      "6": "checkcast Integer then intValue() unboxes to int 2.",
      "7": "count is boxed again to fit Pair's V type.",
      "8": "Fields key and value are Objects; concatenation turns them into text.",
      "9": "Box<String> and Box<Integer> share ONE runtime class: Box. That is erasure.",
      "10": "return pops main's frame.",
      "15": "Box constructor frame; Object's constructor runs first.",
      "16": "putfield stores the item as a plain Object reference.",
      "17": "Constructor returns to main.",
      "19": "areturn hands back the Object; the caller checks the type.",
      "26": "Pair constructor frame with two type parameters, both erased to Object.",
      "27": "putfield key.",
      "28": "putfield value.",
      "29": "Pair constructor returns; the line object is ready."
    }
  }
};
