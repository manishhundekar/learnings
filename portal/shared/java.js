// Shared by the portal (ESM import) and the deck (bundled by scripts/sync.mjs into presentation/shared.js).
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const JKW = "abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|record|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|var|void|volatile|while|true|false|null";
const JTOK = new RegExp(`(//.*$)|("(?:\\\\.|[^"\\\\])*")|('(?:\\\\.|[^'\\\\])*')|(@\\w+)|\\b(${JKW})\\b|\\b(\\d[\\d_]*(?:\\.\\d+)?[LlfFdD]?)\\b|\\b([A-Z]\\w*)\\b`, "gm");

export function highlightLine(line) {
  let out = "";
  let last = 0;
  line.replace(JTOK, (m, com, str, chr, ann, kw, num, ty, idx) => {
    out += esc(line.slice(last, idx));
    const cls = com ? "c" : str || chr ? "s" : ann ? "an" : kw ? "k" : num ? "n" : "ty";
    out += `<span class="${cls}">${esc(m)}</span>`;
    last = idx + m.length;
    return m;
  });
  return out + esc(line.slice(last));
}

export function highlightJava(src) {
  return String(src).split("\n").map((l) => `<span class="ln">${highlightLine(l) || " "}</span>`).join("");
}

const LEX = [
  ["comment", /^\/\/.*/],
  ["string", /^"(?:\\.|[^"\\])*"/],
  ["char", /^'(?:\\.|[^'\\])*'/],
  ["number", /^\d[\d_]*(?:\.\d+)?[LlfFdD]?/],
  ["word", /^[A-Za-z_$][\w$]*/],
  ["operator", /^(?:>>>=|<<=|>>=|>>>|\+\+|--|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|->|::|[+\-*/%=<>!&|^~?:])/],
  ["separator", /^[(){}[\];,.@]/]
];
const KWSET = new Set(JKW.split("|"));
const LITWORDS = new Set(["true", "false", "null"]);

// Splits one source line into the tokens javac's lexer would see.
export function lexLine(line) {
  const out = [];
  let s = line;
  while (s.length) {
    const ws = s.match(/^\s+/);
    if (ws) { s = s.slice(ws[0].length); continue; }
    let hit = null;
    for (const [kind, re] of LEX) {
      const m = s.match(re);
      if (m) { hit = [kind, m[0]]; break; }
    }
    if (!hit) hit = ["other", s[0]];
    let [kind, v] = hit;
    if (kind === "word") kind = LITWORDS.has(v) ? "literal" : KWSET.has(v) ? "keyword" : "identifier";
    if (kind === "string" || kind === "char" || kind === "number") kind = "literal";
    out.push({ kind, v });
    s = s.slice(v.length);
  }
  return out;
}

const OPS = [
  [/^aload(_\d)?$/, "push an object reference from a local variable slot onto the operand stack"],
  [/^astore(_\d)?$/, "pop a reference and store it into a local variable slot"],
  [/^[il]load(_\d)?$/, "push a whole-number local variable onto the operand stack"],
  [/^[il]store(_\d)?$/, "pop a whole number and store it into a local variable slot"],
  [/^[fd]load(_\d)?$/, "push a decimal local variable onto the operand stack"],
  [/^[fd]store(_\d)?$/, "pop a decimal and store it into a local variable slot"],
  [/^iconst_(m1|\d)$/, "push a tiny int constant (-1 to 5) baked into the opcode itself"],
  [/^[ld]const_\d$/, "push a small long or double constant"],
  [/^fconst_\d$/, "push a small float constant"],
  [/^aconst_null$/, "push null (a reference to nothing)"],
  [/^bipush$/, "push a byte-sized int constant (-128 to 127)"],
  [/^sipush$/, "push a short-sized int constant (-32768 to 32767)"],
  [/^ldc(_w|2_w)?$/, "load a constant (String, big number) from the class constant pool"],
  [/^new$/, "allocate memory for a new object on the heap (fields get default values)"],
  [/^dup$/, "duplicate the top of the operand stack (keeps a copy of the new reference)"],
  [/^dup_x1|dup2.*$/, "duplicate stack values (used for compound assignments)"],
  [/^pop2?$/, "throw away the value on top of the operand stack"],
  [/^swap$/, "swap the top two operand stack values"],
  [/^invokespecial$/, "call a constructor, private method or super method (no dynamic lookup)"],
  [/^invokevirtual$/, "call an instance method, picked at runtime from the object's real class (vtable)"],
  [/^invokestatic$/, "call a static method that belongs to the class, no object needed"],
  [/^invokeinterface$/, "call a method through an interface type (itable lookup at runtime)"],
  [/^invokedynamic$/, "bootstrap code at runtime: used for string concatenation and lambdas"],
  [/^getstatic$/, "read a static field (one copy per class, e.g. System.out)"],
  [/^putstatic$/, "write a static field shared by all objects of the class"],
  [/^getfield$/, "read a field from the object whose reference is on the stack"],
  [/^putfield$/, "write a value into a field of an object on the heap"],
  [/^[il]add$/, "pop two numbers, push their sum"],
  [/^[fd]add$/, "pop two decimals, push their sum (IEEE-754 maths)"],
  [/^[ilfd]sub$/, "pop two numbers, push a minus b"],
  [/^[ilfd]mul$/, "pop two numbers, push their product"],
  [/^[il]div$/, "integer division: the fraction is cut off, divide by zero throws ArithmeticException"],
  [/^[fd]div$/, "decimal division (divide by zero gives Infinity, not an exception)"],
  [/^[ilfd]rem$/, "remainder after division (the % operator)"],
  [/^[ilfd]neg$/, "negate the number on top of the stack"],
  [/^iinc$/, "add a constant straight into a local int slot (i++ and i += 2), no stack needed"],
  [/^[il](and|or|xor)$/, "bitwise AND / OR / XOR on the binary digits"],
  [/^[il]sh[lr]$/, "shift bits left or right (sign is kept on the right shift)"],
  [/^[il]ushr$/, "unsigned right shift: zeros come in from the left"],
  [/^(i2[ldf]|l2[idf]|f2[ild]|d2[ilf])$/, "convert between number types (widening or a cast)"],
  [/^i2[bcs]$/, "narrow an int to byte, char or short: extra high bits are chopped off"],
  [/^[lfd]cmp[lg]?$/, "compare two long/float/double values, push -1, 0 or 1"],
  [/^if_icmp(eq|ne|lt|ge|gt|le)$/, "compare two ints and jump to another instruction if the test holds"],
  [/^if_acmp(eq|ne)$/, "compare two references (are they the SAME object?) and maybe jump"],
  [/^if(eq|ne|lt|ge|gt|le)$/, "test one int against zero (false is 0) and maybe jump"],
  [/^if(non)?null$/, "jump if the reference is (not) null"],
  [/^goto(_w)?$/, "jump unconditionally (loops jump back to their check)"],
  [/^(table|lookup)switch$/, "jump table for a switch: picks the branch in one step"],
  [/^[ilfda]?return$/, "finish the method: pop this frame and hand the value (if any) back to the caller"],
  [/^athrow$/, "throw the exception object: the JVM searches the exception table, frame by frame"],
  [/^checkcast$/, "check the object really is this type (inserted for casts and generics)"],
  [/^instanceof$/, "push 1 if the object is of this type, else 0"],
  [/^newarray$/, "allocate an array of primitives on the heap (all zeros)"],
  [/^anewarray$/, "allocate an array of references on the heap (all null)"],
  [/^multianewarray$/, "allocate a multi-dimensional array"],
  [/^arraylength$/, "read the length stored in the array header"],
  [/^[ilfdabcs]aload$/, "read one element of an array (bounds are checked first)"],
  [/^[ilfdabcs]astore$/, "write one element of an array (bounds are checked first)"],
  [/^monitorenter$/, "take the object's lock (synchronized block starts)"],
  [/^monitorexit$/, "release the object's lock"],
  [/^nop$/, "do nothing"]
];

export function explainOp(op) {
  for (const [re, txt] of OPS) if (re.test(op)) return txt;
  return "a JVM instruction";
}

export const LEX_INFO = {
  keyword: "reserved word with a fixed meaning",
  identifier: "a name you chose (class, variable, method)",
  literal: "a fixed value written in the code",
  operator: "does maths, comparison or assignment",
  separator: "punctuation that shapes the code",
  comment: "ignored by the compiler",
  other: "symbol"
};

export const PRIM_BITS = { byte: 8, short: 16, char: 16, int: 32, long: 64, float: 32, double: 64, boolean: 1 };
