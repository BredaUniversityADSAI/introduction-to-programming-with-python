// Interactive figure for "Computer Literacy" (modules/2_infrastructure/02_computer_literacy.qmd):
// two switches (bits A and B), four logic gates with a lamp each, and a half adder that adds
// the two bits with an XOR gate (the sum) and an AND gate (the carry).
//
// Every `.gates-demo` element on the page becomes one figure. The element also gets the class
// fit-demo, for the card and button styles in styles.css; its own styles are in the
// "Logic gates" block at the end of styles.css. Colors follow the light/dark toggle.

(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  const GATES = [
    { name: "AND", rule: "1 only if A and B are both 1", fn: (a, b) => a & b, inputs: 2 },
    { name: "OR", rule: "1 if A or B (or both) is 1", fn: (a, b) => a | b, inputs: 2 },
    { name: "XOR", rule: "1 if exactly one of A and B is 1", fn: (a, b) => a ^ b, inputs: 2 },
    { name: "NOT", rule: "the opposite of A", fn: (a) => 1 - a, inputs: 1 },
  ];

  const SHAPES = {
    AND: "M 34 8 H 58 A 22 22 0 0 1 58 52 H 34 Z",
    OR: "M 30 8 Q 44 30 30 52 Q 66 52 84 30 Q 66 8 30 8 Z",
    XOR: "M 34 8 Q 48 30 34 52 Q 70 52 86 30 Q 70 8 34 8 Z",
    NOT: "M 34 10 L 74 30 L 34 50 Z",
  };

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value);
    }
    el.append(...children);
    return el;
  }

  function s(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs || {})) el.setAttribute(key, value);
    return el;
  }

  function wire(on) {
    return on ? "gates-wire is-on" : "gates-wire";
  }

  // A gate symbol with its input wires, output wire and lamp, for inputs a and b.
  function gateSvg(gate, a, b) {
    const out = gate.fn(a, b);
    const svg = s("svg", { viewBox: "0 0 150 60", class: "gates-svg", role: "img",
      "aria-label": `${gate.name} gate: output ${out}` });
    if (gate.inputs === 2) {
      svg.append(s("line", { x1: 0, y1: 20, x2: 40, y2: 20, class: wire(a) }));
      svg.append(s("line", { x1: 0, y1: 40, x2: 40, y2: 40, class: wire(b) }));
    } else {
      svg.append(s("line", { x1: 0, y1: 30, x2: 36, y2: 30, class: wire(a) }));
    }
    if (gate.name === "XOR") {
      svg.append(s("path", { d: "M 26 8 Q 40 30 26 52", class: "gates-shape gates-shape-line" }));
    }
    svg.append(s("path", { d: SHAPES[gate.name], class: "gates-shape" }));
    const end = gate.name === "NOT" ? 84 : gate.name === "AND" ? 80 : 86;
    if (gate.name === "NOT") svg.append(s("circle", { cx: 79, cy: 30, r: 5, class: "gates-shape" }));
    svg.append(s("line", { x1: end, y1: 30, x2: 122, y2: 30, class: wire(out) }));
    svg.append(s("circle", { cx: 134, cy: 30, r: 11, class: out ? "gates-lamp is-on" : "gates-lamp" }));
    return svg;
  }

  function build(root) {
    root.classList.add("fit-demo");
    let a = 1;
    let b = 0;

    const switches = h("div", { class: "gates-switches" });
    const gates = h("div", { class: "gates-grid" });
    const adder = h("div", { class: "gates-adder" });

    function switchButton(label, value, toggle) {
      return h("button", {
        type: "button",
        class: value ? "gates-switch is-on" : "gates-switch",
        "aria-pressed": value ? "true" : "false",
        onclick: toggle,
      }, h("span", { class: "gates-switch-label" }, label),
         h("span", { class: "gates-switch-value" }, String(value)),
         h("small", null, value ? "current on" : "current off"));
    }

    function render() {
      switches.replaceChildren(
        switchButton("A", a, () => { a = 1 - a; render(); }),
        switchButton("B", b, () => { b = 1 - b; render(); }));

      gates.replaceChildren(...GATES.map((gate) => {
        const out = gate.fn(a, b);
        return h("div", { class: "gates-card" },
          h("div", { class: "gates-card-head" },
            h("strong", null, gate.name), h("span", { class: "gates-out" }, `output ${out}`)),
          gateSvg(gate, a, b),
          h("p", { class: "gates-rule" }, gate.rule));
      }));

      const sum = a ^ b;
      const carry = a & b;
      adder.replaceChildren(
        h("div", { class: "gates-card-head" }, h("strong", null, "Half adder: A + B")),
        h("p", { class: "gates-rule" },
          "An XOR gate gives the last digit of the sum, an AND gate the carry: the digit that moves one place to the left, as when you add 5 + 5 on paper."),
        h("div", { class: "gates-sum" },
          h("span", { class: "gates-sum-part" }, h("small", null, "A + B"), `${a} + ${b}`),
          h("span", { class: "gates-sum-eq" }, "="),
          h("span", { class: "gates-sum-part" }, h("small", null, "carry (AND)"),
            h("b", { class: carry ? "gates-bit is-on" : "gates-bit" }, String(carry))),
          h("span", { class: "gates-sum-part" }, h("small", null, "sum (XOR)"),
            h("b", { class: sum ? "gates-bit is-on" : "gates-bit" }, String(sum))),
          h("span", { class: "gates-sum-eq" }, "="),
          h("span", { class: "gates-sum-part" }, h("small", null, "in decimal"), String(a + b))));
    }

    root.replaceChildren(
      h("p", { class: "gates-hint" }, "Click a switch to turn its current on (1) or off (0)."),
      switches, gates, adder);
    render();
  }

  function init() {
    document.querySelectorAll(".gates-demo").forEach(build);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
