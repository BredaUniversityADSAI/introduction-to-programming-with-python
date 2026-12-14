// Interactive figures for "Algorithms" (modules/7_numpy_pandas_matplotlib/02_algorithms.qmd).
//
// Every `.algo-demo[data-demo]` element on the page becomes one figure:
//   linear:   linear search, step by step, on a sorted list of 32 numbers
//   guess:    number-guessing game (1-100), plus "Let the computer play" (binary strategy)
//   binary:   binary search on the same list as `linear`
//   race:     both searches on the same list, side by side
//   cases:    looks needed for every target in a list of n values (best, average, worst case)
//   growth:   number of steps of O(1) ... O(2^n) for n = 1 to a chosen largest n
//   scale:    time per class at one microsecond per step, for n = 10 to 10^9
//   dijkstra: Dijkstra's algorithm on a simplified road map of the Netherlands
//
// One "look" is one value of the list compared with the target, as in linear_search and
// binary_search on the page (binary search: middle = (low + high) // 2).
// Each element also gets the class fit-demo, so that it uses the card, slider and button
// styles of the line-fitting demos in styles.css; its own styles are in the Algorithms block.
// Colors come from CSS custom properties, so the figures follow the light/dark toggle.

(() => {
  "use strict";

  // The first 32 prime numbers: sorted, all different, and short enough for a box.
  const LIST = [
    2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53,
    59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131,
  ];
  const DEFAULT_TARGET = 101;
  const SVG_NS = "http://www.w3.org/2000/svg";

  // ---------- Small helpers ----------

  function setAttrs(el, attrs) {
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (key === "text") el.textContent = value;
      else if (key === "html") el.innerHTML = value;
      else if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? "" : value);
    }
  }

  // Appends nodes and text; arrays (also nested ones) are flattened, null and false skipped.
  function add(el, ...children) {
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      el.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return el;
  }

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    setAttrs(el, attrs);
    return add(el, children);
  }

  function s(tag, attrs, ...children) {
    const el = document.createElementNS(SVG_NS, tag);
    setAttrs(el, attrs);
    return add(el, children);
  }

  function button(label, onClick, quiet) {
    return h("button", {
      type: "button",
      class: quiet ? "fit-button is-quiet" : "fit-button",
      onclick: onClick,
    }, label);
  }

  // A labeled range slider in the style of the fit demos. format(value) gives the shown value.
  function slider({ label, min, max, step, value, format, onInput }) {
    const input = h("input", { type: "range", min, max, step, value, "aria-label": label });
    const shown = h("span", { class: "fit-slider-value" });
    const update = () => {
      const v = Number(input.value);
      shown.textContent = format(v);
      input.style.setProperty("--fit-fill", `${((v - min) / (max - min)) * 100}%`);
      input.setAttribute("aria-valuetext", format(v));
    };
    input.addEventListener("input", () => { update(); onInput(Number(input.value)); });
    update();
    const el = h("label", { class: "fit-slider" },
      h("span", { class: "fit-slider-label" }, label), input, shown);
    return { el, input };
  }

  function fmt(n) {
    return n.toLocaleString("en-US");
  }

  function plural(n, word) {
    const many = word.endsWith("s") ? `${word}es` : `${word}s`;
    return `${fmt(n)} ${n === 1 ? word : many}`;
  }

  // Round "nice" tick values for an axis from 0 to max.
  function niceTicks(max, count) {
    const raw = max / count;
    const power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((x) => x >= raw);
    const ticks = [];
    for (let v = 0; v <= max + 1e-9; v += step) ticks.push(Number(v.toPrecision(12)));
    return ticks;
  }

  // Runs step() every `ms` milliseconds until it returns false, or stop() is called.
  function player(step, ms, onChange) {
    let timer = null;
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
      onChange(false);
    };
    const start = () => {
      if (timer) return;
      if (!step()) return;
      onChange(true);
      timer = setInterval(() => { if (!step()) stop(); }, ms);
    };
    return { start, stop, running: () => timer !== null };
  }

  // ---------- Searches as lists of looks ----------

  // Every look: { index, result } with result "found", "no" (linear), "right" or "left" (binary).
  // Binary looks also keep the part of the list that was left before the look: low, high.
  function linearTrace(list, target) {
    const looks = [];
    for (let i = 0; i < list.length; i++) {
      const found = list[i] === target;
      looks.push({ index: i, result: found ? "found" : "no" });
      if (found) break;
    }
    return looks;
  }

  function binaryTrace(list, target) {
    const looks = [];
    let low = 0;
    let high = list.length - 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      if (list[middle] === target) {
        looks.push({ index: middle, low, high, result: "found" });
        break;
      }
      const result = list[middle] < target ? "right" : "left";
      looks.push({ index: middle, low, high, result });
      if (result === "right") low = middle + 1;
      else high = middle - 1;
    }
    return looks;
  }

  // ---------- linear / binary / race: step through a search ----------

  const SEARCHES = {
    linear: { name: "Linear search", trace: linearTrace },
    binary: { name: "Binary search", trace: binaryTrace },
  };

  function lane(kind, onBoxClick) {
    const counter = h("span", { class: "algo-counter" });
    const boxes = LIST.map((value, i) =>
      h("button", {
        type: "button",
        class: "algo-box",
        title: `Search for ${value}`,
        onclick: () => onBoxClick(value),
      }, h("span", { class: "algo-box-value" }, value), h("span", { class: "algo-box-index" }, i)));
    const status = h("p", { class: "algo-status", "aria-live": "polite" });
    const el = h("div", { class: "algo-lane" },
      h("div", { class: "algo-lane-head" }, h("span", { class: "algo-lane-name" }, SEARCHES[kind].name), counter),
      h("div", { class: "algo-boxes" }, boxes),
      status);

    let looks = [];
    let target = null;
    let done = 0;

    function describe() {
      if (done === 0) return "Click Step or Run to start.";
      const look = looks[done - 1];
      const value = LIST[look.index];
      const finished = done === looks.length;
      if (kind === "linear") {
        if (look.result === "found") return `Look ${done}: position ${look.index} holds ${value}. Found after ${plural(done, "look")}.`;
        if (finished) return `Look ${done}: position ${look.index} holds ${value}, the last value. ${target} isn't in the list.`;
        return `Look ${done}: position ${look.index} holds ${value}, not ${target}. The search goes on with the next value.`;
      }
      const head = `Look ${done}: the middle of positions ${look.low} to ${look.high} is position ${look.index}, which holds ${value}.`;
      if (look.result === "found") return `${head} Found after ${plural(done, "look")}.`;
      const side = look.result === "right"
        ? `${value} is smaller than ${target}, so ${target} can only be to the right of it.`
        : `${value} is larger than ${target}, so ${target} can only be to the left of it.`;
      return finished ? `${head} ${side} No values are left: ${target} isn't in the list.` : `${head} ${side}`;
    }

    function render() {
      // The part of the list that is left after `done` looks (binary search).
      let low = 0;
      let high = LIST.length - 1;
      if (kind === "binary" && done > 0) {
        const last = looks[done - 1];
        low = last.low;
        high = last.high;
        if (last.result === "right") low = last.index + 1;
        if (last.result === "left") high = last.index - 1;
        if (last.result === "found") low = high = last.index;
      }
      const seen = new Set(looks.slice(0, done).map((l) => l.index));
      boxes.forEach((box, i) => {
        const current = done > 0 && looks[done - 1].index === i;
        const out = kind === "linear" ? seen.has(i) && !current : i < low || i > high;
        box.classList.toggle("is-out", out);
        box.classList.toggle("is-current", current);
        box.classList.toggle("is-found", current && looks[done - 1].result === "found");
        box.classList.toggle("is-target", LIST[i] === target);
      });
      counter.textContent = `Looks: ${done}`;
      status.textContent = describe();
    }

    return {
      el,
      reset(newTarget) {
        target = newTarget;
        looks = SEARCHES[kind].trace(LIST, target);
        done = 0;
        render();
      },
      step() {
        if (done >= looks.length) return false;
        done++;
        render();
        return true;
      },
      finished: () => done >= looks.length,
    };
  }

  function mountSearch(root, kinds) {
    const lanes = kinds.map((kind) => lane(kind, (value) => setTarget(value)));
    const input = h("input", {
      type: "number", class: "algo-input", min: 0, max: 999, value: DEFAULT_TARGET,
      "aria-label": "Number to search for",
    });
    const stepButton = button("Step", () => { run.stop(); stepAll(); });
    const runButton = button("Run", () => (run.running() ? run.stop() : run.start()));
    const resetButton = button("Reset", () => setTarget(Number(input.value)), true);

    function stepAll() {
      let moved = false;
      for (const l of lanes) moved = l.step() || moved;
      update();
      return moved && !lanes.every((l) => l.finished());
    }

    function update() {
      const finished = lanes.every((l) => l.finished());
      stepButton.disabled = finished;
      runButton.disabled = finished && !run.running();
    }

    const run = player(stepAll, kinds.length > 1 ? 450 : 550, (on) => {
      runButton.textContent = on ? "Pause" : "Run";
      update();
    });

    function setTarget(value) {
      if (!Number.isFinite(value)) return;
      run.stop();
      input.value = value;
      lanes.forEach((l) => l.reset(value));
      update();
    }

    input.addEventListener("change", () => setTarget(Math.round(Number(input.value))));
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") setTarget(Math.round(Number(input.value))); });

    add(root,
      h("div", { class: "algo-lanes" }, lanes.map((l) => l.el)),
      h("div", { class: "fit-controls" },
        h("label", { class: "algo-target" }, "Search for", input),
        h("div", { class: "fit-buttons" }, stepButton, runButton, resetButton)));
    setTarget(DEFAULT_TARGET);
  }

  // ---------- guess: the number-guessing game ----------

  function mountGuess(root) {
    const MAX = 100;
    let secret;
    let low;
    let high;
    let guesses;
    let solved;
    let autoTimer = null;

    const cells = Array.from({ length: MAX }, (_, i) => h("span", { class: "algo-cell", title: String(i + 1) }));
    const input = h("input", {
      type: "number", class: "algo-input", min: 1, max: MAX, "aria-label": "Your guess",
    });
    const guessButton = button("Guess", () => guess(Number(input.value)));
    const autoButton = button("Let the computer play", () => autoPlay(), true);
    const newButton = button("New number", () => newGame(), true);
    const feedback = h("p", { class: "algo-status", "aria-live": "polite" });
    const history = h("ol", { class: "algo-guesses", "aria-label": "Your guesses" });

    function render(message) {
      cells.forEach((cell, i) => {
        const n = i + 1;
        cell.classList.toggle("is-out", n < low || n > high);
        cell.classList.toggle("is-guess", guesses.some((g) => g.value === n));
        cell.classList.toggle("is-found", solved && n === secret);
      });
      history.replaceChildren(...guesses.map((g) =>
        h("li", { class: `algo-guess is-${g.hint}` },
          h("strong", null, g.value), " ",
          g.hint === "found" ? "found" : g.hint === "higher" ? "higher ↑" : "lower ↓")));
      feedback.textContent = message;
      guessButton.disabled = solved || autoTimer !== null;
      input.disabled = solved || autoTimer !== null;
    }

    function guess(value, auto) {
      if (solved) return;
      if (!Number.isInteger(value) || value < 1 || value > MAX) {
        render(`Type a whole number from 1 to ${MAX}.`);
        return;
      }
      let hint;
      if (value === secret) {
        hint = "found";
        solved = true;
        low = high = value;
      } else if (value < secret) {
        hint = "higher";
        low = Math.max(low, value + 1);
      } else {
        hint = "lower";
        high = Math.min(high, value - 1);
      }
      guesses.push({ value, hint });
      const n = guesses.length;
      let message;
      if (solved) {
        message = auto
          ? `The computer found ${secret} in ${plural(n, "guess")}, always guessing the middle of the numbers that were left.`
          : `Yes, ${secret}! You found it in ${plural(n, "guess")}.`;
      } else {
        message = `${value} is too ${hint === "higher" ? "low" : "high"}: the number is ${hint}. Still possible: ${low} to ${high} (${plural(high - low + 1, "number")}).`;
      }
      input.value = "";
      render(message);
      if (!auto) input.focus();
    }

    function autoPlay() {
      stopAuto();
      const keep = secret;
      start(keep);
      autoTimer = setInterval(() => {
        guess(Math.floor((low + high) / 2), true);
        if (solved) stopAuto();
      }, 900);
      render("The computer guesses the middle of the numbers that are still possible.");
    }

    function stopAuto() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = null;
    }

    function start(value) {
      secret = value;
      low = 1;
      high = MAX;
      guesses = [];
      solved = false;
    }

    function newGame() {
      stopAuto();
      start(1 + Math.floor(Math.random() * MAX));
      render(`The computer has chosen a number from 1 to ${MAX}. Type your first guess.`);
    }

    input.addEventListener("keydown", (e) => { if (e.key === "Enter") guess(Number(input.value)); });

    add(root,
      h("div", { class: "algo-range", "aria-hidden": "true" }, cells),
      h("div", { class: "algo-range-scale", "aria-hidden": "true" }, h("span", null, "1"), h("span", null, String(MAX))),
      feedback,
      history,
      h("div", { class: "fit-controls" },
        h("label", { class: "algo-target" }, "Your guess", input),
        h("div", { class: "fit-buttons" }, guessButton, autoButton, newButton)));
    newGame();
  }

  // ---------- cases: looks for every possible target ----------

  function mountCases(root) {
    const W = 640;
    const H = 270;
    const M = { top: 16, right: 132, bottom: 34, left: 44 };
    let n = 16;
    let kind = "linear";
    const groupName = `cases-${Math.random().toString(36).slice(2)}`;

    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "fit-svg algo-chart", role: "img" });
    const readout = h("p", { class: "algo-status", "aria-live": "polite" });
    const radios = ["linear", "binary"].map((k) => {
      const input = h("input", { type: "radio", name: groupName, value: k });
      input.checked = k === kind;
      input.addEventListener("change", () => { kind = k; draw(); });
      return h("label", { class: "algo-toggle" }, input, h("span", null, SEARCHES[k].name));
    });
    const size = slider({
      label: "n", min: 4, max: 40, step: 1, value: n, format: (v) => String(v),
      onInput: (v) => { n = v; draw(); },
    });

    function draw() {
      const list = Array.from({ length: n }, (_, i) => i + 1);
      const trace = SEARCHES[kind].trace;
      const inList = list.map((v) => trace(list, v).length);
      const missing = trace(list, n + 1).length;
      const all = [...inList, missing];
      const best = Math.min(...all);
      const worst = Math.max(...all);
      const average = inList.reduce((a, b) => a + b, 0) / n;

      // The same scale for both searches (up to n looks), so that they can be compared.
      const yMax = n;
      const pw = W - M.left - M.right;
      const ph = H - M.top - M.bottom;
      const slots = n + 2; // n bars, a gap, the "not in list" bar
      const slot = pw / slots;
      const bw = Math.max(2, slot * 0.72);
      const x = (i) => M.left + i * slot + (slot - bw) / 2;
      const y = (v) => M.top + ph - (v / yMax) * ph;

      const parts = [];
      for (const t of niceTicks(yMax, 4)) {
        parts.push(s("line", { class: "fit-grid", x1: M.left, x2: M.left + pw, y1: y(t), y2: y(t) }));
        parts.push(s("text", { class: "fit-tick", x: M.left - 8, y: y(t) + 4, "text-anchor": "end" }, t));
      }
      parts.push(s("text", {
        class: "fit-axis-label", x: 12, y: M.top + ph / 2, "text-anchor": "middle",
        transform: `rotate(-90 12 ${M.top + ph / 2})`,
      }, "looks"));
      inList.forEach((v, i) => {
        parts.push(s("rect", { class: "algo-bar", x: x(i), y: y(v), width: bw, height: y(0) - y(v), rx: 2 },
          s("title", null, `Target at position ${i}: ${plural(v, "look")}`)));
      });
      parts.push(s("rect", {
        class: "algo-bar is-missing", x: x(n + 1), y: y(missing), width: bw, height: y(0) - y(missing), rx: 2,
      }, s("title", null, `Target not in the list: ${plural(missing, "look")}`)));
      parts.push(s("line", { class: "fit-axis", x1: M.left, x2: M.left + pw, y1: y(0), y2: y(0) }));
      const labelEvery = n > 20 ? 5 : n > 10 ? 2 : 1;
      for (let i = 0; i < n; i += labelEvery) {
        parts.push(s("text", { class: "fit-tick", x: x(i) + bw / 2, y: y(0) + 15, "text-anchor": "middle" }, i));
      }
      parts.push(s("text", { class: "fit-tick", x: x(n + 1) + bw / 2, y: y(0) + 15, "text-anchor": "middle" }, "✕"));
      parts.push(s("text", { class: "fit-axis-label", x: M.left + (slot * n) / 2, y: H - 4, "text-anchor": "middle" },
        "position of the target"));

      // Best, average and worst case as horizontal lines, labeled on the right.
      const lines = [
        { label: "worst", value: worst, cls: "is-worst" },
        { label: "average", value: average, cls: "is-average" },
        { label: "best", value: best, cls: "is-best" },
      ];
      let lastY = -Infinity;
      lines.forEach((l) => {
        parts.push(s("line", { class: `algo-case ${l.cls}`, x1: M.left, x2: M.left + pw + 8, y1: y(l.value), y2: y(l.value) }));
        const ly = Math.max(y(l.value) + 4, lastY + 15);
        lastY = ly;
        const shown = Number.isInteger(l.value) ? l.value : l.value.toFixed(1);
        parts.push(s("text", { class: `algo-case-label ${l.cls}`, x: M.left + pw + 14, y: ly }, `${l.label}: ${shown}`));
      });

      svg.replaceChildren(...parts);
      svg.setAttribute("aria-label", `Bar chart of the number of looks of ${SEARCHES[kind].name.toLowerCase()} for every target in a list of ${n} values.`);
      const avg = Number.isInteger(average) ? average : average.toFixed(1);
      readout.textContent = `${SEARCHES[kind].name}, n = ${n}: best case ${plural(best, "look")}, average case ${avg} looks (targets in the list), worst case ${plural(worst, "look")}.`;
    }

    add(root,
      svg,
      readout,
      h("div", { class: "fit-controls" },
        h("div", { class: "algo-toggles", role: "radiogroup", "aria-label": "Search" }, radios),
        h("div", { class: "fit-sliders" }, size.el)));
    draw();
  }

  // ---------- growth: Big O curves ----------

  const CLASSES = [
    { id: "c1", label: "O(1)", f: () => 1, text: "1" },
    { id: "c2", label: "O(log n)", f: (n) => Math.log2(n), text: "log₂ n" },
    { id: "c3", label: "O(n)", f: (n) => n, text: "n" },
    { id: "c4", label: "O(n log n)", f: (n) => n * Math.log2(n), text: "n log₂ n" },
    { id: "c5", label: "O(n²)", f: (n) => n * n, text: "n²" },
    { id: "c6", label: "O(2ⁿ)", f: (n) => 2 ** n, text: "2ⁿ" },
  ];

  function mountGrowth(root) {
    const W = 640;
    const H = 330;
    const M = { top: 18, right: 92, bottom: 40, left: 64 };
    const pw = W - M.left - M.right;
    const ph = H - M.top - M.bottom;
    let nMax = 20;
    let hoverN = null;
    const on = new Set(["c2", "c3", "c5"]);
    const clipId = `growth-clip-${Math.random().toString(36).slice(2)}`;

    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "fit-svg algo-chart is-hover", role: "img" });
    const readout = h("p", { class: "algo-status algo-readout", "aria-live": "polite" });
    const toggles = CLASSES.map((c) => {
      const input = h("input", { type: "checkbox", value: c.id });
      input.checked = on.has(c.id);
      input.addEventListener("change", () => {
        if (input.checked) on.add(c.id); else on.delete(c.id);
        draw();
      });
      return h("label", { class: `algo-toggle algo-${c.id}` }, input, h("span", null, c.label));
    });
    const size = slider({
      label: "largest n", min: 5, max: 100, step: 1, value: nMax, format: (v) => String(v),
      onInput: (v) => { nMax = v; hoverN = null; draw(); },
    });

    // 2ⁿ would flatten every other curve: its height counts as at most n² at the largest n.
    function yMaxFor(selected) {
      const values = selected.map((c) => (c.id === "c6" ? Math.min(2 ** nMax, nMax * nMax) : c.f(nMax)));
      return Math.max(2, ...values) * 1.05;
    }

    function draw() {
      const selected = CLASSES.filter((c) => on.has(c.id));
      const yMax = yMaxFor(selected);
      const x = (n) => M.left + ((n - 1) / (nMax - 1)) * pw;
      const y = (v) => M.top + ph - (v / yMax) * ph;
      const parts = [
        s("defs", null, s("clipPath", { id: clipId }, s("rect", { x: M.left, y: M.top - 2, width: pw + 4, height: ph + 4 }))),
      ];

      for (const t of niceTicks(yMax / 1.05, 5)) {
        parts.push(s("line", { class: "fit-grid", x1: M.left, x2: M.left + pw, y1: y(t), y2: y(t) }));
        parts.push(s("text", { class: "fit-tick", x: M.left - 8, y: y(t) + 4, "text-anchor": "end" }, fmt(t)));
      }
      const xTicks = niceTicks(nMax, 5).filter((t) => t >= 1);
      if (xTicks[0] !== 1) xTicks.unshift(1);
      for (const t of xTicks) {
        parts.push(s("text", { class: "fit-tick", x: x(t), y: M.top + ph + 16, "text-anchor": "middle" }, t));
      }
      parts.push(s("line", { class: "fit-axis", x1: M.left, x2: M.left + pw, y1: y(0), y2: y(0) }));
      parts.push(s("line", { class: "fit-axis", x1: M.left, x2: M.left, y1: M.top, y2: y(0) }));
      parts.push(s("text", { class: "fit-axis-label", x: M.left + pw / 2, y: H - 4, "text-anchor": "middle" }, "n, the size of the input"));
      parts.push(s("text", {
        class: "fit-axis-label", x: 14, y: M.top + ph / 2, "text-anchor": "middle",
        transform: `rotate(-90 14 ${M.top + ph / 2})`,
      }, "steps"));

      const curves = s("g", { "clip-path": `url(#${clipId})` });
      const labels = [];
      for (const c of selected) {
        const points = [];
        const samples = 240;
        let exitN = null;
        for (let k = 0; k <= samples; k++) {
          const n = 1 + ((nMax - 1) * k) / samples;
          const v = c.f(n);
          points.push(`${x(n).toFixed(1)},${Math.max(y(v), M.top - 40).toFixed(1)}`);
          if (exitN === null && v > yMax) exitN = n;
          if (v > yMax * 2) break;
        }
        curves.append(s("polyline", { class: `algo-curve algo-${c.id}`, points: points.join(" ") }));
        if (exitN === null) {
          labels.push({ c, x: x(nMax) + 8, y: y(c.f(nMax)), anchor: "start" });
        } else {
          labels.push({ c, x: Math.min(x(exitN) + 4, M.left + pw - 4), y: M.top + 10, anchor: "start", top: true });
        }
      }
      parts.push(curves);

      // Labels at the right end of each curve, pushed apart so that they don't overlap.
      const right = labels.filter((l) => !l.top).sort((a, b) => b.y - a.y);
      let prev = Infinity;
      for (const l of right) {
        l.y = Math.min(l.y + 4, prev - 13);
        prev = l.y;
      }
      for (const l of labels) {
        parts.push(s("text", { class: `algo-curve-label algo-${l.c.id}`, x: l.x, y: l.y, "text-anchor": l.anchor }, l.c.label));
      }

      if (hoverN !== null) {
        parts.push(s("line", { class: "algo-hover-line", x1: x(hoverN), x2: x(hoverN), y1: M.top, y2: y(0) }));
        for (const c of selected) {
          const v = c.f(hoverN);
          if (v <= yMax) parts.push(s("circle", { class: `algo-hover-dot algo-${c.id}`, cx: x(hoverN), cy: y(v), r: 4 }));
        }
      }

      parts.push(s("rect", { class: "fit-hit", x: M.left, y: M.top, width: pw, height: ph }));
      svg.replaceChildren(...parts);
      svg.setAttribute("aria-label", `Line chart of the number of steps for n from 1 to ${nMax}: ${selected.map((c) => c.label).join(", ") || "no classes selected"}.`);

      const n = hoverN ?? nMax;
      readout.replaceChildren(
        selected.length === 0
          ? "Choose at least one class."
          : add(h("span"), `n = ${n}: `, selected.map((c, i) => [
            i ? " · " : "",
            h("span", { class: `algo-key algo-${c.id}` }, c.label), " ",
            formatSteps(c.f(n)),
          ])));
    }

    function formatSteps(v) {
      if (v >= 1e15) return `about ${v.toExponential(1).replace("e+", " × 10^")}`;
      if (Number.isInteger(v)) return fmt(v);
      return v < 100 ? v.toFixed(1) : fmt(Math.round(v));
    }

    function pointer(event) {
      const box = svg.getBoundingClientRect();
      const px = ((event.clientX - box.left) / box.width) * W;
      if (px < M.left - 10 || px > M.left + pw + 10) { leave(); return; }
      const n = Math.round(1 + ((Math.min(Math.max(px, M.left), M.left + pw) - M.left) / pw) * (nMax - 1));
      if (n !== hoverN) { hoverN = n; draw(); }
    }

    function leave() {
      if (hoverN !== null) { hoverN = null; draw(); }
    }

    svg.addEventListener("pointermove", pointer);
    svg.addEventListener("pointerdown", pointer);
    svg.addEventListener("pointerleave", leave);

    add(root,
      svg,
      readout,
      h("div", { class: "fit-controls" },
        h("div", { class: "algo-toggles" }, toggles),
        h("div", { class: "fit-sliders" }, size.el)));
    draw();
  }

  // ---------- scale: from steps to time ----------

  function mountScale(root) {
    const AGE_OF_UNIVERSE_S = 13.8e9 * 365.25 * 86400;
    const LOG_MIN = -6; // 1 microsecond
    const LOG_MAX = Math.log10(AGE_OF_UNIVERSE_S);
    // log10 of the number of steps, so that 2^(10^9) can be handled.
    const LOG_STEPS = {
      c1: () => 0,
      c2: (n) => Math.log10(Math.log2(n)),
      c3: (n) => Math.log10(n),
      c4: (n) => Math.log10(n * Math.log2(n)),
      c5: (n) => 2 * Math.log10(n),
      c6: (n) => n * Math.log10(2),
    };
    let power = 3;

    const rows = CLASSES.map((c) => {
      const steps = h("span", { class: "algo-scale-steps" });
      const time = h("span", { class: "algo-scale-time" });
      const bar = h("span", { class: `algo-scale-bar algo-${c.id}` });
      const el = h("div", { class: "algo-scale-row" },
        h("span", { class: `algo-scale-name algo-key algo-${c.id}` }, c.label),
        steps,
        h("span", { class: "algo-scale-track" }, bar),
        time);
      return { c, steps, time, bar, el };
    });
    const size = slider({
      label: "n", min: 1, max: 9, step: 1, value: power, format: (v) => fmt(10 ** v),
      onInput: (v) => { power = v; draw(); },
    });

    function formatLogSteps(logSteps) {
      if (logSteps < 15) {
        const v = 10 ** logSteps;
        return v < 100 && !Number.isInteger(Number(v.toFixed(6))) ? v.toFixed(1) : fmt(Math.round(v));
      }
      const exponent = Math.floor(logSteps);
      const mantissa = 10 ** (logSteps - exponent);
      return add(h("span"), `${mantissa.toFixed(1)} × 10`, h("sup", null, fmt(exponent)));
    }

    function formatTime(logSeconds) {
      if (logSeconds > LOG_MAX) return "longer than the age of the universe";
      const sec = 10 ** logSeconds;
      const units = [
        [365.25 * 86400, "year"], [86400, "day"], [3600, "hour"], [60, "minute"],
        [1, "second"], [1e-3, "millisecond"], [1e-6, "microsecond"],
      ];
      for (const [size, name] of units) {
        if (sec >= size * 0.9999) {
          const v = sec / size;
          const shown = v >= 100 ? fmt(Math.round(v)) : Number(v.toPrecision(3)).toString();
          return `${shown} ${name}${shown === "1" ? "" : "s"}`;
        }
      }
      return "less than a microsecond";
    }

    function draw() {
      const n = 10 ** power;
      for (const r of rows) {
        const logSteps = LOG_STEPS[r.c.id](n);
        const logSeconds = logSteps - 6;
        r.steps.replaceChildren(formatLogSteps(logSteps));
        r.time.textContent = formatTime(logSeconds);
        const share = (Math.min(logSeconds, LOG_MAX) - LOG_MIN) / (LOG_MAX - LOG_MIN);
        r.bar.style.width = `${Math.max(1.5, share * 100)}%`;
        r.bar.classList.toggle("is-beyond", logSeconds > LOG_MAX);
      }
    }

    add(root,
      h("div", { class: "algo-scale" },
        h("div", { class: "algo-scale-row algo-scale-head" },
          h("span", null, "Class"), h("span", null, "Steps"),
          h("span", null, "Time (1 microsecond per step)"), h("span")),
        rows.map((r) => r.el)),
      h("p", { class: "algo-note" }, "The bars use a logarithmic scale: each step of the scale is ten times longer. They run from one microsecond to the age of the universe, 13.8 billion years."),
      h("div", { class: "fit-controls" }, h("div", { class: "fit-sliders" }, size.el)));
    draw();
  }

  // ---------- dijkstra: shortest routes from Rotterdam ----------

  // Positions from longitude and latitude (x = (lon − 4.3) · 153 + 100, y = (53.22 − lat) · 250 + 40),
  // so the map keeps the shape of the country. Label sides chosen by hand.
  const CITIES = {
    "Den Haag": { x: 100, y: 325, label: "left" },
    Rotterdam: { x: 128, y: 365, label: "left" },
    Breda: { x: 173, y: 448, label: "left" },
    Eindhoven: { x: 281, y: 485, label: "right" },
    Utrecht: { x: 226, y: 323, label: "below" },
    Amsterdam: { x: 192, y: 253, label: "left" },
    Amersfoort: { x: 267, y: 305, label: "above" },
    Lelystad: { x: 279, y: 215, label: "above" },
    Arnhem: { x: 345, y: 350, label: "right" },
    Zwolle: { x: 374, y: 215, label: "right" },
    Leeuwarden: { x: 330, y: 45, label: "above" },
    Groningen: { x: 447, y: 40, label: "above" },
  };
  // Approximate road distances in km, rounded. The shortest route Rotterdam - Groningen is
  // 252 km via Utrecht, Amersfoort and Zwolle (the page text says so: keep them in step).
  const ROADS = [
    ["Rotterdam", "Den Haag", 25], ["Rotterdam", "Utrecht", 57], ["Rotterdam", "Breda", 50],
    ["Den Haag", "Amsterdam", 60], ["Amsterdam", "Utrecht", 45], ["Amsterdam", "Lelystad", 55],
    ["Amsterdam", "Leeuwarden", 140], ["Utrecht", "Amersfoort", 22], ["Utrecht", "Arnhem", 64],
    ["Utrecht", "Eindhoven", 92], ["Amersfoort", "Zwolle", 70], ["Arnhem", "Zwolle", 68],
    ["Breda", "Eindhoven", 58], ["Eindhoven", "Arnhem", 85], ["Lelystad", "Zwolle", 50],
    ["Zwolle", "Groningen", 103], ["Zwolle", "Leeuwarden", 95], ["Leeuwarden", "Groningen", 60],
  ];
  const START = "Rotterdam";

  // All steps of the algorithm: which city it finishes and which distances change.
  function dijkstraSteps() {
    const names = Object.keys(CITIES);
    const neighbors = Object.fromEntries(names.map((c) => [c, []]));
    ROADS.forEach(([a, b, km], i) => {
      neighbors[a].push({ city: b, km, road: i });
      neighbors[b].push({ city: a, km, road: i });
    });
    const dist = Object.fromEntries(names.map((c) => [c, Infinity]));
    const via = {};
    const finished = new Set();
    dist[START] = 0;
    const steps = [];
    while (finished.size < names.length) {
      let city = null;
      for (const c of names) if (!finished.has(c) && (city === null || dist[c] < dist[city])) city = c;
      if (dist[city] === Infinity) break;
      finished.add(city);
      const checks = [];
      for (const { city: next, km, road } of neighbors[city]) {
        if (finished.has(next)) continue;
        const old = dist[next];
        const proposed = dist[city] + km;
        const better = proposed < old;
        if (better) { dist[next] = proposed; via[next] = { city, road }; }
        checks.push({ next, km, old, proposed, better, road });
      }
      steps.push({ city, distance: dist[city], checks, dist: { ...dist }, via: { ...via }, finished: new Set(finished) });
    }
    return steps;
  }

  function mountDijkstra(root) {
    const W = 560;
    const H = 520;
    const steps = dijkstraSteps();
    let done = 0;
    let selected = "Groningen";

    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "fit-svg algo-map", role: "img",
      "aria-label": "Simplified road map of the Netherlands with 12 cities and the road distances between them." });
    const status = h("p", { class: "algo-status", "aria-live": "polite" });
    const stepButton = button("Step", () => { run.stop(); step(); });
    const runButton = button("Run", () => (run.running() ? run.stop() : run.start()));
    const resetButton = button("Reset", () => { run.stop(); done = 0; selected = "Groningen"; draw(); }, true);
    const run = player(step, 1300, (on) => { runButton.textContent = on ? "Pause" : "Run"; update(); });

    function step() {
      if (done >= steps.length) return false;
      done++;
      draw();
      return done < steps.length;
    }

    function update() {
      stepButton.disabled = done >= steps.length;
      runButton.disabled = done >= steps.length && !run.running();
    }

    function routeTo(city, state) {
      const route = [city];
      const roads = new Set();
      while (route[0] !== START && state.via[route[0]]) {
        roads.add(state.via[route[0]].road);
        route.unshift(state.via[route[0]].city);
      }
      return { route, roads };
    }

    function describe(state) {
      if (done === 0) {
        return "Rotterdam is the start, at distance 0. All other cities are at an unknown distance, ∞. Click Step.";
      }
      const parts = [`Step ${done}: the closest unfinished city is ${state.city}, ${state.distance} km from Rotterdam. It is now finished.`];
      if (state.checks.length === 0) {
        parts.push("All its neighbors are already finished.");
      } else {
        parts.push(`Roads to unfinished cities: ${state.checks.map((c) => {
          const sum = `${state.distance} + ${c.km} = ${c.proposed} km`;
          if (c.old === Infinity) return `${c.next}: ${sum}, the first route found`;
          return c.better ? `${c.next}: ${sum}, shorter than ${c.old} km` : `${c.next}: ${sum}, not shorter than ${c.old} km`;
        }).join("; ")}.`);
      }
      if (done === steps.length) {
        const { route } = routeTo(selected, state);
        parts.push(`All cities are finished. The shortest route to ${selected} is ${route.join(" – ")}: ${state.dist[selected]} km. Click another city to see its route.`);
      }
      return parts.join(" ");
    }

    function draw() {
      const state = done > 0 ? steps[done - 1] : { dist: { [START]: 0 }, via: {}, finished: new Set(), checks: [] };
      const complete = done === steps.length;
      const checked = new Set(state.checks.map((c) => c.road));
      const tree = new Set(Object.entries(state.via).filter(([c]) => state.finished.has(c)).map(([, v]) => v.road));
      const route = complete ? routeTo(selected, state).roads : new Set();

      const parts = [];
      ROADS.forEach(([a, b, km], i) => {
        const p = CITIES[a];
        const q = CITIES[b];
        let cls = "algo-road";
        if (route.has(i)) cls += " is-route";
        else if (checked.has(i) && !complete) cls += " is-checked";
        else if (tree.has(i)) cls += " is-tree";
        parts.push(s("line", { class: cls, x1: p.x, y1: p.y, x2: q.x, y2: q.y }));
        parts.push(s("text", { class: "algo-road-km", x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 + 4, "text-anchor": "middle" }, km));
      });

      for (const [name, c] of Object.entries(CITIES)) {
        const d = state.dist[name] ?? Infinity;
        let cls = "algo-city";
        if (state.finished.has(name)) cls += " is-finished";
        else if (d < Infinity) cls += " is-known";
        if (done > 0 && state.city === name && !complete) cls += " is-current";
        if (complete && name === selected) cls += " is-selected";
        const offsets = {
          left: { dx: -14, dy: -2, anchor: "end" },
          right: { dx: 14, dy: -2, anchor: "start" },
          above: { dx: 0, dy: -30, anchor: "middle" },
          below: { dx: 0, dy: 24, anchor: "middle" },
        }[c.label];
        const g = s("g", {
          class: cls,
          tabindex: complete ? 0 : null,
          role: complete ? "button" : null,
          "aria-label": complete ? `Show the shortest route to ${name}` : null,
        },
          s("circle", { class: "algo-city-dot", cx: c.x, cy: c.y, r: 9 }),
          s("text", { class: "algo-city-name", x: c.x + offsets.dx, y: c.y + offsets.dy, "text-anchor": offsets.anchor }, name),
          s("text", { class: "algo-city-dist", x: c.x + offsets.dx, y: c.y + offsets.dy + 15, "text-anchor": offsets.anchor },
            d === Infinity ? "∞" : `${d} km`));
        if (complete) {
          const choose = () => { selected = name; draw(); };
          g.addEventListener("click", choose);
          g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); } });
        }
        parts.push(g);
      }
      svg.replaceChildren(...parts);
      svg.classList.toggle("is-complete", complete);
      status.textContent = describe(state);
      update();
    }

    add(root,
      svg,
      h("div", { class: "algo-legend", "aria-hidden": "true" },
        h("span", { class: "algo-legend-item is-known" }, "distance found, not finished"),
        h("span", { class: "algo-legend-item is-current" }, "finished in this step"),
        h("span", { class: "algo-legend-item is-finished" }, "finished"),
        h("span", { class: "algo-legend-item is-checked" }, "roads checked in this step"),
        h("span", { class: "algo-legend-item is-route" }, "shortest route")),
      status,
      h("div", { class: "fit-controls" },
        h("p", { class: "algo-note" }, "Simplified map; distances by road, rounded."),
        h("div", { class: "fit-buttons" }, stepButton, runButton, resetButton)));
    draw();
  }

  // ---------- Mount every figure on the page ----------

  const MOUNT = {
    linear: (el) => mountSearch(el, ["linear"]),
    binary: (el) => mountSearch(el, ["binary"]),
    race: (el) => mountSearch(el, ["linear", "binary"]),
    guess: mountGuess,
    cases: mountCases,
    growth: mountGrowth,
    scale: mountScale,
    dijkstra: mountDijkstra,
  };

  function init() {
    document.querySelectorAll(".algo-demo[data-demo]").forEach((el) => {
      const mount = MOUNT[el.dataset.demo];
      if (!mount || el.dataset.mounted) return;
      el.dataset.mounted = "true";
      el.classList.add("fit-demo");
      el.setAttribute("role", "group");
      mount(el);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
