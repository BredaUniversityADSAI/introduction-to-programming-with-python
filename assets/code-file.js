// Your First Lines of Python, section 7: a link to a line of the copied generate.py
// (#generate-py-134) opens the collapsed "The full file" block and scrolls to that line.
// The line itself is highlighted by the :target rule in styles.css.
(function () {
  function showLine() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!/^generate-py-\d+$/.test(id)) return;
    var line = document.getElementById(id);
    if (!line) return;
    var details = line.closest("details");
    if (details) details.open = true;
    line.scrollIntoView({ block: "center" });
  }
  window.addEventListener("hashchange", showLine);
  window.addEventListener("load", showLine);
})();
