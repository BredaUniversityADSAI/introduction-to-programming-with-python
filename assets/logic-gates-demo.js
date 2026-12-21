// Interactive circuits for "Computer Literacy" (modules/2_infrastructure/02_computer_literacy.qmd).
//
// Every `.circuit-demo[data-circuit]` element becomes one card with an electric circuit:
//   bit: one switch and a light bulb (a bit turns the light on or off)
//   and: two switches in series (the light is on only if A and B are both closed)
//   or:  two switches in parallel (the light is on if A or B is closed)
// Click a switch (or focus it and press Enter or Space) to open or close it. Wires that
// carry current turn green, the bulb lights up, and the row of the truth table that matches
// the switches is highlighted. Every SVG part gets its colors as presentation attributes
// (PAINT below), so the circuit looks right even with an old cached styles.css; the
// "Circuits" block in styles.css only adds dark-mode colors and the layout.

(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  const CIRCUITS = {
    bit: {
      title: "One bit",
      text: "A bit is a switch: closed is 1, open is 0. Click the switch.",
      switches: ["A"],
      light: (v) => v.A,
    },
    and: {
      title: "AND",
      text: "Two switches in a row: current flows only if both are closed.",
      switches: ["A", "B"],
      light: (v) => v.A && v.B,
    },
    or: {
      title: "OR",
      text: "Two paths side by side: current flows if at least one switch is closed.",
      switches: ["A", "B"],
      light: (v) => v.A || v.B,
    },
  };

  const TEAL = "#0f9d8a";
  const GRAY = "#b8c0cc";
  const PAINT = {
    "cc-wire": { fill: "none", stroke: GRAY, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" },
    "cc-wire is-on": { fill: "none", stroke: TEAL, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" },
    "cc-plate": { stroke: "#374151", "stroke-width": 5, "stroke-linecap": "round" },
    "cc-plate cc-plate-short": { stroke: "#374151", "stroke-width": 9, "stroke-linecap": "round" },
    "cc-sign": { fill: "#374151", "font-size": 22, "font-weight": 700, "font-family": "sans-serif" },
    "cc-glow": { fill: "#fde047", "fill-opacity": 0.35, stroke: "none" },
    "cc-bulb": { fill: "#ffffff", stroke: "#6b7280", "stroke-width": 4 },
    "cc-bulb is-on": { fill: "#fde047", stroke: "#ca8a04", "stroke-width": 4 },
    "cc-filament": { stroke: "#6b7280", "stroke-width": 3, "stroke-linecap": "round" },
    "cc-state": { fill: "#6b7280", "font-size": 20, "font-weight": 700, "font-family": "sans-serif" },
    "cc-state is-on": { fill: "#b45309", "font-size": 20, "font-weight": 700, "font-family": "sans-serif" },
    "cc-hit": { fill: "#000000", "fill-opacity": 0, stroke: "none" },
    "cc-blade": { stroke: "#374151", "stroke-width": 5, "stroke-linecap": "round" },
    "cc-blade is-closed": { stroke: TEAL, "stroke-width": 5, "stroke-linecap": "round" },
    "cc-terminal": { fill: "#ffffff", stroke: "#374151", "stroke-width": 3 },
    "cc-label": { fill: "#1f2937", "font-size": 19, "font-weight": 700, "font-family": "sans-serif" },
    "cc-node": { fill: GRAY },
    "cc-node is-on": { fill: TEAL },
  };

  function s(tag, attrs, parent) {
    const el = document.createElementNS(SVG_NS, tag);
    const paint = PAINT[(attrs || {}).class] || {};
    for (const [key, value] of Object.entries({ ...paint, ...attrs })) el.setAttribute(key, value);
    if (parent) parent.append(el);
    return el;
  }

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) el.setAttribute(key, value);
    el.append(...children);
    return el;
  }

  // A wire through the given points; `on` colors it as carrying current.
  function wire(svg, points, on) {
    s("polyline", {
      points: points.map((p) => p.join(",")).join(" "),
      class: on ? "cc-wire is-on" : "cc-wire",
    }, svg);
  }

  function battery(svg, x, on) {
    wire(svg, [[x, 50], [x, 112]], on);
    s("line", { x1: x - 24, y1: 112, x2: x + 24, y2: 112, class: "cc-plate" }, svg);
    s("line", { x1: x - 13, y1: 126, x2: x + 13, y2: 126, class: "cc-plate cc-plate-short" }, svg);
    s("text", { x: x - 30, y: 104, class: "cc-sign", "text-anchor": "middle" }, svg).textContent = "+";
    s("text", { x: x - 30, y: 146, class: "cc-sign", "text-anchor": "middle" }, svg).textContent = "−";
    wire(svg, [[x, 126], [x, 195]], on);
  }

  function lamp(svg, x, on) {
    if (on) s("circle", { cx: x, cy: 120, r: 38, class: "cc-glow" }, svg);
    s("circle", { cx: x, cy: 120, r: 22, class: on ? "cc-bulb is-on" : "cc-bulb" }, svg);
    s("line", { x1: x - 15, y1: 105, x2: x + 15, y2: 135, class: "cc-filament" }, svg);
    s("line", { x1: x + 15, y1: 105, x2: x - 15, y2: 135, class: "cc-filament" }, svg);
    s("text", { x: x - 34, y: 126, class: on ? "cc-state is-on" : "cc-state", "text-anchor": "end" }, svg)
      .textContent = on ? "ON" : "OFF";
  }

  // A switch between (x1, y) and (x1 + 60, y). Closed: the blade lies flat; open: it points up.
  function switchAt(svg, name, x1, y, closed, labelBelow, toggle) {
    const x2 = x1 + 60;
    const g = s("g", {
      class: "cc-switch",
      role: "button",
      tabindex: "0",
      style: "outline: none;",
      "aria-pressed": closed ? "true" : "false",
      "aria-label": `Switch ${name}: ${closed ? "closed, 1" : "open, 0"}. Click to ${closed ? "open" : "close"} it.`,
    }, svg);
    s("rect", { x: x1 - 14, y: labelBelow ? y - 36 : y - 58, width: 88, height: 78, rx: 10, class: "cc-hit" }, g);
    s("line", closed
      ? { x1, y1: y, x2, y2: y, class: "cc-blade is-closed" }
      : { x1, y1: y, x2: x2 - 6, y2: y - 26, class: "cc-blade" }, g);
    s("circle", { cx: x1, cy: y, r: 6, class: "cc-terminal" }, g);
    s("circle", { cx: x2, cy: y, r: 6, class: "cc-terminal" }, g);
    s("text", { x: x1 + 30, y: labelBelow ? y + 30 : y - 34, class: "cc-label", "text-anchor": "middle" }, g)
      .textContent = `${name} = ${closed ? 1 : 0}`;
    g.addEventListener("click", () => toggle(false));
    g.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle(true);
      }
    });
    return g;
  }

  function draw(kind, v, toggle) {
    const svg = s("svg", { viewBox: "0 -12 540 237", class: "cc-svg", role: "group",
      style: "display: block; width: 100%; height: auto; max-width: 34rem;",
      "aria-label": `Circuit for ${CIRCUITS[kind].title}` });
    const on = Boolean(CIRCUITS[kind].light(v));
    const bx = 60;
    const lx = 470;

    battery(svg, bx, on);
    wire(svg, [[bx, 195], [lx, 195], [lx, 142]], on);
    wire(svg, [[lx, 98], [lx, 50]], on);

    if (kind === "bit") {
      wire(svg, [[bx, 50], [215, 50]], on);
      wire(svg, [[275, 50], [lx, 50]], on);
      switchAt(svg, "A", 215, 50, v.A, false, (fromKey) => toggle("A", fromKey));
    } else if (kind === "and") {
      wire(svg, [[bx, 50], [150, 50]], on);
      wire(svg, [[210, 50], [290, 50]], on);
      wire(svg, [[350, 50], [lx, 50]], on);
      switchAt(svg, "A", 150, 50, v.A, false, (fromKey) => toggle("A", fromKey));
      switchAt(svg, "B", 290, 50, v.B, false, (fromKey) => toggle("B", fromKey));
    } else {
      // Two branches between the junctions at x = 140 and x = 380.
      wire(svg, [[bx, 50], [140, 50]], on);
      wire(svg, [[380, 50], [lx, 50]], on);
      wire(svg, [[140, 50], [230, 50]], v.A);
      wire(svg, [[290, 50], [380, 50]], v.A);
      wire(svg, [[140, 50], [140, 130], [230, 130]], v.B);
      wire(svg, [[290, 130], [380, 130], [380, 50]], v.B);
      s("circle", { cx: 140, cy: 50, r: 5, class: on ? "cc-node is-on" : "cc-node" }, svg);
      s("circle", { cx: 380, cy: 50, r: 5, class: on ? "cc-node is-on" : "cc-node" }, svg);
      switchAt(svg, "A", 230, 50, v.A, false, (fromKey) => toggle("A", fromKey));
      switchAt(svg, "B", 230, 130, v.B, true, (fromKey) => toggle("B", fromKey));
    }
    lamp(svg, lx, on);
    return svg;
  }

  function truthTable(kind, v) {
    const c = CIRCUITS[kind];
    const names = c.switches;
    const head = h("tr", null, ...names.map((n) => h("th", null, n)), h("th", null, "Light"));
    const rows = [];
    const combos = names.length === 1 ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    for (const combo of combos) {
      const values = {};
      names.forEach((n, i) => { values[n] = combo[i]; });
      const current = names.every((n) => Number(v[n]) === values[n]);
      const light = c.light(values) ? 1 : 0;
      const cell = current ? { style: "background-color: rgba(15, 157, 138, 0.18); font-weight: 700;" } : null;
      rows.push(h("tr", current ? { class: "is-current" } : null,
        ...combo.map((x) => h("td", cell, String(x))), h("td", cell, String(light))));
    }
    return h("table", { class: "cc-table table table-sm", "aria-label": `Truth table of ${c.title}` },
      h("thead", null, head), h("tbody", null, ...rows));
  }

  function build(root, index) {
    const kind = root.dataset.circuit;
    const c = CIRCUITS[kind];
    if (!c) return;
    const v = { A: kind === "bit" ? 0 : 1, B: 0 };
    const circuit = h("div", { class: "cc-circuit", style: "flex: 1 1 20rem; min-width: 0;" });
    const table = h("div", { class: "cc-truth", style: "flex: 0 0 auto;" });

    // Only a keyboard toggle moves the focus to the redrawn switch, so a mouse click
    // leaves no focus box behind.
    function toggle(name, fromKey) {
      v[name] = v[name] ? 0 : 1;
      render(fromKey ? name : null);
    }

    function render(focusName) {
      circuit.replaceChildren(draw(kind, v, toggle));
      table.replaceChildren(truthTable(kind, v));
      if (focusName) {
        const target = [...circuit.querySelectorAll(".cc-switch")]
          .find((g) => g.getAttribute("aria-label").startsWith(`Switch ${focusName}:`));
        if (target) target.focus();
      }
    }

    root.classList.add("fit-demo");
    root.replaceChildren(
      h("div", { class: "cc-head", style: "display: flex; align-items: baseline; gap: 0.6rem;" },
        h("span", { class: "cc-num" }, String(index + 1).padStart(2, "0")),
        h("strong", { class: "cc-title" }, c.title)),
      h("p", { class: "cc-text" }, c.text),
      h("div", { class: "cc-body", style: "display: flex; flex-wrap: wrap; align-items: center; gap: 1rem;" },
        circuit, table));
    render(null);
  }

  function init() {
    document.querySelectorAll(".circuit-demo").forEach(build);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
