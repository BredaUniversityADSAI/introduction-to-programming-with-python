// Interactive figure for "Computer Literacy" (modules/2_infrastructure/02_computer_literacy.qmd):
// what happens when you run three lines of Python, in six stages.
//
// Every `.hood-demo` element on the page becomes one figure. The tokens, the tree and the
// bytecode are the real output of tokenize, ast and dis for EXAMPLE in Python 3.14.4
// (other versions name some instructions differently). Stage 5 runs the bytecode one
// instruction at a time, with the stack and the names, as CPython's interpreter loop does.
// The element also gets the class fit-demo, for the card and button styles in styles.css;
// its own styles are in the "Under the hood" block at the end of styles.css.

(() => {
  "use strict";

  const EXAMPLE = "price = 4\ntotal = price * 3\nprint(total)";

  const TOKENS = [
    ["NAME", "price"], ["OP", "="], ["NUMBER", "4"],
    ["NAME", "total"], ["OP", "="], ["NAME", "price"], ["OP", "*"], ["NUMBER", "3"],
    ["NAME", "print"], ["OP", "("], ["NAME", "total"], ["OP", ")"],
  ];

  const TREE = [
    "Module",
    "├── Assign",
    "│   ├── target: Name price",
    "│   └── value:  Constant 4",
    "├── Assign",
    "│   ├── target: Name total",
    "│   └── value:  BinOp",
    "│               ├── Name price",
    "│               ├── Mult (*)",
    "│               └── Constant 3",
    "└── Expr",
    "    └── Call",
    "        ├── function: Name print",
    "        └── argument: Name total",
  ].join("\n");

  // [line, instruction, argument, what it does, function(state)]
  const BYTECODE = [
    [0, "RESUME", "0", "Start of the program. Nothing visible happens.", () => {}],
    [1, "LOAD_SMALL_INT", "4", "Put the number 4 on the stack.", (st) => st.stack.push("4")],
    [1, "STORE_NAME", "0 (price)", "Take the top of the stack, and store it under the name price.",
      (st) => { st.names.price = st.stack.pop(); }],
    [2, "LOAD_NAME", "0 (price)", "Look up the name price, and put its value on the stack.",
      (st) => st.stack.push(st.names.price)],
    [2, "LOAD_SMALL_INT", "3", "Put the number 3 on the stack.", (st) => st.stack.push("3")],
    [2, "BINARY_OP", "5 (*)", "Take the two top values, multiply them, and put the result on the stack.",
      (st) => { const b = st.stack.pop(); const a = st.stack.pop(); st.stack.push(String(Number(a) * Number(b))); }],
    [2, "STORE_NAME", "1 (total)", "Take the top of the stack, and store it under the name total.",
      (st) => { st.names.total = st.stack.pop(); }],
    [3, "LOAD_NAME", "2 (print)", "Look up the name print: a function that is built into Python.",
      (st) => st.stack.push("print")],
    [3, "PUSH_NULL", "", "Put an empty marker on the stack, which a function call needs.",
      (st) => st.stack.push("NULL")],
    [3, "LOAD_NAME", "1 (total)", "Look up the name total, and put its value on the stack.",
      (st) => st.stack.push(st.names.total)],
    [3, "CALL", "1", "Call print with 1 argument. print asks the operating system to show the text. Its result, None, goes on the stack.",
      (st) => { const arg = st.stack.pop(); st.stack.pop(); st.stack.pop(); st.output.push(arg); st.stack.push("None"); }],
    [3, "POP_TOP", "", "Throw away the top of the stack: nobody uses the result of print.",
      (st) => st.stack.pop()],
    [3, "LOAD_CONST", "1 (None)", "Put None on the stack: the end of the program.", (st) => st.stack.push("None")],
    [3, "RETURN_VALUE", "", "The program is finished.", (st) => { st.stack.pop(); st.done = true; }],
  ];

  const STAGES = [
    {
      short: "Your code",
      title: "1. Your code is text",
      text: "You type three lines in a cell or a file. For the computer, this is only a series of characters: the letters p, r, i, c, e, a space, an equals sign, and so on. The CPU can't run text. The Python interpreter, itself a program, turns it into something that can run, in the next four stages.",
      view: () => pre(EXAMPLE),
    },
    {
      short: "Tokenizer",
      title: "2. The tokenizer cuts the text into words",
      text: "The tokenizer reads the characters and groups them into tokens, the words of Python: names, operators and numbers. Spaces between them disappear, but the end of each line is kept, and so is indentation, which matters in Python.",
      view: () => {
        const box = h("div", { class: "hood-tokens" });
        for (const [kind, value] of TOKENS) {
          add(box, h("span", { class: `hood-token hood-token-${kind.toLowerCase()}` },
            h("code", null, value), h("small", null, kind)));
        }
        return box;
      },
    },
    {
      short: "Parser",
      title: "3. The parser checks the grammar and builds a tree",
      text: "The parser checks that the tokens form valid Python, and builds a tree that shows how the parts belong together: the first line assigns the number 4 to the name price, the second multiplies price by 3. If you forget a closing parenthesis, it stops here with a SyntaxError, before any line of your code runs.",
      view: () => pre(TREE),
    },
    {
      short: "Compiler",
      title: "4. The compiler turns the tree into bytecode",
      text: "The compiler translates the tree into bytecode: a list of simple instructions for the Python virtual machine. You can see the bytecode of any code with the dis module: import dis, then dis.dis(\"total = price * 3\"). When one file imports another, Python saves the bytecode in a folder __pycache__, so that it doesn't have to compile that file again next time.",
      view: () => bytecodeTable(null),
    },
    {
      short: "Interpreter",
      title: "5. The interpreter runs the bytecode",
      text: "The Python virtual machine, the interpreter, runs the instructions one by one. It keeps values on a stack: it puts values on top, and takes them from the top. Names such as price are stored in RAM, each pointing to its value. Click \"Run one instruction\".",
      view: () => machine(),
    },
    {
      short: "CPU and OS",
      title: "6. The CPU does the work, the operating system shows the result",
      text: "The interpreter is itself a program, written in the language C and compiled to machine code: the instructions that your CPU understands. Every bytecode instruction takes the CPU dozens of its own small steps. When print wants to show text, it can't draw on the screen itself: it asks the operating system to write the text, and the operating system shows it in your terminal. In Colab, the text then travels over the internet to your browser.",
      view: () => h("div", { class: "hood-output" },
        h("div", { class: "hood-output-label" }, "Output"), pre("12")),
    },
  ];

  // ---------- Small helpers ----------

  function add(el, ...children) {
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      el.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return el;
  }

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? "" : value);
    }
    return add(el, children);
  }

  function pre(text) {
    return h("pre", { class: "hood-pre" }, h("code", null, text));
  }

  function bytecodeTable(current) {
    const table = h("table", { class: "hood-bytecode" });
    let lastLine = -1;
    BYTECODE.forEach(([line, op, arg], i) => {
      const row = h("tr", { class: i === current ? "is-current" : (current !== null && i < current ? "is-done" : null) },
        h("td", { class: "hood-line" }, line !== lastLine && line > 0 ? `line ${line}` : ""),
        h("td", null, h("code", null, op)),
        h("td", null, h("code", null, arg)));
      lastLine = line;
      add(table, row);
    });
    return h("div", { class: "hood-scroll" }, table);
  }

  function machine() {
    const wrap = h("div", { class: "hood-machine" });
    let state;
    let next;

    function reset() {
      state = { stack: [], names: {}, output: [], done: false };
      next = 0;
      render(null, "Click \"Run one instruction\" to start.");
    }

    function step() {
      if (state.done) return;
      const [, , , explain, run] = BYTECODE[next];
      run(state);
      render(next, explain);
      next += 1;
    }

    function render(current, explain) {
      const stack = h("div", { class: "hood-stack", "aria-label": "The stack" });
      if (state.stack.length === 0) add(stack, h("span", { class: "hood-empty" }, "empty"));
      for (const value of state.stack) add(stack, h("span", { class: "hood-cell" }, value));
      const names = h("div", { class: "hood-names" });
      const keys = Object.keys(state.names);
      if (keys.length === 0) add(names, h("span", { class: "hood-empty" }, "no names yet"));
      for (const key of keys) {
        add(names, h("span", { class: "hood-cell" }, h("code", null, key), " → ", state.names[key]));
      }
      const output = h("div", { class: "hood-names" });
      if (state.output.length === 0) add(output, h("span", { class: "hood-empty" }, "nothing yet"));
      for (const line of state.output) add(output, h("span", { class: "hood-cell hood-cell-out" }, line));

      const runButton = h("button", { type: "button", class: "fit-button", onclick: step }, "Run one instruction");
      runButton.disabled = state.done;
      wrap.replaceChildren(
        h("div", { class: "hood-machine-grid" },
          bytecodeTable(current),
          h("div", { class: "hood-memory" },
            h("div", { class: "hood-output-label" }, "Stack (top on the right)"), stack,
            h("div", { class: "hood-output-label" }, "Names in RAM"), names,
            h("div", { class: "hood-output-label" }, "Output"), output)),
        h("p", { class: "hood-explain", "aria-live": "polite" }, explain),
        h("div", { class: "fit-buttons" }, runButton,
          h("button", { type: "button", class: "fit-button is-quiet", onclick: reset }, "Start again")));
    }

    reset();
    return wrap;
  }

  // ---------- The figure ----------

  function build(root) {
    root.classList.add("fit-demo");
    let current = 0;

    const flow = h("ol", { class: "hood-flow", "aria-label": "The six stages" });
    const chips = STAGES.map((stage, i) => {
      const chip = h("button", { type: "button", class: "hood-chip", onclick: () => show(i) },
        h("span", { class: "hood-num" }, String(i + 1)), stage.short);
      add(flow, h("li", null, chip));
      return chip;
    });

    const title = h("h4", { class: "hood-title" });
    const text = h("p", { class: "hood-text" });
    const view = h("div", { class: "hood-view" });
    const prev = h("button", { type: "button", class: "fit-button is-quiet", onclick: () => show(current - 1) }, "← Previous");
    const nextButton = h("button", { type: "button", class: "fit-button", onclick: () => show(current + 1) }, "Next stage →");

    function show(i) {
      current = Math.max(0, Math.min(STAGES.length - 1, i));
      chips.forEach((chip, k) => {
        chip.classList.toggle("is-current", k === current);
        chip.classList.toggle("is-done", k < current);
        chip.setAttribute("aria-current", k === current ? "step" : "false");
      });
      title.textContent = STAGES[current].title;
      text.textContent = STAGES[current].text;
      view.replaceChildren(STAGES[current].view());
      prev.disabled = current === 0;
      nextButton.disabled = current === STAGES.length - 1;
    }

    root.replaceChildren(flow, title, text, view,
      h("div", { class: "fit-controls" }, h("div", { class: "fit-buttons" }, prev, nextButton)));
    show(0);
  }

  function init() {
    document.querySelectorAll(".hood-demo").forEach(build);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
