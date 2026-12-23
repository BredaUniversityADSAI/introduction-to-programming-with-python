// Homepage hero: types the title ("Learn to program in Python."), then the code in the code window, with a
// blinking cursor. The text is in the HTML, so without JavaScript, or when the reader's system asks for reduced
// motion, it is simply there. The styles are in this file, so that a cached styles.css can't break the effect.
(function () {
  const title = document.querySelector(".ml-hero-title");
  const pre = document.querySelector(".py-code-window pre");
  if (!title || !pre) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const style = document.createElement("style");
  style.textContent = `
    .type-caret { display: inline-block; width: 0.09em; min-width: 2px; height: 0.95em; margin-left: 0.04em;
      background: currentColor; vertical-align: -0.08em; animation: type-blink 1s steps(1) infinite; }
    .type-caret.busy { animation: none; }
    .py-code-window .type-caret { width: 0.55em; height: 1.15em; vertical-align: -0.2em; margin-left: 0;
      background: #f47a20; opacity: 0.85; }
    @keyframes type-blink { 50% { opacity: 0; } }
  `;
  document.head.appendChild(style);

  // Keep the size of both boxes, so that nothing on the page moves while the text appears.
  title.style.minHeight = title.offsetHeight + "px";
  pre.style.minHeight = pre.offsetHeight + "px";
  title.setAttribute("aria-label", title.textContent.trim().replace(/\s+/g, " "));

  // Remember the text of every text node, then empty them; typing fills them again, in order.
  function collect(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const parts = [];
    let node;
    while ((node = walker.nextNode())) {
      if (root === title && !node.nodeValue.trim()) continue; // spaces between the two title lines
      parts.push({ node: node, text: root === title ? node.nodeValue.trim() : node.nodeValue });
    }
    parts.forEach(function (p) { p.node.nodeValue = ""; });
    return parts;
  }
  const titleParts = collect(title);
  const codeParts = collect(pre);

  const caret = document.createElement("span");
  caret.className = "type-caret";
  caret.setAttribute("aria-hidden", "true");

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function type(parts, delay) {
    caret.classList.add("busy");
    for (const p of parts) {
      p.node.parentNode.insertBefore(caret, p.node.nextSibling);
      for (const ch of p.text) {
        p.node.nodeValue += ch;
        await wait(ch === "\n" ? delay * 5 : delay + Math.random() * delay * 0.6);
      }
    }
    caret.classList.remove("busy");
  }

  (async function () {
    titleParts[0].node.parentNode.insertBefore(caret, titleParts[0].node.nextSibling);
    await wait(500);
    await type(titleParts, 65);
    await wait(900);
    await type(codeParts, 28);
  })();
})();
