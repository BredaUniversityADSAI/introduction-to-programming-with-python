// Your First Lines of Python, section 7: the copy of DeepSeek-V3's generate.py.
//
// 1. Long lines wrap instead of scrolling sideways. Each line gets its indentation in --indent, so the
//    CSS (styles.css, details.py-code-file) continues a wrapped line 4 spaces further in than the line
//    itself, and <wbr> after ".", "(" and "," lets a long name like probs.div_(...).argmax(...) wrap at
//    those characters instead of in the middle of a word. <wbr> adds no text, so copying the code
//    gives the original file.
// 2. A link to a line (#generate-py-134) opens the collapsed block and scrolls to that line. The line
//    itself is highlighted by the :target rule in styles.css.
// 3. data-highlight="134-138" on the <details> (the Review pages) marks those lines (.py-line-hl in
//    styles.css) and scrolls the code box, not the page, so they are in view when the page opens.
(function () {
  function addBreakPoints(node) {
    Array.from(node.childNodes).forEach(function (child) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        addBreakPoints(child);
        return;
      }
      if (child.nodeType !== Node.TEXT_NODE || !/[.(,]/.test(child.nodeValue)) return;
      var parts = child.nodeValue.split(/(?<=[.(,])/);
      var fragment = document.createDocumentFragment();
      parts.forEach(function (part, i) {
        fragment.appendChild(document.createTextNode(part));
        if (i < parts.length - 1) fragment.appendChild(document.createElement("wbr"));
      });
      node.replaceChild(fragment, child);
    });
  }

  function prepareLines() {
    document.querySelectorAll("details.py-code-file pre code > span").forEach(function (line) {
      var indent = line.textContent.match(/^ */)[0].length;
      line.style.setProperty("--indent", indent);
      addBreakPoints(line);
    });
  }

  function highlightLines() {
    document.querySelectorAll("details.py-code-file[data-highlight]").forEach(function (details) {
      var pre = details.querySelector("pre");
      var first = null;
      details.dataset.highlight.split(",").forEach(function (range) {
        var bounds = range.split("-").map(Number);
        var end = bounds[1] || bounds[0];
        for (var n = bounds[0]; n <= end; n++) {
          var line = document.getElementById("generate-py-" + n);
          if (!line) continue;
          line.classList.add("py-line-hl");
          if (!first) first = line;
        }
      });
      if (pre && first) {
        pre.scrollTop += first.getBoundingClientRect().top - pre.getBoundingClientRect().top - 4 * first.offsetHeight;
      }
    });
  }

  function showLine() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!/^generate-py-\d+$/.test(id)) return;
    var line = document.getElementById(id);
    if (!line) return;
    var details = line.closest("details");
    if (details) details.open = true;
    line.scrollIntoView({ block: "center" });
  }

  // On load, not DOMContentLoaded: Quarto's own script rewrites the code lines first (it wraps their
  // text in <span>s), which would drop the <wbr>s.
  window.addEventListener("load", function () {
    prepareLines();
    highlightLines();
    showLine();
  });
  window.addEventListener("hashchange", showLine);
})();
