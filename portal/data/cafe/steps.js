// Campus Cafe: one evolving project, step N belongs to topic N. Code lives in stepNN/CampusCafe.java.
export default [
  {
    step: 1,
    lessons: ["first-program", "how-java-runs", "literals", "identifiers"],
    topic: 1,
    icon: "☕",
    title: "Open the Cafe",
    goal: "Write the first Java program that greets every customer.",
    tryIt: ["Type a new name into String cafe and watch the neon sign change.", "Press the first two ▶ println buttons and read the console.", "Press both Combo buttons. Why does one say Rs.6025 and the other Rs.85?"],
    concepts: ["class", "main()", "String", "println()", "+ concat"],
    story: "The cafe opens its doors: a welcome board prints the name, opening hours, today's special and a combo price.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      }
    ],
    output: `Welcome to Campus Cafe!
Open daily: 8 AM to 8 PM
Today's special: Masala Dosa at Rs.60
Dosa + Coffee combo: Rs.85
`,
    nondeterministic: false,
    challenges: [
      "Add a line printing the closing message: See you tomorrow!",
      "Store the combo price in an int variable before printing it.",
      "Print \"Rs.\" + 60 + 25 and explain why it shows 6025."
    ],
    lineNotes: {
      "1": "The class is the container; its name must match the file name.",
      "2": "Java starts running the cafe from main().",
      "3": "A String variable holds the cafe name.",
      "4": "Another String keeps the opening hours.",
      "5": "Concatenation with + joins text pieces into one welcome line.",
      "6": "println prints the hours and moves to a new line.",
      "7": "A number joined to a String becomes text: Rs.60.",
      "8": "Brackets add the numbers first, so the combo shows Rs.85."
    }
  },
  {
    step: 2,
    lessons: ["arrays-1d", "characters", "booleans", "casting", "type-promotion", "floats"],
    topic: 2,
    icon: "📋",
    title: "Menu Board",
    goal: "Store the menu in arrays and print a neat board.",
    tryIt: ["Tap Masala Dosa: column [0] lights up in every array.", "Tap Mango Shake: same index [4], five different arrays.", "Press the three ▶ buttons: loop total, int division, (int) cast."],
    concepts: ["String[]", "double[]", "int[]", "char", "boolean", "(int) cast", "type promotion"],
    story: "The cafe now keeps its five items in parallel arrays and prints a tidy menu board with codes, prices and stock.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      }
    ],
    output: `Welcome to Campus Cafe! Open now: true
------------- MENU BOARD -------------
D1  Masala Dosa    F  Rs. 60.00  stock  5
P1  Paneer Roll    F  Rs. 80.00  stock  3
S1  Veg Sandwich   F  Rs. 50.00  stock  4
C1  Filter Coffee  B  Rs. 25.00  stock 10
M1  Mango Shake    B  Rs. 70.00  stock  2
--------------------------------------
Plates in stock: 24
Per item (int): 4, exact: 4.8
Student coffee: Rs.22.5 -> coin box takes Rs.22
First item is in section F, code D1
`,
    nondeterministic: false,
    challenges: [
      "Add a sixth item, Cold Coffee at Rs.90, to every array.",
      "Print the most expensive item using a loop and a max variable.",
      "Change totalStock to a long and see what output changes."
    ],
    lineNotes: {
      "4": "boolean stores true or false: is the cafe open?",
      "5": "An array of Strings: one short code per menu item.",
      "7": "char holds one character; F marks food, B marks beverages.",
      "8": "double stores prices; 60 is widened to 60.0 automatically.",
      "9": "int array counts plates left for each item.",
      "13": "Index loop walks all five items from 0 to 4.",
      "14": "printf pads columns so the menu board lines up.",
      "22": "int divided by int drops the fraction: 24 / 5 gives 4.",
      "23": "Casting one side to double promotes the division: 4.8.",
      "27": "10 percent off coffee gives 22.5, a double.",
      "28": "(int) cast cuts the .5 off, leaving 22.",
      "30": "Reading one char from the array: section F."
    }
  },
  {
    step: 3,
    lessons: ["for-loop", "if-else", "ternary", "switch", "for-each", "break", "continue"],
    topic: 3,
    icon: "🧾",
    title: "First Bill",
    goal: "Bill Aarav's order with loops, conditions and a switch.",
    tryIt: ["Tap dishes to build Aarav's bill: each tap runs qty[i]++.", "Keep adding until the subtotal crosses Rs.200: the if gives 10% off.", "Cross Rs.250 and the ternary ? : hands out a free cookie.", "Tap a payment (switch picks one case), then Print bill."],
    concepts: ["for", "if", "? :", "switch", "for-each", "break", "continue"],
    story: "The counter can bill a real order: line totals, 10 percent discount, 5 percent GST, three payment options and a low-stock alert.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      }
    ],
    output: `Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Items 5 | Subtotal Rs.250.00
Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250) | Collect at counter B
Payment options:
  UPI  Rs.236.25
  Card Rs.241.25 (Rs.5 fee)
  Cash Rs.236.00 (rounded)
Low stock alert: Paneer Roll (2 left)
`,
    nondeterministic: false,
    challenges: [
      "Add a Veg Sandwich to Aarav's order and check the new total.",
      "Give a free cookie at Rs.200 instead and watch the ternary change.",
      "Add case 'W' for a wallet with a Rs.2 cashback."
    ],
    lineNotes: {
      "6": "Aarav orders 2 Masala Dosa, 1 Paneer Roll and 2 Filter Coffee.",
      "13": "continue skips items Aarav did not order.",
      "14": "Line total is quantity times price.",
      "15": "Compound assignment reduces stock in the kitchen.",
      "20": "Enhanced for reads every quantity to count plates.",
      "24": "Spending Rs.200 or more earns a 10 percent discount.",
      "27": "GST is 5 percent of the discounted amount: Rs.11.25.",
      "29": "Ternary picks the cookie message in one line.",
      "30": "Modulus decides the pickup counter: odd tokens go to B.",
      "39": "switch jumps to the case for each payment code.",
      "43": "Card payments add a Rs.5 fee.",
      "47": "Cash is rounded to whole rupees: Rs.236.",
      "54": "First item below 3 plates triggers the alert, then break stops."
    }
  },
  {
    step: 4,
    lessons: ["class-fundamentals", "declaring-objects", "constructors", "this-keyword", "reference-assignment", "garbage-collection"],
    topic: 4,
    icon: "🍽️",
    title: "Objects Arrive",
    goal: "Model menu items and orders as objects with fields.",
    tryIt: ["Look at order → Order@...: a reference arrow pointing to one object.", "Tap dishes: every tap calls a method on that object, order.addItem().", "Press order.checkout(): the next customer gets a brand-new object (new address)."],
    concepts: ["class", "new", "constructor", "this", "references", "null", "GC"],
    story: "Menu items and orders become objects. An Order collects items and prints its own bill, and two references can share one coffee.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [["MenuItem", "5"], ["Order", "1"]],
        isNew: true
      },
      {
        name: "MenuItem",
        kind: "class",
        fields: ["~ code: String", "~ name: String", "~ price: double", "~ stock: int"],
        methods: ["~ MenuItem(String, String, double, int)", "~ describe(): String"],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Order",
        kind: "class",
        fields: ["~ customer: String", "~ token: int", "~ items: MenuItem[]", "~ qty: int[]", "~ count: int"],
        methods: [
          "~ Order(String, int)",
          "~ addItem(MenuItem, int): void",
          "~ subtotal(): double",
          "~ printBill(): double"
        ],
        extends: null,
        implements: [],
        has: [["MenuItem", "0..10"]],
        isNew: true
      }
    ],
    output: `---------------- MENU ----------------
D1  Masala Dosa    Rs. 60.00  stock  5
P1  Paneer Roll    Rs. 80.00  stock  3
S1  Veg Sandwich   Rs. 50.00  stock  4
C1  Filter Coffee  Rs. 25.00  stock 10
M1  Mango Shake    Rs. 70.00  stock  2
Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Subtotal Rs.250.00 | Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250)
Payment options:
  UPI  Rs.236.25
  Card Rs.241.25
  Cash Rs.236.00
Same object? true | coffee stock now 7
Trial item: X1  Cold Coffee    Rs. 90.00  stock  0
Trial dropped: Cold Coffee object is now eligible for GC
`,
    nondeterministic: false,
    challenges: [
      "Add a veg boolean field to MenuItem and show it in describe().",
      "Create a second Order for Diya with 1 Mango Shake.",
      "Print staffCup.name after setting coffee to null. Does it still work?"
    ],
    lineNotes: {
      "3": "An array of references, each pointing to a MenuItem object.",
      "4": "new builds an object on the heap and runs the constructor.",
      "12": "Each object describes itself using its own fields.",
      "15": "Aarav's order is an object with token 101.",
      "16": "Calling a method on the order object adds a line.",
      "19": "The order prints its bill and returns the total.",
      "32": "Copying a reference does not copy the object.",
      "33": "Change through staffCup is visible through coffee too.",
      "38": "No reference left, so the garbage collector may reclaim it.",
      "49": "this.code means the field; code alone is the parameter.",
      "70": "The order stores a reference to the shared menu item.",
      "72": "Adding to an order reduces that item's stock."
    }
  },
  {
    step: 5,
    lessons: ["access-control", "method-overloading", "static-keyword", "final-keyword", "recursion", "nested-inner-classes"],
    topic: 5,
    icon: "🔧",
    title: "Methods Level-Up",
    goal: "Use encapsulation, overloading, static, recursion and nested classes.",
    tryIt: ["Tap Filter Coffee twice: one line shows 2 x, and the Java panel shows overloaded addItem().", "Press undo: the newest line pops off first (a stack).", "Check out and watch the token go #101 → #102 (a static counter)."],
    concepts: ["private", "getters", "overloading", "static", "final", "recursion", "nested class"],
    story: "Orders get automatic tokens, an undo button, a recursive subtotal and a separate Bill object that knows the GST rate.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void", "~ static pay(Bill, char): double"],
        extends: null,
        implements: [],
        has: [["MenuItem", "5"], ["Order", "1..*"]],
        isNew: true
      },
      {
        name: "MenuItem",
        kind: "class",
        fields: ["- code: String", "- name: String", "- price: double", "- stock: int"],
        methods: [
          "~ getName(): String",
          "~ getPrice(): double",
          "~ getStock(): int",
          "~ reduceStock(int): void",
          "~ addStock(int): void",
          "~ describe(): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Order",
        kind: "class",
        fields: ["~ static nextToken: int", "- customer: String", "- token: int", "- lines: Line[]", "- top: int"],
        methods: [
          "~ getCustomer(): String",
          "~ getToken(): int",
          "~ addItem(MenuItem): void",
          "~ addItem(MenuItem, int): void",
          "~ undo(): Line",
          "~ subtotal(): double",
          "- sumFrom(int): double",
          "~ checkout(): Bill",
          "~ printLines(): void"
        ],
        extends: null,
        implements: [],
        has: [["Order.Line", "0..10"]],
        isNew: true
      },
      {
        name: "Order.Line",
        kind: "class",
        fields: ["~ item: MenuItem", "~ qty: int"],
        methods: ["~ amount(): double", "~ describe(): String"],
        extends: null,
        implements: [],
        has: [["MenuItem", "1"]],
        isNew: true
      },
      {
        name: "Bill",
        kind: "class",
        fields: ["~ static final GST_RATE: double", "- order: Order", "- subtotal, discount, gst, total: double"],
        methods: ["~ Bill(Order)", "~ getTotal(): double", "~ print(): void"],
        extends: null,
        implements: [],
        has: [["Order", "1"]],
        isNew: true
      }
    ],
    output: `---------------- MENU ----------------
D1  Masala Dosa    Rs. 60.00  stock  5
P1  Paneer Roll    Rs. 80.00  stock  3
S1  Veg Sandwich   Rs. 50.00  stock  4
C1  Filter Coffee  Rs. 25.00  stock 10
M1  Mango Shake    Rs. 70.00  stock  2
Undo -> removed 1 x Mango Shake    Rs.  70.00
Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Subtotal Rs.250.00 | Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250)
Payment options:
  UPI  Rs.236.25
  Card Rs.241.25
  Cash Rs.236.00
Next in queue: Diya gets token 102
Mango Shake stock after undo: 2
`,
    nondeterministic: false,
    challenges: [
      "Add an overload addItem(String code, int qty) that searches the menu.",
      "Write a recursive countdown that prints 3, 2, 1, Order ready!",
      "Make undo() safe when the order is empty."
    ],
    lineNotes: {
      "17": "Overloaded addItem: no quantity means one plate.",
      "19": "undo pops the last line off the stack.",
      "22": "checkout returns a brand new Bill object.",
      "29": "An object is passed as a parameter to a static method.",
      "32": "The static counter hands Diya the next token, 102.",
      "38": "A switch expression returns the amount to pay.",
      "47": "private fields can only be changed inside MenuItem.",
      "63": "static: one shared counter for every Order.",
      "67": "A static nested class: an order line lives inside Order.",
      "79": "Push: store the line, then move top up.",
      "82": "Pop: move top down, then take that line.",
      "88": "Base case stops the recursion when no lines remain.",
      "89": "Recursive call adds this line to the rest.",
      "99": "A constant shared by all bills that can never change."
    }
  },
  {
    step: 6,
    lessons: ["inheritance-basics", "abstract-classes", "super-constructor", "overriding", "object-class", "final-inheritance", "var-inheritance"],
    topic: 6,
    icon: "🥤",
    title: "Family of Items",
    goal: "Build a MenuItem family with inheritance and overriding.",
    tryIt: ["Switch the drink size to L: Beverage overrides price() and adds Rs.20.", "Food prices do not move: same method name, different class.", "Add a Large Mango Shake and read the Java panel."],
    concepts: ["abstract", "extends", "super()", "@Override", "toString()", "final method", "var"],
    story: "Food and Beverage now extend an abstract MenuItem. Drinks charge for size, and every item prints itself through dynamic dispatch.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void", "~ static pay(Bill, char): double"],
        extends: null,
        implements: [],
        has: [["MenuItem", "5"], ["Order", "1..*"]],
        isNew: true
      },
      {
        name: "MenuItem",
        kind: "abstract",
        fields: [
          "~ static showSteps: boolean",
          "- code: String",
          "- name: String",
          "- basePrice: double",
          "- stock: int"
        ],
        methods: [
          "~ abstract category(): String",
          "~ price(): double",
          "~ getName(): String",
          "~ getStock(): int",
          "~ final reduceStock(int): void",
          "+ toString(): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Food",
        kind: "class",
        fields: ["- veg: boolean"],
        methods: ["~ Food(String, String, double, int, boolean)", "~ category(): String"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Beverage",
        kind: "class",
        fields: ["- size: char"],
        methods: ["~ Beverage(String, String, double, int, char)", "~ category(): String", "~ price(): double"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Order",
        kind: "class",
        fields: ["~ static nextToken: int", "- customer: String", "- token: int", "- lines: Line[]", "- top: int"],
        methods: [
          "~ getCustomer(): String",
          "~ getToken(): int",
          "~ addItem(MenuItem): void",
          "~ addItem(MenuItem, int): void",
          "~ subtotal(): double",
          "- sumFrom(int): double",
          "~ checkout(): Bill",
          "~ printLines(): void"
        ],
        extends: null,
        implements: [],
        has: [["Order.Line", "0..10"]],
        isNew: true
      },
      {
        name: "Order.Line",
        kind: "class",
        fields: ["~ item: MenuItem", "~ qty: int"],
        methods: ["~ amount(): double", "~ describe(): String"],
        extends: null,
        implements: [],
        has: [["MenuItem", "1"]],
        isNew: true
      },
      {
        name: "Bill",
        kind: "class",
        fields: ["~ static final GST_RATE: double", "- order: Order", "- subtotal, discount, gst, total: double"],
        methods: ["~ Bill(Order)", "~ getTotal(): double", "~ print(): void"],
        extends: null,
        implements: [],
        has: [["Order", "1"]],
        isNew: false
      }
    ],
    output: `------------------- MENU -------------------
D1  Masala Dosa    Food/Veg Rs. 60.00  stock  5
P1  Paneer Roll    Food/Veg Rs. 80.00  stock  3
S1  Veg Sandwich   Food/Veg Rs. 50.00  stock  4
C1  Filter Coffee  Drink/S  Rs. 25.00  stock 10
M1  Mango Shake    Drink/S  Rs. 70.00  stock  2
Building a large coffee:
  1) MenuItem constructor: Filter Coffee
  2) Beverage constructor: size L
  price() via a MenuItem ref: Rs.45.00
Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Subtotal Rs.250.00 | Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250)
Payment options:
  UPI  Rs.236.25
  Card Rs.241.25
  Cash Rs.236.00
Next in queue: Diya gets token 102
`,
    nondeterministic: false,
    challenges: [
      "Add a Dessert class that extends MenuItem with a sugarFree flag.",
      "Order a medium Mango Shake and check the Rs.10 surcharge.",
      "Try overriding reduceStock in Food. What does the compiler say?"
    ],
    lineNotes: {
      "4": "A Food object stored in a MenuItem slot: upcasting.",
      "7": "A small Filter Coffee: size S adds nothing.",
      "11": "println calls toString(), which calls the real object's category().",
      "14": "var lets the compiler infer the type Beverage.",
      "16": "A Beverage IS-A MenuItem, so the reference fits.",
      "17": "Dynamic dispatch runs Beverage's price(): Rs.45 for large.",
      "46": "abstract: you cannot create a plain MenuItem object.",
      "54": "Every subclass must provide its own category.",
      "58": "final method: subclasses cannot change the stock rule.",
      "59": "Overriding toString controls how an item prints.",
      "64": "Food inherits name, price and stock from MenuItem.",
      "76": "super(...) runs the MenuItem constructor first.",
      "81": "Beverage overrides price() and reuses super.price()."
    }
  },
  {
    step: 7,
    lessons: ["defining-interfaces", "implementing-interfaces", "default-methods", "static-interface-methods", "private-interface-methods", "defining-packages"],
    topic: 7,
    icon: "💳",
    title: "Pay Any Way",
    goal: "Accept UPI, card or cash through one Payment interface.",
    tryIt: ["Tap each payment card: Payment.of() hands back a different class.", "Compare the totals: card adds Rs.5, cash rounds off.", "Check out and read which class actually paid."],
    concepts: ["interface", "implements", "default method", "static method", "private method", "packages"],
    story: "Payments become pluggable. The counter asks Payment.of(code) for the right class, and each one prints its own receipt.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [["MenuItem", "5"], ["Order", "1..*"]],
        isNew: true
      },
      {
        name: "MenuItem",
        kind: "abstract",
        fields: ["- code: String", "- name: String", "- basePrice: double", "- stock: int"],
        methods: [
          "~ abstract category(): String",
          "~ price(): double",
          "~ getName(): String",
          "~ getStock(): int",
          "~ final reduceStock(int): void",
          "+ toString(): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Food",
        kind: "class",
        fields: ["- veg: boolean"],
        methods: ["~ Food(String, String, double, int, boolean)", "~ category(): String"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Beverage",
        kind: "class",
        fields: ["- size: char"],
        methods: ["~ Beverage(String, String, double, int, char)", "~ category(): String", "~ price(): double"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Order",
        kind: "class",
        fields: ["~ static nextToken: int", "- customer: String", "- token: int", "- lines: Line[]", "- top: int"],
        methods: [
          "~ getCustomer(): String",
          "~ getToken(): int",
          "~ addItem(MenuItem): void",
          "~ addItem(MenuItem, int): void",
          "~ subtotal(): double",
          "- sumFrom(int): double",
          "~ checkout(): Bill",
          "~ printLines(): void"
        ],
        extends: null,
        implements: [],
        has: [["Order.Line", "0..10"]],
        isNew: false
      },
      {
        name: "Order.Line",
        kind: "class",
        fields: ["~ item: MenuItem", "~ qty: int"],
        methods: ["~ amount(): double", "~ describe(): String"],
        extends: null,
        implements: [],
        has: [["MenuItem", "1"]],
        isNew: false
      },
      {
        name: "Bill",
        kind: "class",
        fields: ["~ static final GST_RATE: double", "- order: Order", "- subtotal, discount, gst, total: double"],
        methods: ["~ Bill(Order)", "~ getTotal(): double", "~ print(): void"],
        extends: null,
        implements: [],
        has: [["Order", "1"]],
        isNew: false
      },
      {
        name: "Payment",
        kind: "interface",
        fields: [],
        methods: [
          "+ pay(double): double",
          "+ default receipt(double): String",
          "+ static of(char): Payment",
          "- rupees(double): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "UpiPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: true
      },
      {
        name: "CardPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: true
      },
      {
        name: "CashPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: true
      }
    ],
    output: `------------------- MENU -------------------
D1  Masala Dosa    Food/Veg Rs. 60.00  stock  5
P1  Paneer Roll    Food/Veg Rs. 80.00  stock  3
S1  Veg Sandwich   Food/Veg Rs. 50.00  stock  4
C1  Filter Coffee  Drink/S  Rs. 25.00  stock 10
M1  Mango Shake    Drink/S  Rs. 70.00  stock  2
Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Subtotal Rs.250.00 | Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250)
Payment options:
  UpiPayment: Rs.236.25
  CardPayment: Rs.241.25
  CashPayment: Rs.236.00
Next in queue: Diya gets token 102
`,
    nondeterministic: false,
    challenges: [
      "Add WalletPayment with Rs.2 cashback and a new code 'W'.",
      "Call Payment.of('X') and read the exception message.",
      "Override receipt() in CashPayment to add (rounded)."
    ],
    lineNotes: {
      "1": "In a real project these classes would live in three packages.",
      "23": "Interface type reference; the real class is chosen at runtime.",
      "24": "Calls the default method, which calls the right pay().",
      "117": "An interface is a contract: what a payment can do.",
      "118": "Abstract method: every payment must implement pay().",
      "119": "default method: shared code every payment gets for free.",
      "120": "static factory method that picks the payment class.",
      "125": "Unknown codes are rejected with an exception.",
      "128": "private interface helper, hidden from implementing classes.",
      "131": "UPI pays the exact total.",
      "132": "Card adds a Rs.5 fee.",
      "133": "Cash rounds to whole rupees with Math.round."
    }
  },
  {
    step: 8,
    lessons: ["try-catch", "finally", "throw", "throws", "custom-exceptions", "chained-exceptions"],
    topic: 8,
    icon: "🚨",
    title: "Handle Trouble",
    goal: "Survive out-of-stock and bad quantities without crashing.",
    tryIt: ["Tap Mango Shake three times. Only 2 are in stock!", "Read the red message: the code threw an exception and caught it.", "Press ok and keep ordering: the café did not crash."],
    concepts: ["try", "catch", "finally", "throw", "throws", "custom exception", "chained cause"],
    story: "Diya asks for 3 Mango Shakes but only 2 are left. The cafe catches the problem, explains why, and keeps serving.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [["MenuItem", "5"], ["Order", "1..*"]],
        isNew: true
      },
      {
        name: "MenuItem",
        kind: "abstract",
        fields: ["- code: String", "- name: String", "- basePrice: double", "- stock: int"],
        methods: [
          "~ abstract category(): String",
          "~ price(): double",
          "~ getName(): String",
          "~ getStock(): int",
          "~ final reduceStock(int): void throws OutOfStockException",
          "+ toString(): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Food",
        kind: "class",
        fields: ["- veg: boolean"],
        methods: ["~ Food(String, String, double, int, boolean)", "~ category(): String"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Beverage",
        kind: "class",
        fields: ["- size: char"],
        methods: ["~ Beverage(String, String, double, int, char)", "~ category(): String", "~ price(): double"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Order",
        kind: "class",
        fields: ["~ static nextToken: int", "- customer: String", "- token: int", "- lines: Line[]", "- top: int"],
        methods: [
          "~ getCustomer(): String",
          "~ addItem(MenuItem): void throws OrderFailedException",
          "~ addItem(MenuItem, int): void throws OrderFailedException",
          "~ subtotal(): double",
          "- sumFrom(int): double",
          "~ checkout(): Bill",
          "~ printLines(): void"
        ],
        extends: null,
        implements: [],
        has: [["Order.Line", "0..10"]],
        isNew: true
      },
      {
        name: "Order.Line",
        kind: "class",
        fields: ["~ item: MenuItem", "~ qty: int"],
        methods: ["~ amount(): double", "~ describe(): String"],
        extends: null,
        implements: [],
        has: [["MenuItem", "1"]],
        isNew: false
      },
      {
        name: "Bill",
        kind: "class",
        fields: ["~ static final GST_RATE: double", "- order: Order", "- subtotal, discount, gst, total: double"],
        methods: ["~ Bill(Order)", "~ getTotal(): double", "~ print(): void"],
        extends: null,
        implements: [],
        has: [["Order", "1"]],
        isNew: false
      },
      {
        name: "Payment",
        kind: "interface",
        fields: [],
        methods: [
          "+ pay(double): double",
          "+ default receipt(double): String",
          "+ static of(char): Payment",
          "- rupees(double): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "UpiPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "CardPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "CashPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "OutOfStockException",
        kind: "exception",
        fields: [],
        methods: ["~ OutOfStockException(String)"],
        extends: "Exception",
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "OrderFailedException",
        kind: "exception",
        fields: [],
        methods: ["~ OrderFailedException(String, Exception)"],
        extends: "Exception",
        implements: [],
        has: [],
        isNew: true
      }
    ],
    output: `------------------- MENU -------------------
D1  Masala Dosa    Food/Veg Rs. 60.00  stock  5
P1  Paneer Roll    Food/Veg Rs. 80.00  stock  3
S1  Veg Sandwich   Food/Veg Rs. 50.00  stock  4
C1  Filter Coffee  Drink/S  Rs. 25.00  stock 10
M1  Mango Shake    Drink/S  Rs. 70.00  stock  2
Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Subtotal Rs.250.00 | Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250)
Payment options:
  UpiPayment: Rs.236.25
  CardPayment: Rs.241.25
  CashPayment: Rs.236.00
FAILED: Token 102 could not add Mango Shake
  cause: Mango Shake: wanted 3, only 2 left
  Mango Shake stock now 2
REJECTED: Quantity must be at least 1, got 0
  Mango Shake stock now 2
Added 2 x Mango Shake for Diya
  Mango Shake stock now 0
`,
    nondeterministic: false,
    challenges: [
      "Make Diya order 2 Paneer Roll after Aarav. Does it fail?",
      "Add a catch for RuntimeException and test with qty -1.",
      "Print e.getCause().getClass().getSimpleName() in the first catch."
    ],
    lineNotes: {
      "3": "main declares it may pass on a checked exception.",
      "28": "Diya tries 3, then 0, then 2 Mango Shakes.",
      "29": "try wraps code that might throw.",
      "30": "This call can fail; the next line runs only on success.",
      "32": "First catch handles the order failure.",
      "34": "getCause() reveals the original OutOfStockException.",
      "35": "Second catch handles a zero quantity.",
      "37": "finally runs every time, success or failure.",
      "54": "throws warns callers that this method can fail.",
      "55": "Unchecked exception: zero plates is a programming mistake.",
      "56": "Checked custom exception when the kitchen runs out.",
      "100": "Order catches the low-level problem.",
      "101": "Wraps the cause into a higher-level exception: chaining.",
      "154": "A custom checked exception is just a class."
    }
  },
  {
    step: 9,
    lessons: ["implementing-runnable", "extending-thread", "isalive-join", "synchronization", "thread-states"],
    topic: 9,
    icon: "👨‍🍳",
    title: "Busy Kitchen",
    goal: "Cook dishes in parallel with threads, then wait for all.",
    tryIt: ["Add three different dishes and check out.", "Watch one chef thread per dish cook in parallel.", "The main thread waits in join() until every chef is done."],
    concepts: ["Thread", "Runnable", "start()", "sleep()", "join()", "synchronized", "getState()"],
    story: "Two chefs and a barista cook at the same time. Shorter jobs finish first, and main waits for everyone before closing.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [["MenuItem", "5"], ["Order", "1"], ["Chef", "2"]],
        isNew: true
      },
      {
        name: "MenuItem",
        kind: "abstract",
        fields: ["- code: String", "- name: String", "- basePrice: double", "- stock: int"],
        methods: [
          "~ abstract category(): String",
          "~ price(): double",
          "~ getName(): String",
          "~ final reduceStock(int): void throws OutOfStockException",
          "+ toString(): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      },
      {
        name: "Food",
        kind: "class",
        fields: ["- veg: boolean"],
        methods: ["~ Food(String, String, double, int, boolean)", "~ category(): String"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Beverage",
        kind: "class",
        fields: ["- size: char"],
        methods: ["~ Beverage(String, String, double, int, char)", "~ category(): String", "~ price(): double"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Order",
        kind: "class",
        fields: ["~ static nextToken: int", "- customer: String", "- token: int", "- lines: Line[]", "- top: int"],
        methods: [
          "~ addItem(MenuItem): void throws OrderFailedException",
          "~ addItem(MenuItem, int): void throws OrderFailedException",
          "~ subtotal(): double",
          "- sumFrom(int): double",
          "~ checkout(): Bill",
          "~ printLines(): void"
        ],
        extends: null,
        implements: [],
        has: [["Order.Line", "0..10"]],
        isNew: true
      },
      {
        name: "Order.Line",
        kind: "class",
        fields: ["~ item: MenuItem", "~ qty: int"],
        methods: ["~ amount(): double", "~ describe(): String"],
        extends: null,
        implements: [],
        has: [["MenuItem", "1"]],
        isNew: false
      },
      {
        name: "Bill",
        kind: "class",
        fields: ["~ static final GST_RATE: double", "- order: Order", "- subtotal, discount, gst, total: double"],
        methods: ["~ Bill(Order)", "~ getTotal(): double", "~ print(): void"],
        extends: null,
        implements: [],
        has: [["Order", "1"]],
        isNew: false
      },
      {
        name: "Payment",
        kind: "interface",
        fields: [],
        methods: [
          "+ pay(double): double",
          "+ default receipt(double): String",
          "+ static of(char): Payment",
          "- rupees(double): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "UpiPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "CardPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "CashPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "OutOfStockException",
        kind: "exception",
        fields: [],
        methods: ["~ OutOfStockException(String)"],
        extends: "Exception",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "OrderFailedException",
        kind: "exception",
        fields: [],
        methods: ["~ OrderFailedException(String, Exception)"],
        extends: "Exception",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Chef",
        kind: "class",
        fields: ["- static dishesCooked: int", "- dish: String", "- millis: int"],
        methods: [
          "~ Chef(String, String, int)",
          "+ run(): void",
          "~ static cook(String, int): void",
          "~ static synchronized ready(String): void"
        ],
        extends: "Thread",
        implements: [],
        has: [],
        isNew: true
      }
    ],
    output: `------------------- MENU -------------------
D1  Masala Dosa    Food/Veg Rs. 60.00  stock  5
P1  Paneer Roll    Food/Veg Rs. 80.00  stock  3
S1  Veg Sandwich   Food/Veg Rs. 50.00  stock  4
C1  Filter Coffee  Drink/S  Rs. 25.00  stock 10
M1  Mango Shake    Drink/S  Rs. 70.00  stock  2
Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Subtotal Rs.250.00 | Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250)
UpiPayment: Rs.236.25
CardPayment: Rs.241.25
CashPayment: Rs.236.00
Kitchen: Ravi is NEW, priority 10
  Meena priority 5 (normal)
  Ravi alive? true
  [Chef Meena] 1 x Paneer Roll ready, dishes cooked: 1
  [Barista] 2 x Filter Coffee ready, dishes cooked: 2
  [Chef Ravi] 2 x Masala Dosa ready, dishes cooked: 3
  Ravi is TERMINATED, alive? false
`,
    nondeterministic: false,
    challenges: [
      "Add Chef Kiran cooking Veg Sandwich in 200 ms. Where does it print?",
      "Remove ravi.join() and see when TERMINATED prints.",
      "Call ravi.run() instead of start(). What changes?"
    ],
    lineNotes: {
      "3": "join() and sleep() can be interrupted, so main declares it.",
      "23": "Ravi will need 400 ms for 2 Masala Dosa.",
      "24": "Meena only needs 100 ms, so she finishes first.",
      "25": "A Runnable lambda gives a thread its job.",
      "26": "Priority 10 is only a hint to the scheduler.",
      "27": "Before start() the thread is NEW.",
      "29": "start() launches three threads; main keeps going.",
      "30": "Ravi is still cooking, so isAlive() is true.",
      "31": "join() makes main wait until each cook is done.",
      "147": "One way to make a thread: extend Thread.",
      "150": "super(name) gives the thread a readable name.",
      "151": "run() holds the work; start() calls it on a new thread.",
      "153": "sleep pauses only this thread for the cooking time.",
      "156": "synchronized lets one thread at a time update the counter."
    }
  },
  {
    step: 10,
    lessons: ["enum-basics", "values-valueof", "numeric-wrappers", "autoboxing-basics", "integer-cache-trap"],
    topic: 10,
    icon: "🏷️",
    title: "Track Every Order",
    goal: "Track order status with an enum and use wrapper classes.",
    tryIt: ["Check out an order to see its status: PLACED.", "Press the status button to move it PREPARING → READY → SERVED.", "ordinal() is just the position of each enum value: 0, 1, 2, 3."],
    concepts: ["enum", "values()", "valueOf()", "Integer.parseInt", "autoboxing", "unboxing", "Integer cache"],
    story: "Kiosk quantities arrive as text and get parsed. Each order moves PLACED to SERVED through an enum, and tokens go into an ArrayList.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [["MenuItem", "5"], ["Order", "1..*"]],
        isNew: true
      },
      {
        name: "MenuItem",
        kind: "abstract",
        fields: ["- code: String", "- name: String", "- basePrice: double", "- stock: int"],
        methods: [
          "~ abstract category(): String",
          "~ price(): double",
          "~ getName(): String",
          "~ final reduceStock(int): void throws OutOfStockException",
          "+ toString(): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Food",
        kind: "class",
        fields: ["- veg: boolean"],
        methods: ["~ Food(String, String, double, int, boolean)", "~ category(): String"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Beverage",
        kind: "class",
        fields: ["- size: char"],
        methods: ["~ Beverage(String, String, double, int, char)", "~ category(): String", "~ price(): double"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Order",
        kind: "class",
        fields: [
          "~ static nextToken: int",
          "- customer: String",
          "- token: int",
          "- status: OrderStatus",
          "- lines: Line[]",
          "- top: int"
        ],
        methods: [
          "~ getToken(): int",
          "~ getStatus(): OrderStatus",
          "~ advance(): OrderStatus",
          "~ addItem(MenuItem, int): void throws OrderFailedException",
          "~ subtotal(): double",
          "- sumFrom(int): double",
          "~ checkout(): Bill",
          "~ printLines(): void"
        ],
        extends: null,
        implements: [],
        has: [["Order.Line", "0..10"], ["OrderStatus", "1"]],
        isNew: true
      },
      {
        name: "Order.Line",
        kind: "class",
        fields: ["~ item: MenuItem", "~ qty: int"],
        methods: ["~ amount(): double", "~ describe(): String"],
        extends: null,
        implements: [],
        has: [["MenuItem", "1"]],
        isNew: false
      },
      {
        name: "Bill",
        kind: "class",
        fields: ["~ static final GST_RATE: double", "- order: Order", "- subtotal, discount, gst, total: double"],
        methods: ["~ Bill(Order)", "~ getTotal(): double", "~ print(): void"],
        extends: null,
        implements: [],
        has: [["Order", "1"]],
        isNew: false
      },
      {
        name: "Payment",
        kind: "interface",
        fields: [],
        methods: [
          "+ pay(double): double",
          "+ default receipt(double): String",
          "+ static of(char): Payment",
          "- rupees(double): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "UpiPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "CardPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "CashPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "OutOfStockException",
        kind: "exception",
        fields: [],
        methods: ["~ OutOfStockException(String)"],
        extends: "Exception",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "OrderFailedException",
        kind: "exception",
        fields: [],
        methods: ["~ OrderFailedException(String, Exception)"],
        extends: "Exception",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "OrderStatus",
        kind: "enum",
        fields: ["PLACED", "COOKING", "READY", "SERVED", "- label: String"],
        methods: ["~ OrderStatus(String)", "~ label(): String", "~ next(): OrderStatus"],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      }
    ],
    output: `------------------- MENU -------------------
D1  Masala Dosa    Food/Veg Rs. 60.00  stock  5
P1  Paneer Roll    Food/Veg Rs. 80.00  stock  3
S1  Veg Sandwich   Food/Veg Rs. 50.00  stock  4
C1  Filter Coffee  Drink/S  Rs. 25.00  stock 10
M1  Mango Shake    Drink/S  Rs. 70.00  stock  2
Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Subtotal Rs.250.00 | Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250)
UpiPayment: Rs.236.25
CardPayment: Rs.241.25
CashPayment: Rs.236.00
Status: PLACED > COOKING > READY > SERVED | valueOf("READY") is step 2
  > Dosa on the tawa
  > Ready at the counter
  > Enjoy your meal
Tokens [101, 102] | gap 1
127 == 127? true | 128 == 128? false | equals? true
Is '2' a letter? false
Takeaway? true
`,
    nondeterministic: false,
    challenges: [
      "Add a PACKED status between READY and SERVED.",
      "Parse \"two\" with Integer.parseInt and catch the exception.",
      "Compare c.equals(d) and c == d with 1000."
    ],
    lineNotes: {
      "16": "Kiosk input arrives as text, not numbers.",
      "19": "Wrapper class method turns \"2\" into the int 2.",
      "25": "values() returns every constant in declaration order.",
      "26": "valueOf turns text into the READY constant.",
      "27": "Enums compare safely with == and !=.",
      "28": "Collections hold objects, so ints are stored as Integer.",
      "29": "Autoboxing wraps int 101 into an Integer object.",
      "31": "Unboxing turns Integers back into ints for subtraction.",
      "32": "Small Integers come from a cache; 128 makes new objects.",
      "34": "Character wrapper tests a char: '2' is a digit.",
      "35": "parseBoolean ignores case, so TRUE becomes true.",
      "80": "Every new order starts as PLACED.",
      "154": "Each constant passes a label to the enum constructor.",
      "158": "next() moves to the following status, stopping at SERVED."
    }
  },
  {
    step: 11,
    lessons: ["simple-generic-class", "two-type-parameters", "bounded-types", "general-form", "generics-type-safety"],
    topic: 11,
    icon: "🎁",
    title: "Generic Trays",
    goal: "Reuse type-safe Tray and Pair classes for any item.",
    tryIt: ["Choose Tray<Food> and try adding a coffee: the compiler refuses.", "Switch to Tray<MenuItem>: food and drinks both fit.", "Fill a Tray<Beverage> with drinks only."],
    concepts: ["Tray<T>", "Pair<K, V>", "bounded type", "diamond <>", "type safety", "instanceof pattern"],
    story: "The grand finale: the full cafe runs end to end, and plates and cups are sorted onto type-safe generic trays.",
    uml: [
      {
        name: "CampusCafe",
        kind: "class",
        fields: [],
        methods: ["+ static main(String[]): void"],
        extends: null,
        implements: [],
        has: [["MenuItem", "5"], ["Order", "1"], ["Tray", "2"]],
        isNew: true
      },
      {
        name: "MenuItem",
        kind: "abstract",
        fields: ["- code: String", "- name: String", "- basePrice: double", "- stock: int"],
        methods: [
          "~ abstract category(): String",
          "~ price(): double",
          "~ getName(): String",
          "~ final reduceStock(int): void throws OutOfStockException",
          "+ toString(): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Food",
        kind: "class",
        fields: ["- veg: boolean"],
        methods: ["~ Food(String, String, double, int, boolean)", "~ category(): String"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Beverage",
        kind: "class",
        fields: ["- size: char"],
        methods: ["~ Beverage(String, String, double, int, char)", "~ category(): String", "~ price(): double"],
        extends: "MenuItem",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Order",
        kind: "class",
        fields: [
          "~ static nextToken: int",
          "- customer: String",
          "- token: int",
          "- status: OrderStatus",
          "- lines: ArrayList<Pair<MenuItem, Integer>>"
        ],
        methods: [
          "~ getStatus(): OrderStatus",
          "~ advance(): OrderStatus",
          "~ getLines(): ArrayList<Pair<MenuItem, Integer>>",
          "~ addItem(MenuItem, int): void throws OrderFailedException",
          "~ subtotal(): double",
          "- sumFrom(int): double",
          "~ checkout(): Bill",
          "~ printLines(): void"
        ],
        extends: null,
        implements: [],
        has: [["Pair", "0..*"], ["OrderStatus", "1"]],
        isNew: true
      },
      {
        name: "Bill",
        kind: "class",
        fields: ["~ static final GST_RATE: double", "- order: Order", "- subtotal, discount, gst, total: double"],
        methods: ["~ Bill(Order)", "~ getTotal(): double", "~ print(): void"],
        extends: null,
        implements: [],
        has: [["Order", "1"]],
        isNew: false
      },
      {
        name: "Payment",
        kind: "interface",
        fields: [],
        methods: [
          "+ pay(double): double",
          "+ default receipt(double): String",
          "+ static of(char): Payment",
          "- rupees(double): String"
        ],
        extends: null,
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "UpiPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "CardPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "CashPayment",
        kind: "class",
        fields: [],
        methods: ["+ pay(double): double"],
        extends: null,
        implements: ["Payment"],
        has: [],
        isNew: false
      },
      {
        name: "OutOfStockException",
        kind: "exception",
        fields: [],
        methods: ["~ OutOfStockException(String)"],
        extends: "Exception",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "OrderFailedException",
        kind: "exception",
        fields: [],
        methods: ["~ OrderFailedException(String, Exception)"],
        extends: "Exception",
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "OrderStatus",
        kind: "enum",
        fields: ["PLACED", "COOKING", "READY", "SERVED", "- label: String"],
        methods: ["~ OrderStatus(String)", "~ label(): String", "~ next(): OrderStatus"],
        extends: null,
        implements: [],
        has: [],
        isNew: false
      },
      {
        name: "Tray<T extends MenuItem>",
        kind: "generic",
        fields: ["- items: ArrayList<T>"],
        methods: ["~ add(T, int): void", "~ get(int): T", "~ size(): int", "~ total(): double"],
        extends: null,
        implements: [],
        has: [["MenuItem", "0..*"]],
        isNew: true
      },
      {
        name: "Pair<K, V>",
        kind: "generic",
        fields: ["- key: K", "- value: V"],
        methods: ["~ key(): K", "~ value(): V"],
        extends: null,
        implements: [],
        has: [],
        isNew: true
      }
    ],
    output: `============ CAMPUS CAFE MENU ============
D1  Masala Dosa    Food/Veg Rs. 60.00  stock  5
P1  Paneer Roll    Food/Veg Rs. 80.00  stock  3
S1  Veg Sandwich   Food/Veg Rs. 50.00  stock  4
C1  Filter Coffee  Drink/S  Rs. 25.00  stock 10
M1  Mango Shake    Drink/S  Rs. 70.00  stock  2
Token 101 | Customer: Aarav
  2 x Masala Dosa    Rs. 120.00
  1 x Paneer Roll    Rs.  80.00
  2 x Filter Coffee  Rs.  50.00
Subtotal Rs.250.00 | Discount Rs.25.00 | GST Rs.11.25
TOTAL Rs.236.25 | No cookie (spend Rs.250)
UpiPayment: Rs.236.25
CardPayment: Rs.241.25
CashPayment: Rs.236.00
Plates tray: 3 items, Rs.200.00, first Masala Dosa
Cups tray  : 2 items, Rs.50.00
  > Dosa on the tawa
  > Ready at the counter
  > Enjoy your meal
Thank you for visiting Campus Cafe!
`,
    nondeterministic: false,
    challenges: [
      "Create a Tray<Beverage> for Diya and add 2 Mango Shake.",
      "Try plates.add(menu[3], 1). Read the compiler error.",
      "Add a Pair<String, Double> for the Card fee line."
    ],
    lineNotes: {
      "24": "A Tray that accepts only Food; <> infers the type.",
      "25": "The same Tray class, now holding only Beverages.",
      "26": "Each order line is a Pair of item and quantity.",
      "27": "Pattern matching checks the type and names it in one step.",
      "30": "get returns Food directly; generics remove the cast.",
      "31": "Generic total() works for any Tray of MenuItems.",
      "80": "Generic collection of generic Pairs replaces the Line array.",
      "91": "qty is autoboxed to Integer to fit the Pair.",
      "102": "value() returns Integer, unboxed into an int.",
      "156": "Bounded type: T must be MenuItem or a subclass.",
      "159": "Returns T, so callers get the exact item type.",
      "161": "The bound guarantees every T has price().",
      "164": "Two type parameters: key and value can be different types.",
      "167": "Returns the key with its real type, no casting."
    }
  }
];
