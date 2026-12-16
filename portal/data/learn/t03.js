// In-depth lessons for topic 3, one per subtopic. Contract: CONTEXT.md "Lessons".
export default [
  {
    id: "arithmetic",
    title: "Arithmetic operators and modulus",
    icon: "➗",
    hook: "17 samosas, plates of 5: how many full plates go out and how many samosas stay on the counter? That is / and % in one line.",
    remember: "/ gives full overs, % gives leftover balls: 17 balls is 2 overs and 5 balls.",
    explain: [
      "Java has five arithmetic operators: + - * / and %. They work on numbers, and + also joins Strings. The type of the answer depends on the types you feed in.",
      "If both sides are whole numbers, / does integer division: it simply chops off the decimal part. 17 / 5 is 3, not 3.4. Make at least one side a double (17.0 / 5) to get 3.4.",
      "% gives the remainder. It is perfect for 'is it even?', 'which table gets this token?' and 'wrap around after 7 days'. Its sign always follows the left number, so -17 % 5 is -2. It works on doubles too: 7.5 % 2 is 1.5."
    ],
    visual: {
      type: "chips",
      cols: 3,
      items: [
        ["17 / 5 = 3", "int / int chops the decimal"],
        ["17 % 5 = 2", "what is left over"],
        ["17.0 / 5 = 3.4", "one double makes it double"],
        ["-17 % 5 = -2", "sign follows the left side"],
        ["17 % -5 = 2", "right side sign is ignored"],
        ["7.5 % 2 = 1.5", "% works on doubles too"]
      ]
    },
    code: {
      file: "SamosaPlates",
      src: `public class SamosaPlates {
    public static void main(String[] args) {
        int samosas = 17;
        int perPlate = 5;
        System.out.println("Full plates: " + (samosas / perPlate));
        System.out.println("Left over  : " + (samosas % perPlate));
        System.out.println("17.0 / 5   = " + (17.0 / perPlate));
        System.out.println("-17 % 5    = " + (-17 % 5));
        System.out.println("17 % -5    = " + (17 % -5));
        System.out.println("7.5 % 2    = " + (7.5 % 2));
        System.out.println("Is 2026 even? " + (2026 % 2 == 0));
        System.out.println("Bill: " + 40 + 2);
        System.out.println("Bill: " + (40 + 2));
    }
}`,
      output: `Full plates: 3
Left over  : 2
17.0 / 5   = 3.4
-17 % 5    = -2
17 % -5    = 2
7.5 % 2    = 1.5
Is 2026 even? true
Bill: 402
Bill: 42`
    },
    behind: [
      ["javac", "-17 % 5 and 7.5 % 2 use only literals, so javac works them out while compiling and stores the answers directly. samosas / perPlate uses variables, so it becomes real instructions."],
      ["JVM", "int division is the idiv instruction and remainder is irem. For doubles the JVM uses ddiv and drem. Before dividing, idiv checks for zero and throws ArithmeticException, while 10.0 / 0 quietly gives Infinity."],
      ["CPU", "Division is one of the slowest basic CPU instructions, roughly 20 to 40 cycles against 1 for an add. That is why the JIT turns x % 2 or x / 8 by a constant into cheaper bit tricks."],
      ["Runtime", "'Bill: ' + 40 + 2 runs left to right: String + 40 gives a String, then + 2 glues another character. Brackets force the maths first."]
    ],
    rules: [
      "int / int always gives an int; the decimal part is thrown away, not rounded.",
      "The result of % takes the sign of the left operand.",
      "Integer division by zero throws ArithmeticException; double division by zero gives Infinity or NaN.",
      "Once a String appears on the left, + means join, so wrap maths in brackets."
    ],
    mistake: {
      bad: `int total = 245, count = 4;
double avg = total / count;   // 61.0`,
      good: `int total = 245, count = 4;
double avg = (double) total / count;   // 61.25`,
      why: "total / count is done as int division first, giving 61, and only then widened to 61.0. Cast one side before dividing so the division itself happens in double."
    },
    tip: "If asked how to check odd numbers, avoid n % 2 == 1: it fails for negatives because -3 % 2 is -1. Say n % 2 != 0 and mention why. Interviewers love this detail.",
    check: {
      q: "What does System.out.println(-7 % 3); print?",
      options: ["2", "-1", "1", "-2"],
      answer: 1,
      why: "-7 / 3 is -2 (the decimal is chopped toward zero) and -2 * 3 = -6. The remainder is -7 - (-6) = -1. The sign follows the left side, -7."
    }
  },
  {
    id: "compound-increment",
    title: "Compound assignment and ++ / --",
    icon: "➕",
    hook: "The token machine at the canteen hands you number 10 and then flips to 11. Did you get 10 or 11? That is postfix versus prefix.",
    remember: "x++ gives the photo before the haircut; ++x gives the photo after. Both cut hair.",
    explain: [
      "Compound operators are shortcuts: wallet -= 30 means wallet = wallet - 30. There are versions for every arithmetic and bitwise operator: += -= *= /= %= &= |= ^= <<= >>= >>>=.",
      "++ adds 1 and -- subtracts 1. Postfix (token++) hands out the OLD value and then increments. Prefix (++token) increments first and hands out the NEW value. On a line of its own, both do the same thing.",
      "Two traps. x = x++ leaves x unchanged, because the old value is saved, x is bumped, then the saved old value is written back over it. And += hides a cast: on a byte, b += 10 silently squeezes the answer back into a byte."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "📥", t: "load x", s: "old value 5 goes onto the stack" },
        { i: "⬆️", t: "iinc x", s: "x becomes 6" },
        { i: "📤", t: "store", s: "saved 5 is written back to x" },
        { i: "😵", t: "x = x++", s: "x is still 5" }
      ]
    },
    code: {
      file: "TokenMachine",
      src: `public class TokenMachine {
    public static void main(String[] args) {
        int token = 10;
        int a = token++;
        System.out.println("a = " + a + ", token = " + token);
        int b = ++token;
        System.out.println("b = " + b + ", token = " + token);

        int x = 5;
        x = x++;
        System.out.println("x after x = x++ : " + x);

        byte balance = 120;
        balance += 10;
        System.out.println("byte 120 += 10 : " + balance);

        int coins = 100;
        coins -= 30;
        coins *= 2;
        coins /= 3;
        coins %= 7;
        System.out.println("coins = " + coins);
    }
}`,
      output: `a = 10, token = 11
b = 12, token = 12
x after x = x++ : 5
byte 120 += 10 : -126
coins = 4`
    },
    behind: [
      ["javac", "int a = token++ becomes iload token, iinc token 1, istore a: the old value is loaded before the bump. ++token swaps the order: iinc first, then iload."],
      ["JVM", "iinc is a special instruction that adds a constant straight into a local variable slot without touching the operand stack. That is why i++ in loops is so cheap."],
      ["javac", "balance += 10 on a byte compiles to iload, bipush 10, iadd, i2b, istore. That i2b is the hidden cast javac adds for you. Writing balance = balance + 10 would not compile."],
      ["Bytes", "120 + 10 = 130 is 10000010 in binary. Cut to a byte, the leading 1 is the sign bit, so the value becomes -126."]
    ],
    rules: [
      "Postfix gives the old value, prefix gives the new value.",
      "x op= y means x = (type of x)(x op y): a cast is built in.",
      "Never write x = x++; just write x++.",
      "Avoid using the same variable twice with ++ in one expression; it is legal but hard to read."
    ],
    mistake: {
      bad: `byte tickets = 10;
tickets = tickets + 5;   // compile error`,
      good: `byte tickets = 10;
tickets += 5;            // or (byte) (tickets + 5)`,
      why: "tickets + 5 is calculated as an int, and an int cannot go into a byte without a cast. The compound form adds that cast automatically, so be sure the value really fits."
    },
    tip: "When asked about i++ vs ++i, give the old value vs new value answer, then add that in a for loop update they compile to the same single iinc instruction, so neither is faster in Java.",
    check: {
      q: "int i = 3; int j = i++ + ++i; What is j?",
      options: ["7", "8", "9", "6"],
      answer: 1,
      why: "i++ gives 3 and makes i 4. Then ++i makes i 5 and gives 5. So j = 3 + 5 = 8."
    }
  },
  {
    id: "bitwise",
    title: "Bitwise operators & | ^ ~",
    icon: "🎚️",
    hook: "Your UPI app asks for camera, location, contacts and mic. Android stores all four yes/no answers in one single int, one bit per permission.",
    remember: "Bitwise ops are light switches packed in one int: & checks, | sets, ^ flips.",
    explain: [
      "Bitwise operators work on each bit of a whole number separately. & gives 1 only where both bits are 1. | gives 1 where either bit is 1. ^ (XOR) gives 1 where the bits are different. ~ flips every bit.",
      "This is how flags work. Give each permission its own bit: CAMERA = 1, LOCATION = 2, CONTACTS = 4, MIC = 8. Turn a flag on with |, check it with &, turn it off with & ~, and flip it with ^.",
      "Why bother? One int can hold 32 switches, checking one is a single CPU instruction, and it is how file permissions, network packets and game engines really store settings."
    ],
    visual: {
      type: "bits",
      label: "CAMERA | CONTACTS | MIC = 1 + 4 + 8",
      value: 13,
      width: 8
    },
    code: {
      file: "AppPermissions",
      src: `public class AppPermissions {
    static final int CAMERA = 1;    // 0001
    static final int LOCATION = 2;  // 0010
    static final int CONTACTS = 4;  // 0100
    static final int MIC = 8;       // 1000

    public static void main(String[] args) {
        int upiApp = CAMERA | CONTACTS;
        System.out.println("granted = " + upiApp + " (" + Integer.toBinaryString(upiApp) + ")");
        System.out.println("has camera?   " + ((upiApp & CAMERA) != 0));
        System.out.println("has location? " + ((upiApp & LOCATION) != 0));

        upiApp = upiApp | MIC;
        upiApp = upiApp & ~CONTACTS;
        System.out.println("mic on, contacts off = " + Integer.toBinaryString(upiApp));

        upiApp = upiApp ^ CAMERA;
        System.out.println("camera toggled = " + Integer.toBinaryString(upiApp));
        System.out.println("~5 = " + (~5));
        System.out.println("6 & 3 = " + (6 & 3) + ", 6 | 3 = " + (6 | 3) + ", 6 ^ 3 = " + (6 ^ 3));
    }
}`,
      output: `granted = 5 (101)
has camera?   true
has location? false
mic on, contacts off = 1001
camera toggled = 1000
~5 = -6
6 & 3 = 2, 6 | 3 = 7, 6 ^ 3 = 5`
    },
    behind: [
      ["javac", "CAMERA | CONTACTS uses two static final constants, so javac folds it to 5 at compile time. The class file just says iconst_5; the | never runs."],
      ["JVM", "At runtime & | ^ become iand, ior and ixor. There is no 'not' instruction: javac compiles ~x as x ^ -1, because XOR with all ones flips every bit."],
      ["CPU", "AND, OR and XOR are among the fastest things a CPU does, usually one cycle, and all 32 bits are processed at the same time."],
      ["Bytes", "5 is 0000...0101. ~5 is 1111...1010, which in two's complement is -6. In general ~x equals -x - 1."]
    ],
    rules: [
      "Set a flag: f | FLAG. Clear it: f & ~FLAG. Toggle it: f ^ FLAG. Test it: (f & FLAG) != 0.",
      "Use powers of two (1, 2, 4, 8, ...) so every flag owns exactly one bit.",
      "~x is always -x - 1 for ints.",
      "Bitwise operators bind weaker than == and !=, so bracket the & part."
    ],
    mistake: {
      bad: `if (flags & CAMERA != 0) { openCamera(); }`,
      good: `if ((flags & CAMERA) != 0) { openCamera(); }`,
      why: "!= has higher precedence than &, so Java reads it as flags & (CAMERA != 0), which mixes an int with a boolean and fails to compile. Brackets fix the grouping."
    },
    tip: "A classic question is swapping two ints without a temp variable: a ^= b; b ^= a; a ^= b;. Show it, then say you would still use a temp variable in real code because it is clearer. Knowing the trick and its limits impresses more than the trick.",
    check: {
      q: "What is 12 ^ 10?",
      options: ["8", "14", "6", "2"],
      answer: 2,
      why: "12 is 1100 and 10 is 1010. XOR keeps the bits that differ: 0110, which is 6."
    }
  },
  {
    id: "shifts",
    title: "Shift operators << >> >>>",
    icon: "↔️",
    hook: "Add a zero to the end of a decimal number and it becomes 10 times bigger. Add a zero to the end of a binary number and it doubles. That is <<.",
    remember: "<< and >> are a lift for bits: each floor up doubles, each floor down halves.",
    explain: [
      "<< slides all bits to the left and fills the right with zeros, so x << n multiplies by 2 to the power n. >> slides them right, which divides by 2 to the power n (rounding down).",
      "The difference between >> and >>> is what comes in from the left. >> copies the sign bit (sign fill), so negatives stay negative. >>> always pushes in zeros (zero fill), so a negative number turns into a big positive one.",
      "The shift distance is trimmed: for an int only the last 5 bits of the distance count, so 1 << 33 is the same as 1 << 1. For a long, the last 6 bits count."
    ],
    visual: {
      type: "bits",
      label: "-16 as 32 bits: >> copies these leading 1s, >>> brings in 0s",
      value: -16,
      width: 32
    },
    code: {
      file: "ShiftLab",
      src: `public class ShiftLab {
    public static void main(String[] args) {
        int seats = 5;
        System.out.println("5 << 1 = " + (seats << 1));
        System.out.println("5 << 3 = " + (seats << 3));
        System.out.println("40 >> 2 = " + (40 >> 2));
        System.out.println("-16 >> 2 = " + (-16 >> 2));
        System.out.println("-16 >>> 28 = " + (-16 >>> 28));
        System.out.println("-1 >>> 1 = " + (-1 >>> 1));
        System.out.println("1 << 33 = " + (1 << 33));
        System.out.println("-7 >> 1 = " + (-7 >> 1) + " but -7 / 2 = " + (-7 / 2));
    }
}`,
      output: `5 << 1 = 10
5 << 3 = 40
40 >> 2 = 10
-16 >> 2 = -4
-16 >>> 28 = 15
-1 >>> 1 = 2147483647
1 << 33 = 2
-7 >> 1 = -4 but -7 / 2 = -3`
    },
    behind: [
      ["javac", "Lines with only literals, like 40 >> 2, are folded to 10 at compile time. seats << 1 uses a variable, so it becomes a real ishl instruction."],
      ["JVM", "The three operators map to ishl, ishr and iushr (lshl, lshr, lushr for long). Each one masks the distance with & 31 or & 63 before shifting."],
      ["CPU", "These become the CPU's SHL, SAR and SHR instructions, one cycle each. A JIT compiler also turns x * 8 into x << 3 on its own, so you rarely need to do it by hand."],
      ["Bytes", "-16 is 1111...11110000. Shifted right 28 with zero fill, only the top four 1s remain at the bottom: 1111, which is 15."]
    ],
    rules: [
      "x << n is x times 2^n (until bits fall off the left end).",
      ">> keeps the sign, >>> fills with zeros; for positive numbers they agree.",
      ">> rounds toward minus infinity, / rounds toward zero, so they differ for odd negatives.",
      "byte and short are widened to int before shifting."
    ],
    mistake: {
      bad: `byte b = -16;
b >>>= 4;   // b is -1, not 15`,
      good: `byte b = -16;
int r = (b & 0xFF) >>> 4;   // 15`,
      why: "b is first widened to the int 1111...11110000, shifted, then cut back to a byte, which is all ones again: -1. Masking with 0xFF first keeps only the 8 real bits."
    },
    tip: "If asked the difference between >> and >>>, say 'arithmetic versus logical shift' and give -1 >>> 1 = Integer.MAX_VALUE as the example. Mentioning that Java has >>> because it has no unsigned int type shows depth.",
    check: {
      q: "For any int x, which expression can never be negative?",
      options: ["x >> 1", "x >>> 1", "x << 1", "~x"],
      answer: 1,
      why: ">>> 1 always pushes a 0 into the sign bit, so the result is zero or positive. The others can all be negative."
    }
  },
  {
    id: "relational",
    title: "Relational operators",
    icon: "⚖️",
    hook: "Did you clear the cutoff? Is your score not equal to your friend's? Every such question gives a plain yes or no.",
    remember: "Relational operators are a weighing scale: compare two sides, get only true or false.",
    explain: [
      "The relational operators are == != > < >= and <=. Each one compares two values and gives a boolean: true or false. Never a 1 or 0 like in C.",
      "For numbers and chars they compare values. chars compare by their Unicode number, which is why 'A' (65) is less than 'a' (97).",
      "For objects, == asks 'are these the very same object in memory?', not 'do they hold the same data?'. Two separate Strings that both say chai are not ==. Use .equals() to compare content."
    ],
    visual: {
      type: "memory",
      stack: [
        { name: "s1", type: "String", ref: "pool" },
        { name: "s2", type: "String", ref: "obj" },
        { name: "passed", type: "boolean", val: "true" }
      ],
      heap: [
        { id: "pool", type: "String (string pool)", fields: [["value", "chai"]] },
        { id: "obj", type: "String (new)", fields: [["value", "chai"]] }
      ]
    },
    code: {
      file: "ScoreCheck",
      src: `public class ScoreCheck {
    public static void main(String[] args) {
        int myScore = 78;
        int cutoff = 75;
        boolean passed = myScore >= cutoff;
        System.out.println("passed = " + passed);
        System.out.println("78 != 75 is " + (myScore != cutoff));
        System.out.println("'A' < 'a' is " + ('A' < 'a'));

        String s1 = "chai";
        String s2 = new String("chai");
        System.out.println("s1 == s2      : " + (s1 == s2));
        System.out.println("s1.equals(s2) : " + s1.equals(s2));

        Integer small1 = 100, small2 = 100;
        Integer big1 = 1000, big2 = 1000;
        System.out.println("100 == 100 boxed  : " + (small1 == small2));
        System.out.println("1000 == 1000 boxed: " + (big1 == big2));
    }
}`,
      output: `passed = true
78 != 75 is true
'A' < 'a' is true
s1 == s2      : false
s1.equals(s2) : true
100 == 100 boxed  : true
1000 == 1000 boxed: false`
    },
    behind: [
      ["javac", "There is no 'compare and give boolean' instruction. myScore >= cutoff becomes if_icmplt jumping to code that pushes 0, otherwise it pushes 1. A boolean is just an int 0 or 1 inside the JVM."],
      ["JVM", "== on objects compiles to if_acmpne, which compares two references (addresses). It never looks inside the objects."],
      ["Memory", "\"chai\" written as a literal lives once in the string pool. new String(\"chai\") forces a second object on the heap, so the two references point to different places."],
      ["Runtime", "Integer.valueOf caches -128 to 127, so boxed 100s share one object and == is true. 1000 makes two new objects and == is false."]
    ],
    rules: [
      "Relational operators always return boolean.",
      "Use == for primitives, .equals() for objects like String and Integer.",
      "Never compare doubles with ==; check the difference against a small tolerance.",
      "Chains like 1 < x < 10 do not compile; write x > 1 && x < 10."
    ],
    mistake: {
      bad: `if (name == "Ravi") { giveDiscount(); }`,
      good: `if ("Ravi".equals(name)) { giveDiscount(); }`,
      why: "== checks whether both refer to the same object, which depends on how the String was created. equals compares the letters, and putting the literal first also avoids a NullPointerException when name is null."
    },
    tip: "When asked == vs equals, explain reference vs content, then mention the Integer cache from -128 to 127 as the reason boxed == sometimes seems to work. That example separates memorisers from people who understand.",
    check: {
      q: "What happens with int r = (5 > 3);?",
      options: ["r becomes 1", "r becomes true", "Compile error", "r becomes 0"],
      answer: 2,
      why: "5 > 3 is a boolean, and Java never converts a boolean to an int. The compiler reports incompatible types."
    }
  },
  {
    id: "logical-short-circuit",
    title: "Logical operators and short-circuit",
    icon: "🔌",
    hook: "Before asking for the average order value, a smart cashier first checks if there were any orders at all. Java can do that check for you.",
    remember: "&& is a security guard who stops checking once one condition fails; & checks everyone anyway.",
    explain: [
      "&& (AND), || (OR) and ! (NOT) combine booleans. && is true only when both sides are true. || is true when at least one side is true. ^ on booleans means 'exactly one is true'.",
      "&& and || are short-circuit: if the left side already decides the answer, the right side is never run. false && anything is false; true || anything is true.",
      "This makes guards possible: orders != 0 && revenue / orders > 100 never divides by zero, and coupon != null && coupon.startsWith(...) never crashes. The single & and | on booleans always run both sides."
    ],
    visual: {
      type: "compare",
      left: { i: "⚡", t: "&& and || (short-circuit)", items: ["stop as soon as the answer is known", "right side may never run", "safe for null and zero guards", "use these by default"] },
      right: { i: "🔁", t: "& and | (non-short-circuit)", items: ["always evaluate both sides", "right side side effects always happen", "also work as bitwise on ints", "use only when both must run"] }
    },
    code: {
      file: "SafeDivide",
      src: `public class SafeDivide {
    static int calls = 0;

    static boolean slowCheck() {
        calls++;
        return true;
    }

    public static void main(String[] args) {
        int orders = 0;
        int revenue = 500;
        if (orders != 0 && revenue / orders > 100) {
            System.out.println("Busy day");
        } else {
            System.out.println("No orders yet, no crash");
        }

        String coupon = null;
        boolean valid = coupon != null && coupon.startsWith("CHAI");
        System.out.println("coupon valid? " + valid);

        boolean r1 = false && slowCheck();
        boolean r2 = false & slowCheck();
        System.out.println("r1=" + r1 + " r2=" + r2 + " calls=" + calls);

        boolean r3 = true || slowCheck();
        System.out.println("r3=" + r3 + " calls=" + calls);
        System.out.println("true ^ true = " + (true ^ true) + ", !true = " + !true);
    }
}`,
      output: `No orders yet, no crash
coupon valid? false
r1=false r2=false calls=1
r3=true calls=1
true ^ true = false, !true = false`
    },
    behind: [
      ["javac", "&& does not become an 'and' instruction. javac emits the left test followed by a jump (ifeq) straight to the false path, so the bytecode for the right side is simply skipped."],
      ["JVM", "& on booleans is compiled as iand on the 0 and 1 values, which means both sides must already be on the operand stack, so both must have run."],
      ["CPU", "Short-circuit code becomes conditional branches. The CPU's branch predictor learns which way they usually go, so cheap checks first and costly checks second is also faster."]
    ],
    rules: [
      "Put the cheap or safety check on the left of && and ||.",
      "Use & or | on booleans only when the right side must always run.",
      "! has higher precedence than && which is higher than ||.",
      "Do not hide important work (like ++ or a method that saves data) on the right of &&."
    ],
    mistake: {
      bad: `if (coupon.length() > 0 && coupon != null) { apply(coupon); }`,
      good: `if (coupon != null && coupon.length() > 0) { apply(coupon); }`,
      why: "Java evaluates left to right. If coupon is null, the bad version calls length() first and throws NullPointerException before the null check is ever reached."
    },
    tip: "If asked the difference between & and &&, answer in one breath: both are logical AND for booleans, && short-circuits and & does not, and & is also bitwise AND for ints. Then give the null-check example.",
    check: {
      q: "int i = 0; boolean b = (i > 5) & (++i > 0); What is i afterwards?",
      options: ["0", "1", "2", "Compile error"],
      answer: 1,
      why: "The single & does not short-circuit, so ++i runs even though the left side is false. i becomes 1. With && it would have stayed 0."
    }
  },
  {
    id: "assignment",
    title: "The assignment operator",
    icon: "📝",
    hook: "New innings: runs, wickets and extras all go back to zero in a single line of code.",
    remember: "= is pouring into a cup: brew the right side first, then fill the left.",
    explain: [
      "= copies the value on the right into the variable on the left. The left side must be a variable, never a value: 5 = x makes no sense to Java.",
      "Assignment is itself an expression that gives back the value it just stored. That is why runs = wickets = extras = 0 works: it runs right to left, extras = 0 gives 0, which goes into wickets, which gives 0 for runs.",
      "Because it returns a value, = can sneak into places where you meant ==. With ints the compiler catches it, but with booleans if (done = true) compiles and always runs."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "1️⃣", t: "extras = 0", s: "stores 0, gives back 0" },
        { i: "2️⃣", t: "wickets = (0)", s: "stores 0, gives back 0" },
        { i: "3️⃣", t: "runs = (0)", s: "stores 0" },
        { i: "🏏", t: "new innings", s: "all three are 0" }
      ]
    },
    code: {
      file: "NewInnings",
      src: `public class NewInnings {
    public static void main(String[] args) {
        int runs, wickets, extras;
        runs = wickets = extras = 0;
        System.out.println(runs + " " + wickets + " " + extras);

        int total;
        System.out.println("assigned value: " + (total = 250));
        System.out.println("total is now " + total);

        int balls = 6;
        int overs = (balls = 12) / 6;
        System.out.println("balls=" + balls + " overs=" + overs);

        boolean done = false;
        if (done = true) {
            System.out.println("Oops, = not ==, this always runs");
        }
    }
}`,
      output: `0 0 0
assigned value: 250
total is now 250
balls=12 overs=2
Oops, = not ==, this always runs`
    },
    behind: [
      ["javac", "runs = wickets = extras = 0 becomes iconst_0, dup, istore extras, dup, istore wickets, istore runs. The dup instructions are the 'gives back a value' part."],
      ["javac", "javac tracks definite assignment: total has no value until total = 250 runs. Reading it before that line is a compile error, not a random garbage value like in C."],
      ["Memory", "Each local variable owns a numbered slot in the stack frame. istore copies the top of the operand stack into that slot; nothing is linked, so changing runs later does not touch wickets."]
    ],
    rules: [
      "= is right-associative: a = b = c means a = (b = c).",
      "An assignment expression has the value that was stored.",
      "Local variables must be assigned before they are read.",
      "Inside if, while and for conditions, double-check = versus ==."
    ],
    mistake: {
      bad: `if (isPaid = true) { serveOrder(); }`,
      good: `if (isPaid) { serveOrder(); }`,
      why: "isPaid = true stores true and returns true, so every order is served, paid or not. Comparing a boolean with == true is never needed; just use the boolean itself."
    },
    tip: "If asked whether int a = b = c = 0; is valid, say: only if b and c are already declared, because the declaration covers a alone. Then mention right-to-left evaluation and the dup bytecode.",
    check: {
      q: "int x; int y = (x = 4) * 2; What are x and y?",
      options: ["x=4, y=4", "x=4, y=8", "Compile error", "x=0, y=8"],
      answer: 1,
      why: "x = 4 stores 4 and gives back 4, which is then multiplied by 2. So x is 4 and y is 8."
    }
  },
  {
    id: "ternary",
    title: "The ? : ternary operator",
    icon: "❓",
    hook: "At the metro gate: under 12? free ride. Otherwise ₹40. One question, two answers, one line.",
    remember: "The ternary is a fork in the road: condition ? left : right, always one value.",
    explain: [
      "The ternary operator has three parts: condition ? valueIfTrue : valueIfFalse. It is a tiny if-else that produces a value, so you can use it right inside an assignment or a println.",
      "Only one of the two values is ever evaluated, just like an if-else. You can chain them for small grading ladders, but more than two levels quickly becomes hard to read.",
      "Both branches must fit one common type. If one side is int and the other is double, the int is widened, so true ? 1 : 2.0 gives 1.0, not 1."
    ],
    visual: {
      type: "fan",
      from: { i: "🚇", t: "age < 12 ?" },
      to: [
        { i: "✅", t: "true", s: "fare = 0" },
        { i: "❌", t: "false", s: "fare = 40" }
      ]
    },
    code: {
      file: "MetroFare",
      src: `public class MetroFare {
    public static void main(String[] args) {
        int age = 19;
        int fare = age < 12 ? 0 : 40;
        System.out.println("Fare: Rs " + fare);

        int balance = 25;
        String msg = balance >= fare ? "Gate opens" : "Recharge needed";
        System.out.println(msg);

        int marks = 82;
        String grade = marks >= 90 ? "A+" : marks >= 75 ? "A" : marks >= 60 ? "B" : "C";
        System.out.println("Grade: " + grade);

        int a = 7, b = 12;
        System.out.println("max = " + (a > b ? a : b));
        System.out.println(true ? 1 : 2.0);
    }
}`,
      output: `Fare: Rs 40
Recharge needed
Grade: A
max = 12
1.0`
    },
    behind: [
      ["javac", "A ternary compiles to the same shape as if-else: if_icmpge jumps to the false value, the true value is pushed, then goto skips to the end. No special instruction exists."],
      ["javac", "The result type is fixed at compile time. For int and double branches javac picks double, so the 1 is turned into 1.0 before the program even runs. The constant true ? 1 : 2.0 is folded straight to 1.0."],
      ["JVM", "Since only one branch is executed, a method call in the other branch never runs, just like the skipped side of &&."]
    ],
    rules: [
      "Use it to choose a value, not to run statements.",
      "Both branches must be type compatible; numbers get promoted to the wider type.",
      "It is right-associative, so chains read as a ? x : (b ? y : z).",
      "Keep it to one or two levels; beyond that use if-else or switch."
    ],
    mistake: {
      bad: `x > 0 ? System.out.println("credit") : System.out.println("debit");`,
      good: `System.out.println(x > 0 ? "credit" : "debit");`,
      why: "The ternary is an expression, not a statement, so it cannot stand alone, and println returns void which is not a value. Move the choice inside the call."
    },
    tip: "Asked if the ternary is faster than if-else, say no: they compile to almost the same bytecode. Choose it for readability when you are picking one of two values, and mention the int/double promotion trap as a bonus.",
    check: {
      q: "int p = 10; int q = p > 5 ? p * 2 : p / 2; What is q?",
      options: ["5", "10", "20", "Compile error"],
      answer: 2,
      why: "p > 5 is true, so only p * 2 is evaluated, giving 20. p / 2 never runs."
    }
  },
  {
    id: "precedence",
    title: "Operator precedence and parentheses",
    icon: "🧮",
    hook: "Is 2 + 3 * 4 equal to 20 or 14? Your maths teacher, your calculator and Java must all agree.",
    remember: "Precedence is BODMAS for Java: * before +, and brackets overrule everything.",
    explain: [
      "Precedence decides how an expression is grouped when you do not use brackets. * / % group before + -, which group before comparisons, which group before && and ||, and assignment comes last.",
      "When operators have the same precedence, associativity decides. Most go left to right: 20 - 10 - 5 is (20 - 10) - 5. Assignment and the ternary go right to left.",
      "Precedence only decides grouping. Java still evaluates operands strictly left to right. In x++ * 2 + --x, the x++ happens before the --x, no matter which operator binds tighter."
    ],
    visual: {
      type: "chips",
      cols: 3,
      items: [
        ["1. x++ x--", "postfix"],
        ["2. ++x --x + - ! ~ (cast)", "unary"],
        ["3. * / %", "multiplicative"],
        ["4. + -", "additive and String join"],
        ["5. << >> >>>", "shift"],
        ["6. < > <= >= instanceof", "relational"],
        ["7. == !=", "equality"],
        ["8. & then ^ then |", "bitwise and logical"],
        ["9. && then ||", "short-circuit"],
        ["10. ? :", "ternary, right to left"],
        ["11. = += -= ...", "assignment, right to left"],
        ["( )", "beats everything"]
      ]
    },
    code: {
      file: "CanteenMaths",
      src: `public class CanteenMaths {
    public static void main(String[] args) {
        System.out.println(2 + 3 * 4);
        System.out.println((2 + 3) * 4);
        System.out.println(20 - 10 - 5);
        System.out.println(100 / 10 / 2);
        System.out.println(10 - 4 % 3 * 2);

        int x = 5;
        int y = x++ * 2 + --x;
        System.out.println("y = " + y + ", x = " + x);

        boolean ok = 5 > 3 || 2 > 4 && 1 > 9;
        System.out.println("ok = " + ok);
        System.out.println("Total: " + 10 + 20);
        System.out.println(10 + 20 + " is the total");
        System.out.println(1 + 2 << 1);
    }
}`,
      output: `14
20
5
5
8
y = 15, x = 5
ok = true
Total: 1020
30 is the total
6`
    },
    behind: [
      ["javac", "The parser turns each expression into a tree using the precedence table. 2 + 3 * 4 becomes add(2, multiply(3, 4)). Brackets just change the shape of that tree."],
      ["javac", "Lines made only of literals are constant-folded: the class file simply contains 14, 20, 5 and so on. Not a single multiply runs at runtime."],
      ["JVM", "For y = x++ * 2 + --x, the tree is walked left to right: load 5 and bump x to 6, multiply by 2 to get 10, drop x to 5 and load it, add: 15."]
    ],
    rules: [
      "Multiply, divide and remainder bind tighter than add and subtract.",
      "&& binds tighter than ||, so a || b && c means a || (b && c).",
      "Operands are always evaluated left to right, whatever the precedence.",
      "If a reader would have to think, add brackets; they cost nothing at runtime."
    ],
    mistake: {
      bad: `double avg = m1 + m2 + m3 / 3;`,
      good: `double avg = (m1 + m2 + m3) / 3.0;`,
      why: "Only m3 is divided by 3 in the bad version. Brackets group the sum first, and 3.0 keeps the division in double."
    },
    tip: "If an interviewer hands you a messy expression, rewrite it with full brackets out loud before calculating. It shows you know the rules and that you value readable code.",
    check: {
      q: "What does System.out.println(1 + 2 + \"3\" + 4 + 5); print?",
      options: ["12345", "3345", "339", "15"],
      answer: 1,
      why: "Left to right: 1 + 2 is 3 (both ints). 3 + \"3\" is the String \"33\". From then on + joins text: \"334\", then \"3345\"."
    }
  },
  {
    id: "if-else",
    title: "if, if-else and else-if ladders",
    icon: "🚦",
    hook: "Hostel gate at 10 pm: before 9 you walk in, before 11 you need a pass or the register, after that you call the warden.",
    remember: "An else-if ladder is a grade table: check from the top, the first matching band wins.",
    explain: [
      "if runs a block only when its condition is true. Add else for what to do otherwise. The condition must be a boolean, so if (count) is an error in Java, unlike C.",
      "For many choices, build an else-if ladder. Java checks the conditions top to bottom and runs only the FIRST one that is true, so order matters: put the narrowest check first.",
      "An if can sit inside another if (nested). Watch the dangling else: an else always belongs to the nearest unmatched if, whatever the indentation says. Always using braces removes the doubt."
    ],
    visual: {
      type: "tree",
      root: {
        i: "🕙",
        t: "hour < 21 ?",
        c: [
          { i: "✅", t: "yes", s: "walk in" },
          {
            i: "❌",
            t: "no: hour < 23 ?",
            c: [
              { i: "🎫", t: "yes: hasPass ?", s: "pass or late register" },
              { i: "📞", t: "no", s: "call the warden" }
            ]
          }
        ]
      }
    },
    code: {
      file: "HostelGate",
      src: `public class HostelGate {
    public static void main(String[] args) {
        int hour = 22;
        boolean hasPass = false;

        if (hour < 21) {
            System.out.println("Gate open, walk in");
        } else if (hour < 23) {
            if (hasPass) {
                System.out.println("Late entry with pass");
            } else {
                System.out.println("Sign the late register");
            }
        } else {
            System.out.println("Gate closed, call the warden");
        }

        int marks = 67;
        String result;
        if (marks >= 90) result = "Distinction";
        else if (marks >= 60) result = "First class";
        else if (marks >= 35) result = "Pass";
        else result = "Try again";
        System.out.println("Result: " + result);

        int score = 40;
        if (score > 50)
            if (score > 90) System.out.println("Century!");
        else System.out.println("This else belongs to the inner if");
        System.out.println("Done");
    }
}`,
      output: `Sign the late register
Result: First class
Done`
    },
    behind: [
      ["javac", "if (hour < 21) is compiled with the test flipped: if_icmpge jumps over the block to the else part when the condition is false. The end of the if block has a goto that skips the else."],
      ["javac", "Definite assignment checks every path of the ladder. Remove the final else and result might be unassigned, so the println becomes a compile error."],
      ["javac", "if (false) { ... } is allowed and the block is not even written to the class file. That is how a static final DEBUG flag turns logging code off for free."],
      ["CPU", "Each if becomes a conditional branch. The JIT records which way branches usually go and lays out the common path first, so predictable ifs are almost free."]
    ],
    rules: [
      "The condition must be a boolean expression.",
      "In a ladder only the first true branch runs; order from most specific to most general.",
      "An else pairs with the nearest if that has no else yet.",
      "Always use braces, even for one line."
    ],
    mistake: {
      bad: `if (marks >= 35); {
    System.out.println("Pass");
}`,
      good: `if (marks >= 35) {
    System.out.println("Pass");
}`,
      why: "The stray semicolon is an empty statement and becomes the whole if body. The block after it is just a normal block that always runs, so even 10 marks prints Pass."
    },
    tip: "When asked about the dangling else problem, show a two-if example without braces, state that Java pairs else with the nearest if, and finish with 'that is why my team's style guide always uses braces'.",
    check: {
      q: "int n = 5; if (n > 10) if (n > 20) print(\"A\"); else print(\"B\"); What is printed?",
      options: ["A", "B", "Nothing", "Compile error"],
      answer: 2,
      why: "The else belongs to the inner if (n > 20). The outer if (n > 10) is false, so the whole inner if-else is skipped and nothing prints."
    }
  },
  {
    id: "switch",
    title: "The switch statement",
    icon: "🎛️",
    hook: "The café kiosk shows item codes 1, 2, 3. Pressing a code should jump straight to that item, not check each one in turn.",
    remember: "switch is a lift panel: press 3, go straight there; forget break and you fall through.",
    explain: [
      "switch compares one value against many constant case labels and jumps to the matching one. default catches everything else. It is cleaner than a long else-if ladder when you are matching exact values.",
      "Without break, execution falls through into the next case and keeps going. That is a bug when forgotten, but useful on purpose for grouping, like case \"SAT\": case \"SUN\": sharing one block.",
      "A switch can work on char, byte, short, int, their wrapper classes, String and enum. Not long, float, double or boolean. Switches can be nested, and modern Java adds the arrow form case 1, 3 -> value, which never falls through and can return a value."
    ],
    visual: {
      type: "compare",
      left: { i: "📇", t: "tableswitch (dense cases)", items: ["cases like 1, 2, 3, 4", "javac builds a jump table", "value minus low = index", "one step, whatever the count"] },
      right: { i: "🔎", t: "lookupswitch (sparse cases)", items: ["cases like 1, 50, 900", "javac stores sorted key pairs", "JVM binary-searches the keys", "a few steps for many cases"] }
    },
    code: {
      file: "KioskSwitch",
      src: `public class KioskSwitch {
    public static void main(String[] args) {
        int code = 2;
        switch (code) {
            case 1:
                System.out.println("Masala chai");
                break;
            case 2:
                System.out.println("Filter coffee");
                break;
            case 3:
                System.out.println("Lemon tea");
                break;
            default:
                System.out.println("Unknown item");
        }

        String day = "SAT";
        switch (day) {
            case "SAT":
            case "SUN":
                System.out.println(day + ": weekend combo");
                break;
            default:
                System.out.println(day + ": regular menu");
        }

        int level = 2;
        System.out.print("Fall-through from 2: ");
        switch (level) {
            case 1: System.out.print("chai ");
            case 2: System.out.print("samosa ");
            case 3: System.out.print("biscuit ");
        }
        System.out.println();

        char size = 'M';
        switch (size) {
            case 'S':
                System.out.println("Small cup");
                break;
            case 'M':
                switch (code) {
                    case 2: System.out.println("Medium coffee, extra foam"); break;
                    default: System.out.println("Medium cup");
                }
                break;
            default:
                System.out.println("Large cup");
        }

        String price = switch (code) {
            case 1, 3 -> "Rs 15";
            case 2 -> "Rs 25";
            default -> "ask the counter";
        };
        System.out.println("Price: " + price);
    }
}`,
      output: `Filter coffee
SAT: weekend combo
Fall-through from 2: samosa biscuit
Medium coffee, extra foam
Price: Rs 25`
    },
    behind: [
      ["javac", "For close-together cases like 1, 2, 3 javac emits tableswitch, a jump table indexed by value. For spread-out cases it emits lookupswitch, a sorted list of key and target pairs."],
      ["javac", "A String switch is rewritten into two switches: first on day.hashCode() with equals() to confirm the match (hash codes can collide), then a small int switch to the right block."],
      ["JVM", "break is just a goto to the end of the switch. Fall-through happens simply because there is no goto, so the CPU keeps running the next case's instructions."],
      ["Runtime", "Switching on a null String or wrapper throws NullPointerException, because javac calls hashCode() or intValue() on it first."]
    ],
    rules: [
      "Case labels must be compile-time constants and must be unique.",
      "Allowed types: char, byte, short, int, their wrappers, String and enum. Not long, float, double or boolean.",
      "End every case with break unless you want fall-through, and comment it when you do.",
      "default is optional and can be anywhere, but put it last for clarity."
    ],
    mistake: {
      bad: `switch (code) {
    case 1: System.out.println("Chai");
    case 2: System.out.println("Coffee");
}`,
      good: `switch (code) {
    case 1: System.out.println("Chai"); break;
    case 2: System.out.println("Coffee"); break;
}`,
      why: "Without break, code 1 prints Chai and then falls into case 2 and prints Coffee too. The arrow form case 1 -> ... avoids this completely."
    },
    tip: "If asked whether switch is faster than if-else, mention tableswitch and lookupswitch: a dense switch jumps directly in one step, while an if-else ladder tests conditions one by one. Then say readability usually matters more.",
    check: {
      q: "Which type can NOT be used in a traditional switch?",
      options: ["char", "String", "long", "enum"],
      answer: 2,
      why: "Jump tables are built on int-sized keys. byte, short, char and int fit, String and enum are mapped to ints by the compiler, but long, float, double and boolean are not allowed."
    }
  },
  {
    id: "while-loop",
    title: "The while loop",
    icon: "🔄",
    hook: "With ₹50 in your wallet and chai at ₹12, you keep buying cups while you can still afford one. You do not know the count in advance.",
    remember: "while is filling a bucket: check the level before every mug, maybe zero mugs.",
    explain: [
      "while (condition) { body } checks the condition first. If it is true, the body runs, then it checks again. The moment it is false, the loop ends.",
      "Because the check comes first, the body might run zero times. It is the natural choice when you do not know how many rounds you need, only when to stop.",
      "Something in the body must eventually make the condition false, or the loop never ends. A loop can even have an empty body (just a semicolon) when all the work happens inside the condition itself."
    ],
    visual: {
      type: "cycle",
      center: "wallet >= 12 ?",
      steps: ["check the condition", "true: buy a cup", "wallet -= 12", "cups++", "back to check"]
    },
    code: {
      file: "ChaiBudget",
      src: `public class ChaiBudget {
    public static void main(String[] args) {
        int wallet = 50;
        int cups = 0;
        while (wallet >= 12) {
            wallet -= 12;
            cups++;
            System.out.println("Cup " + cups + ", wallet left Rs " + wallet);
        }
        System.out.println("Total cups: " + cups);

        int n = 1;
        while (n < 1000) n *= 3;
        System.out.println("First power of 3 above 1000: " + n);

        int i = 0;
        while (++i * i <= 200);
        System.out.println("Smallest i with i*i > 200: " + i);
    }
}`,
      output: `Cup 1, wallet left Rs 38
Cup 2, wallet left Rs 26
Cup 3, wallet left Rs 14
Cup 4, wallet left Rs 2
Total cups: 4
First power of 3 above 1000: 2187
Smallest i with i*i > 200: 15`
    },
    behind: [
      ["javac", "Bytecode has no loop instruction. A while becomes a test at the top (if_icmplt jumps past the loop when wallet < 12), the body, and a goto at the bottom that jumps back up to the test."],
      ["JVM", "The JVM counts how often that backward goto runs. Once a loop is hot, the JIT compiles it to native code while it is still running, a trick called on-stack replacement."],
      ["CPU", "The backward jump is taken almost every time, so the branch predictor guesses it correctly and the loop runs at full speed until the final exit."]
    ],
    rules: [
      "The condition is checked before every round, including the first.",
      "The body must change something the condition depends on.",
      "Use while when the number of rounds is unknown; use for when you count.",
      "A semicolon right after while (...) makes an empty body; do it only on purpose."
    ],
    mistake: {
      bad: `int t = 5;
while (t > 0) {
    System.out.println(t);
}`,
      good: `int t = 5;
while (t > 0) {
    System.out.println(t);
    t--;
}`,
      why: "Nothing in the bad body changes t, so t > 0 stays true forever and the program prints 5 endlessly. Always update the loop variable."
    },
    tip: "If asked when to pick while over for, say: while for 'until something happens' (reading input, retrying, waiting), for when you know the count. Clear reasoning beats a memorised definition.",
    check: {
      q: "int k = 10; while (k < 5) { k++; } What is k afterwards?",
      options: ["5", "10", "11", "The loop never ends"],
      answer: 1,
      why: "10 < 5 is false on the very first check, so the body runs zero times and k stays 10."
    }
  },
  {
    id: "do-while",
    title: "The do-while loop",
    icon: "🔁",
    hook: "A canteen kiosk must show its menu at least once before it can know whether you want to exit.",
    remember: "do-while is a tasting sample: you get one sip first, then decide whether to continue.",
    explain: [
      "do { body } while (condition); runs the body first and checks the condition afterwards. So the body always runs at least once, even if the condition is false from the start.",
      "This fits menus, 'try again?' prompts and input validation: you must show the menu or read the input before you can test it.",
      "Do not forget the semicolon after while (...). It is the one loop in Java that ends with one."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "▶️", t: "run body", s: "show menu, take a tap" },
        { i: "❓", t: "check", s: "choice != 0 ?" },
        { i: "↩️", t: "true", s: "go back and run body again" },
        { i: "🚪", t: "false", s: "leave the loop" }
      ]
    },
    code: {
      file: "KioskMenu",
      src: `public class KioskMenu {
    public static void main(String[] args) {
        int[] taps = {2, 1, 0};
        int t = 0;
        int choice;
        do {
            System.out.println("[1] Chai  [2] Coffee  [0] Exit");
            choice = taps[t++];
            if (choice == 1) System.out.println("-> Chai added");
            else if (choice == 2) System.out.println("-> Coffee added");
        } while (choice != 0);
        System.out.println("Bye! Items tapped: " + (t - 1));

        int stock = 0;
        do {
            System.out.println("do-while body ran once even with stock " + stock);
        } while (stock > 0);
        while (stock > 0) {
            System.out.println("never printed");
        }
        System.out.println("while body ran zero times");
    }
}`,
      output: `[1] Chai  [2] Coffee  [0] Exit
-> Coffee added
[1] Chai  [2] Coffee  [0] Exit
-> Chai added
[1] Chai  [2] Coffee  [0] Exit
Bye! Items tapped: 2
do-while body ran once even with stock 0
while body ran zero times`
    },
    behind: [
      ["javac", "do-while is the simplest loop in bytecode: the body starts at a label, the condition sits at the bottom, and one conditional jump goes back to the label. No extra goto is needed."],
      ["javac", "choice has no starting value, yet the code compiles. javac's definite assignment sees that the body, which always runs first, assigns choice before the condition reads it."],
      ["Runtime", "Real kiosks and console apps read a tap or a line here. We use a fixed array of taps so the program gives the same output every run."]
    ],
    rules: [
      "The body runs at least once.",
      "The condition is checked after each round.",
      "A semicolon is required after while (condition).",
      "Variables declared inside the body are not visible in the condition."
    ],
    mistake: {
      bad: `do {
    int pin = readPin();
} while (pin != 1234);`,
      good: `int pin;
do {
    pin = readPin();
} while (pin != 1234);`,
      why: "A variable declared inside the braces dies at the closing brace, so the condition cannot see it. Declare it before the loop and assign it inside."
    },
    tip: "The one-line answer interviewers want: while checks first and may run zero times, do-while checks last and runs at least once. Add a real example like a menu or a PIN retry to make it stick.",
    check: {
      q: "int c = 5; do { c++; } while (c < 3); What is c afterwards?",
      options: ["5", "6", "3", "The loop never ends"],
      answer: 1,
      why: "The body runs once before any check, making c 6. Then 6 < 3 is false, so the loop stops."
    }
  },
  {
    id: "for-loop",
    title: "The for loop",
    icon: "🏏",
    hook: "An over has exactly 6 balls. When you know the count up front, the for loop keeps the start, the stop and the step on one line.",
    remember: "A for loop is a metro ride: start station, end station, one stop each step.",
    explain: [
      "for (init; test; update) { body } puts the three parts of a counting loop together. init runs once, then test, body, update, test, body, update... until the test is false.",
      "Each part is flexible. You can count down, step by 3, declare two variables with a comma (int i = 0, j = 5) and update both (i++, j--).",
      "Any part can be left empty. Leave out the test and it is treated as true, so for (;;) is an infinite loop that you exit with break. A variable declared in init exists only inside the loop."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "1️⃣", t: "init", s: "int ball = 1 (runs once)" },
        { i: "❓", t: "test", s: "ball <= 6 ?" },
        { i: "🏏", t: "body", s: "bowl the ball" },
        { i: "➕", t: "update", s: "ball++ then back to test" }
      ]
    },
    code: {
      file: "OverCounter",
      src: `public class OverCounter {
    public static void main(String[] args) {
        for (int ball = 1; ball <= 6; ball++) {
            System.out.print("ball" + ball + " ");
        }
        System.out.println();

        for (int t = 10; t > 0; t -= 3) {
            System.out.print(t + " ");
        }
        System.out.println();

        for (int i = 0, j = 5; i < j; i++, j--) {
            System.out.println("i=" + i + " j=" + j);
        }

        int count = 0;
        for (;;) {
            count++;
            if (count == 4) break;
        }
        System.out.println("for(;;) stopped at " + count);

        int sum = 0;
        int k = 1;
        for (; k <= 100; k++) sum += k;
        System.out.println("1 to 100 = " + sum + ", k ended at " + k);
    }
}`,
      output: `ball1 ball2 ball3 ball4 ball5 ball6
10 7 4 1
i=0 j=5
i=1 j=4
i=2 j=3
for(;;) stopped at 4
1 to 100 = 5050, k ended at 101`
    },
    behind: [
      ["javac", "A for loop produces the same bytecode as the equivalent while: init, test that jumps out (if_icmpgt), body, update, goto back to the test. ball++ in the update is a single iinc."],
      ["javac", "for (;;) has no test at all, just a goto back. javac knows code after it is unreachable unless there is a break inside, and will reject such code."],
      ["Memory", "ball gets a slot in the stack frame only for the loop's lifetime. After the loop, javac reuses that same slot for t, then for i and j, keeping the frame small."]
    ],
    rules: [
      "init runs once; test runs before every round; update runs after every round.",
      "Use commas to declare or update several variables of the same type.",
      "An empty test means true; for (;;) needs a break or return to stop.",
      "Declare the counter in init when you do not need it after the loop."
    ],
    mistake: {
      bad: `for (int i = 0; i < 5; i++);
    System.out.println("Hi");`,
      good: `for (int i = 0; i < 5; i++) {
    System.out.println("Hi");
}`,
      why: "The semicolon gives the loop an empty body, so it spins 5 times doing nothing and then Hi prints once. Braces show exactly what repeats."
    },
    tip: "If asked to write an infinite loop, show both for (;;) and while (true), say they compile to the same goto, and mention you would always include a clear break condition in real code.",
    check: {
      q: "How many times does for (int i = 0; i < 10; i += 3) run its body?",
      options: ["3", "4", "10", "It never stops"],
      answer: 1,
      why: "i takes the values 0, 3, 6 and 9. The next value 12 fails i < 10, so the body runs 4 times."
    }
  },
  {
    id: "for-each",
    title: "The for-each loop",
    icon: "📋",
    hook: "Reading out every student's marks from the register, first to last, you do not care about row numbers, only the marks.",
    remember: "for-each is a ticket checker walking coach by coach, never skipping one.",
    explain: [
      "for (int m : marks) reads as 'for each m in marks'. Java hands you every element in order, with no index and no chance of going past the end.",
      "The loop variable is a copy of the element. Changing m inside the loop changes only the copy, not the array. To update elements you need a normal for loop with an index.",
      "It works on arrays and on any collection like a List. For a 2D array, the outer loop gives you each row (itself an array) and an inner for-each walks through that row."
    ],
    visual: {
      type: "cells",
      label: "int[] marks",
      values: ["72", "88", "65", "91"],
      hi: 1
    },
    code: {
      file: "MarksReport",
      src: `public class MarksReport {
    public static void main(String[] args) {
        int[] marks = {72, 88, 65, 91};
        int total = 0;
        for (int m : marks) {
            total += m;
        }
        System.out.println("Total = " + total + ", average = " + (total / marks.length));

        for (int m : marks) {
            m = m + 5;
        }
        System.out.println("After grace in for-each: " + marks[0]);

        for (int i = 0; i < marks.length; i++) {
            marks[i] += 5;
        }
        System.out.println("After grace with index: " + marks[0]);

        String[][] squads = {{"Rohit", "Virat"}, {"Bumrah", "Siraj", "Shami"}};
        for (String[] row : squads) {
            for (String player : row) {
                System.out.print(player + " ");
            }
            System.out.println("| " + row.length + " players");
        }
    }
}`,
      output: `Total = 316, average = 79
After grace in for-each: 72
After grace with index: 77
Rohit Virat | 2 players
Bumrah Siraj Shami | 3 players`
    },
    behind: [
      ["javac", "For an array, javac rewrites the for-each into a plain indexed loop: it saves the array and its length in hidden locals, then loads m = arr[i] with iaload on each round."],
      ["javac", "For a List or other Iterable, it becomes iterator() followed by a while loop on hasNext() and next(). That is why removing items inside a for-each over a list throws ConcurrentModificationException."],
      ["Memory", "m is its own slot in the stack frame. Each round copies one int from the array on the heap into that slot. Assigning to m overwrites the slot, never the heap."]
    ],
    rules: [
      "Use for-each when you need every element, in order, read-only.",
      "The loop variable is a copy; assigning to it does not change the array.",
      "No index, no reverse order, no skipping: use a normal for for those.",
      "For 2D arrays, the outer variable's type is a 1D array like String[]."
    ],
    mistake: {
      bad: `for (int m : marks) {
    m += 5;   // array unchanged
}`,
      good: `for (int i = 0; i < marks.length; i++) {
    marks[i] += 5;
}`,
      why: "m only holds a copy of each mark. To write back into the array you need the index, so use a classic for loop."
    },
    tip: "When asked for-each vs for, say for-each is safer and cleaner for reading, then name its three limits: no index, cannot modify the array slots, cannot remove from a list while looping. Mention it compiles to an iterator for collections.",
    check: {
      q: "Which of these can a for-each loop do?",
      options: ["Read every element in order", "Walk the array backwards", "Tell you the current index", "Replace elements in an int array"],
      answer: 0,
      why: "for-each only reads elements front to back. Going backwards, knowing the index or writing into the array all need a classic for loop."
    }
  },
  {
    id: "var-loops",
    title: "var in for and for-each loops",
    icon: "🪄",
    hook: "Your metro card app already knows the station list holds Strings. Why should you type String every single time?",
    remember: "var in a loop is autofill: Java knows the element type, you skip typing it.",
    explain: [
      "Since Java 10, var lets the compiler work out the type of a local variable from its starting value. It also works for the counter of a for loop and the variable of a for-each.",
      "var is not dynamic typing. The type is fixed at compile time and never changes: var i = 1 makes i an int forever, and assigning a String to it later is an error.",
      "Use it when the type is obvious from the right-hand side or long to type. Avoid it when it hides the type, like var x = getData(), where the reader cannot tell what comes back."
    ],
    visual: {
      type: "chips",
      cols: 2,
      items: [
        ["for (var i = 1; ...)", "i is int"],
        ["for (var d = 0.5; ...)", "d is double"],
        ["for (var s : String[])", "s is String"],
        ["for (var f : List<Integer>)", "f is Integer"],
        ["var x;", "error: no value to infer from"],
        ["var i = 0, j = 10;", "error: one variable per var"]
      ]
    },
    code: {
      file: "VarLoops",
      src: `import java.util.List;

public class VarLoops {
    public static void main(String[] args) {
        for (var i = 1; i <= 3; i++) {
            System.out.print(i + " ");
        }
        System.out.println();

        var stations = new String[] {"Majestic", "MG Road", "Indiranagar"};
        for (var s : stations) {
            System.out.print(s.toUpperCase() + " | ");
        }
        System.out.println();

        var fares = List.of(10, 20, 35);
        var sum = 0;
        for (var f : fares) {
            sum += f;
        }
        System.out.println("Fare total = " + sum);

        for (var d = 0.5; d < 2; d += 0.5) {
            System.out.print(d + " ");
        }
        System.out.println();
    }
}`,
      output: `1 2 3
MAJESTIC | MG ROAD | INDIRANAGAR |
Fare total = 65
0.5 1.0 1.5`
    },
    behind: [
      ["javac", "javac infers each type from the initializer and then forgets var completely. The bytecode for var i = 1 is identical to int i = 1; the class file has no trace of var."],
      ["Runtime", "Because everything is decided at compile time, var has zero runtime cost. There is no type checking or lookup while the program runs."],
      ["JVM", "In the fares loop f is an Integer, so sum += f compiles to a call to intValue() (unboxing) followed by iadd."]
    ],
    rules: [
      "var needs an initializer on the same line.",
      "One variable per var: no var i = 0, j = 10.",
      "var works only for local variables, loop variables and lambda parameters, not fields or method parameters.",
      "The inferred type is fixed; var is still static typing."
    ],
    mistake: {
      bad: `for (var i = 0, j = 10; i < j; i++, j--) { }`,
      good: `for (int i = 0, j = 10; i < j; i++, j--) { }`,
      why: "var is not allowed in a declaration with several variables. When you need two counters, write the type out."
    },
    tip: "If asked whether var makes Java dynamically typed like Python, say a firm no: the compiler fixes the type, and var is only a shortcut for writing it. Then add when you would and would not use it.",
    check: {
      q: "var total = 0; total += 2.5; What is total afterwards?",
      options: ["2.5", "2", "Compile error", "3"],
      answer: 1,
      why: "var total = 0 makes total an int. The compound += has a hidden cast back to int, so 0 + 2.5 = 2.5 is cut down to 2."
    }
  },
  {
    id: "nested-loops",
    title: "Nested loops",
    icon: "🧱",
    hook: "Hostel rooms: for every floor, visit every room. One loop inside another walks a whole grid.",
    remember: "Nested loops are a clock: the minute hand completes a full lap for each hour.",
    explain: [
      "A nested loop is a loop inside the body of another loop. For each single round of the outer loop, the inner loop runs completely, from start to finish.",
      "This is how you print patterns, build tables and walk 2D data: the outer loop picks the row, the inner loop goes across the columns. The inner limit can even depend on the outer variable, which gives triangles.",
      "Watch the cost. If the outer loop runs n times and the inner runs n times, the body runs n x n times. Double n and the work becomes four times bigger."
    ],
    visual: {
      type: "bars",
      unit: "runs",
      rows: [
        ["n = 2", 4, "2 x 2"],
        ["n = 4", 16, "4 x 4"],
        ["n = 6", 36, "6 x 6"],
        ["n = 8", 64, "8 x 8, double n means 4x work"]
      ]
    },
    code: {
      file: "PatternPrinter",
      src: `public class PatternPrinter {
    public static void main(String[] args) {
        for (int row = 1; row <= 4; row++) {
            for (int star = 1; star <= row; star++) {
                System.out.print("* ");
            }
            System.out.println();
        }

        for (int n = 2; n <= 4; n++) {
            for (int k = 1; k <= 5; k++) {
                System.out.printf("%4d", n * k);
            }
            System.out.println();
        }

        int steps = 0;
        for (int i = 0; i < 10; i++) {
            for (int j = 0; j < 10; j++) {
                steps++;
            }
        }
        System.out.println("10 x 10 loops ran the body " + steps + " times");
    }
}`,
      output: `*
* *
* * *
* * * *
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
10 x 10 loops ran the body 100 times`
    },
    behind: [
      ["javac", "Each loop is its own test-body-goto block, one placed inside the other. The inner counter is reset (iconst_1, istore) at the start of every outer round."],
      ["JVM", "The inner body is the hottest code in the program, so the JIT focuses there first and may unroll it, doing several rounds per jump to cut loop overhead."],
      ["CPU", "When walking 2D arrays, going row by row reads memory in order, which the CPU cache loves. Going column by column jumps around and can be several times slower."]
    ],
    rules: [
      "The inner loop finishes all its rounds for every single outer round.",
      "Use different counter names (row and col, i and j).",
      "Total body runs = outer rounds x inner rounds.",
      "For patterns, the outer loop is the line and the inner loop builds that line."
    ],
    mistake: {
      bad: `for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; i++)
        System.out.print(j);`,
      good: `for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++)
        System.out.print(j);`,
      why: "The inner loop updates i instead of j. j stays 0, so j < 3 is always true and the inner loop never ends. Copy-pasted loops often carry this bug."
    },
    tip: "When given a pattern question, describe it as 'outer loop for lines, inner loop for what is on each line' before coding, and state the time complexity O(n^2). Talking through the plan scores as much as the code.",
    check: {
      q: "for (int i = 0; i < 3; i++) for (int j = 0; j < i; j++) print(\"x\"); How many x are printed?",
      options: ["9", "6", "3", "0"],
      answer: 2,
      why: "For i = 0 the inner loop runs 0 times, for i = 1 once, for i = 2 twice. 0 + 1 + 2 = 3."
    }
  },
  {
    id: "break",
    title: "break and labelled break",
    icon: "🛑",
    hook: "Hunting for your token number in the list? The moment you find it you stop reading, you do not check the rest.",
    remember: "break is pulling the emergency chain: the loop stops at once, remaining rounds skipped.",
    explain: [
      "break immediately ends the nearest enclosing loop or switch. Execution continues with the first statement after it. It is perfect for searches: stop as soon as you find the answer.",
      "In nested loops a plain break only leaves the inner loop; the outer loop keeps going. To leave both at once, put a label before the outer loop (search:) and write break search;.",
      "A label is just a name followed by a colon in front of a loop. It is not a goto: you can only break out of a block you are inside, never jump somewhere random."
    ],
    visual: {
      type: "flow",
      steps: [
        { i: "🏷️", t: "search: outer loop", s: "row by row" },
        { i: "🔍", t: "inner loop", s: "seat by seat" },
        { i: "💺", t: "free seat found", s: "break search;" },
        { i: "➡️", t: "after the outer loop", s: "both loops are done" }
      ]
    },
    code: {
      file: "FindSeat",
      src: `public class FindSeat {
    public static void main(String[] args) {
        int[] tokens = {104, 117, 121, 133, 140};
        int wanted = 121;
        int foundAt = -1;
        for (int i = 0; i < tokens.length; i++) {
            System.out.println("checking " + tokens[i]);
            if (tokens[i] == wanted) {
                foundAt = i;
                break;
            }
        }
        System.out.println("Token " + wanted + " found at index " + foundAt);

        boolean[][] taken = {
            {true, true, true},
            {true, false, true},
            {false, true, true}
        };
        search:
        for (int row = 0; row < taken.length; row++) {
            for (int col = 0; col < taken[row].length; col++) {
                if (!taken[row][col]) {
                    System.out.println("First free seat: row " + row + ", col " + col);
                    break search;
                }
            }
        }
        System.out.println("Search finished");
    }
}`,
      output: `checking 104
checking 117
checking 121
Token 121 found at index 2
First free seat: row 1, col 1
Search finished`
    },
    behind: [
      ["javac", "break compiles to a single goto that jumps to the first instruction after the loop. There is no special break instruction and no runtime cost."],
      ["javac", "Labels never reach the class file. javac simply resolves break search into a goto aimed past the end of the labelled outer loop."],
      ["JVM", "Unlike throwing an exception to escape, a labelled break does not create any object or unwind the stack; it is just a jump inside the same method."]
    ],
    rules: [
      "break exits the nearest loop or switch only.",
      "Use a labelled break to exit several nested loops at once.",
      "A label must be directly in front of the statement it names.",
      "If a loop is getting many breaks, consider moving it into a method and using return."
    ],
    mistake: {
      bad: `for (int r = 0; r < 3; r++)
    for (int c = 0; c < 3; c++)
        if (free(r, c)) break;   // outer loop continues`,
      good: `outer:
for (int r = 0; r < 3; r++)
    for (int c = 0; c < 3; c++)
        if (free(r, c)) break outer;`,
      why: "A plain break only leaves the inner loop, so the outer loop moves to the next row and may find more seats. The label makes the break leave both loops."
    },
    tip: "If asked whether Java has goto, say goto is a reserved word that is not usable, and labelled break and continue cover its only good use: escaping nested loops in a structured way.",
    check: {
      q: "A break sits inside a switch, which is inside a for loop. What does it exit?",
      options: ["Both the switch and the loop", "Only the switch", "Only the current loop round", "The whole method"],
      answer: 1,
      why: "break exits the nearest enclosing loop or switch, and the switch is nearer. The for loop carries on with its next round."
    }
  },
  {
    id: "continue",
    title: "continue and labelled continue",
    icon: "⏭️",
    hook: "Working out average attendance, you skip the holidays: no class happened, so those days should not count.",
    remember: "continue is skipping a song in a playlist: this one ends, the next one starts.",
    explain: [
      "continue skips the rest of the current round and jumps to the next one. The loop does not end; only this round is cut short.",
      "In a for loop, continue jumps to the update part (i++) and then the test. In a while or do-while it jumps straight to the condition, so make sure the counter was already updated.",
      "A labelled continue, like continue outer;, skips the rest of the inner loop AND the rest of the outer round, and moves to the outer loop's next round."
    ],
    visual: {
      type: "cells",
      label: "int[] present (holiday days are skipped)",
      values: ["32", "0", "41", "38", "0", "45"],
      hi: 1
    },
    code: {
      file: "AttendanceScan",
      src: `public class AttendanceScan {
    public static void main(String[] args) {
        int[] present = {32, 0, 41, 38, 0, 45};
        int total = 0;
        int classes = 0;
        for (int day = 0; day < present.length; day++) {
            if (present[day] == 0) {
                System.out.println("Day " + (day + 1) + ": holiday, skipped");
                continue;
            }
            total += present[day];
            classes++;
        }
        System.out.println("Average attendance: " + (total / classes));

        outer:
        for (int row = 1; row <= 3; row++) {
            for (int col = 1; col <= 3; col++) {
                if (col > row) continue outer;
                System.out.print(row * col + " ");
            }
        }
        System.out.println();

        int n = 0;
        while (n < 6) {
            n++;
            if (n % 2 == 0) continue;
            System.out.print(n + " ");
        }
        System.out.println();
    }
}`,
      output: `Day 2: holiday, skipped
Day 5: holiday, skipped
Average attendance: 39
1 2 4 3 6 9
1 3 5`
    },
    behind: [
      ["javac", "continue in a for loop compiles to a goto aimed at the update instruction (iinc day 1), which then flows into the test. The rest of the body is jumped over."],
      ["javac", "In the while loop, continue becomes a goto to the condition check. That is why n++ is placed before it; otherwise n would never change."],
      ["javac", "continue outer becomes a goto to the outer loop's row++ update, skipping whatever was left of the inner loop."]
    ],
    rules: [
      "continue skips to the next round; break leaves the loop.",
      "In while loops, update the counter before any continue.",
      "continue is only allowed inside a loop, not in a plain switch.",
      "Use a label to continue an outer loop from inside an inner one."
    ],
    mistake: {
      bad: `int i = 0;
while (i < 5) {
    if (i == 2) continue;
    i++;
}`,
      good: `int i = 0;
while (i < 5) {
    i++;
    if (i == 2) continue;
}`,
      why: "When i reaches 2, continue jumps back to the condition before i++ runs. i is stuck at 2 forever. Move the update above the continue."
    },
    tip: "When asked break vs continue, use one image: break leaves the queue, continue lets the next person go. Then point out the while-loop infinite loop trap, which shows you have actually debugged one.",
    check: {
      q: "int sum = 0; for (int i = 1; i <= 5; i++) { if (i == 3) continue; sum += i; } What is sum?",
      options: ["15", "12", "3", "10"],
      answer: 1,
      why: "Every value except 3 is added: 1 + 2 + 4 + 5 = 12. The loop still reaches i = 4 and 5 because continue does not end it."
    }
  },
  {
    id: "return",
    title: "return: leaving a method early",
    icon: "↩️",
    hook: "If the chai urn is empty, the counter does not ask for your UPI PIN. It says sold out and stops right there.",
    remember: "return is the exit door: leave with an answer, the rest of the method is skipped.",
    explain: [
      "return ends the current method immediately and goes back to whoever called it. In a method with a return type it also hands back a value: return \"Sold out\";.",
      "Returning early keeps code flat. Check the bad cases first (sold out, low balance) and return straight away, so the main happy path is not buried under nested if-else blocks.",
      "In a void method a bare return; just exits. Inside a loop, return exits both the loop and the method in one go, which is often cleaner than break plus a flag."
    ],
    visual: {
      type: "stack",
      label: "call stack while serve() runs",
      frames: ["main()", "serve(10, 9, 15)  returns Need Rs 6 more"]
    },
    code: {
      file: "OrderDesk",
      src: `public class OrderDesk {
    static String serve(int stock, int wallet, int price) {
        if (stock == 0) {
            return "Sold out";
        }
        if (wallet < price) {
            return "Need Rs " + (price - wallet) + " more";
        }
        return "Here is your chai";
    }

    static int firstNegative(int[] values) {
        for (int i = 0; i < values.length; i++) {
            if (values[i] < 0) return i;
        }
        return -1;
    }

    static void greet(String name) {
        if (name == null) {
            System.out.println("No name, skipping greeting");
            return;
        }
        System.out.println("Hello, " + name);
    }

    public static void main(String[] args) {
        System.out.println(serve(0, 50, 15));
        System.out.println(serve(10, 9, 15));
        System.out.println(serve(10, 50, 15));
        System.out.println("First negative at " + firstNegative(new int[] {4, 7, -2, 9}));
        greet(null);
        greet("Ananya");
    }
}`,
      output: `Sold out
Need Rs 6 more
Here is your chai
First negative at 2
No name, skipping greeting
Hello, Ananya`
    },
    behind: [
      ["javac", "javac checks that every path through a non-void method ends in a return or a throw. Miss one and you get 'missing return statement'. Code placed right after a return is an 'unreachable statement' error."],
      ["JVM", "return compiles to ireturn for int, areturn for objects and plain return for void. It pops the current stack frame and pushes the value onto the caller's operand stack."],
      ["Memory", "When serve's frame is popped, its locals (stock, wallet, price) disappear instantly. Only the returned reference to the String survives, now held by main."],
      ["Runtime", "If a return sits inside a try with a finally block, the finally code still runs before the method actually leaves."]
    ],
    rules: [
      "return ends the method at once, including any loops it is inside.",
      "A non-void method must return a value of its type on every path.",
      "void methods can use a bare return; to exit early.",
      "Handle the special cases first with early returns, then write the main logic."
    ],
    mistake: {
      bad: `static int sign(int x) {
    if (x > 0) return 1;
    else if (x < 0) return -1;
}`,
      good: `static int sign(int x) {
    if (x > 0) return 1;
    else if (x < 0) return -1;
    return 0;
}`,
      why: "When x is 0 neither branch runs and the method has nothing to return. javac refuses with 'missing return statement'. Cover every path."
    },
    tip: "If asked about break vs return in a loop, say break leaves the loop but stays in the method, return leaves the whole method. Mention the guard clause style (early returns) as a clean-code habit.",
    check: {
      q: "What happens with: return total; System.out.println(\"done\");",
      options: ["done is printed, then the method returns", "The println is silently skipped", "Compile error: unreachable statement", "Runtime exception"],
      answer: 2,
      why: "javac knows nothing after a return can ever run in that block, so it rejects the println as an unreachable statement."
    }
  }
];
