// Warm-up before topic 1 (deck topic 0, portal /primer). Concepts live in data/learn/t00.js.
export default {
  id: 0,
  icon: "🌍",
  title: "Before Java: how code reaches the chip",
  minutes: 6,
  tagline: "Machine code, assembly, high-level languages, the translators in between, and how to read bytecode.",
  quiz: [
    { q: "Which list goes from lowest level to highest?", options: ["Java, assembly, machine code", "Machine code, assembly, Java", "Assembly, Java, machine code", "Java, machine code, assembly"], answer: 1, why: "Machine code is raw bits, assembly gives them names, and Java is written for people." },
    { q: "Is Java compiled or interpreted?", options: ["Only compiled", "Only interpreted", "Both: javac compiles to bytecode, the JVM interprets and JIT-compiles it", "Neither, the CPU reads .java files"], answer: 2, why: "Java is a hybrid: ahead-of-time to bytecode, then interpreted and JIT-compiled at run time." },
    { q: "What does istore_2 mean?", options: ["Store a String in slot 2", "Pop an int off the stack into local slot 2", "Push the number 2", "Call a method twice"], answer: 1, why: "i = int, store = stack to local slot, _2 = slot number 2." }
  ]
};
