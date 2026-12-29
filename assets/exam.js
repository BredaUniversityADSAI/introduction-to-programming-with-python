// The Final Exam page (modules/8_final_exam/01_final_exam.qmd).
//
// Part 1, multiple-choice questions, uses the markup of assets/quiz.js:
//
//   ::: {.quiz .exam-question data-answer="2"}
//   Question text, and code if needed.
//
//   - First option. [Explanation shown after the exam is finished.]{.feedback}
//   - Second option. [...]{.feedback}
//   :::
//
// Unlike quiz.js, choosing an option shows nothing: the choices are saved in localStorage, so a
// reload keeps them, and the explanations appear when the learner finishes the exam.
//
// Part 2, programming problems, are quarto-live exercises inside ::: {.exam-code data-points="2"}.
// Their check blocks (assets/practice_check.py) show "All N tests passed." or "... K of N tests
// passed." The last run counts: a problem earns data-points times the share of tests passed.
//
// <div id="exam-finish"></div> marks the place of the "Finish the exam" button and the result.
// <div class="exam-reset"></div> gets a "Clear my answers" button: it empties the stored answers and
// reloads the page, which also empties the code boxes. The finish area has one as well.
// Finishing shows the score, marks the answers, shows the explanations and the solutions
// (::: {.exam-solution}, hidden until then by styles.css) and locks Part 1.
// Styles are in the Final Exam block of styles.css; the options use the quiz styles.

(() => {
  "use strict";

  const STORE = "intro-python-final-exam";
  const PASS = 55;

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORE)) || {};
    } catch (error) {
      return {};
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch (error) {
      // Private browsing may block storage; the exam still works without it.
    }
  }

  const state = load();
  state.answers = state.answers || {};
  const questions = [];

  function mount(quiz, index) {
    // The options are the last list of the question: the question text may have a list of its own.
    const list = Array.from(quiz.children).filter((child) => child.matches("ul, ol")).pop();
    if (!list) return;
    const key = `q${index + 1}`;
    const answer = Number(quiz.dataset.answer);
    const question = quiz.querySelector("p");
    if (question) question.classList.add("quiz-question");

    const options = document.createElement("div");
    options.className = "quiz-options";
    options.setAttribute("role", "radiogroup");
    const result = document.createElement("div");
    result.className = "quiz-result exam-explanation";

    const items = [];
    Array.from(list.children).forEach((item, i) => {
      const feedback = item.querySelector(".feedback");
      const explanation = feedback ? feedback.innerHTML : "";
      if (feedback) feedback.remove();
      const label = document.createElement("label");
      label.className = "quiz-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = `exam-${key}`;
      input.checked = state.answers[key] === i + 1;
      input.addEventListener("change", () => {
        state.answers[key] = i + 1;
        save(state);
      });
      const text = document.createElement("span");
      const inner = item.querySelector("p");
      text.innerHTML = (inner || item).innerHTML.trim();
      label.append(input, text);
      options.append(label);
      items.push({ label, input, explanation });
    });

    list.replaceWith(options);
    quiz.append(result);
    quiz.classList.add("is-ready");
    questions.push({ key, answer, items, result });
  }

  function chosen(question) {
    const index = question.items.findIndex((item) => item.input.checked);
    return index === -1 ? null : index + 1;
  }

  function codePoints(block) {
    const points = Number(block.dataset.points) || 0;
    const grade = block.querySelector(".exercise-grade");
    if (!grade) return { points: 0, text: "not run" };
    const message = grade.textContent;
    const all = message.match(/All (\d+) tests passed/);
    if (all && grade.classList.contains("alert-success")) {
      return { points, text: `${all[1]} of ${all[1]}` };
    }
    const some = message.match(/(\d+) of (\d+) tests passed/);
    if (some) {
      const share = Number(some[1]) / Number(some[2]);
      return { points: points * share, text: `${some[1]} of ${some[2]}` };
    }
    return { points: 0, text: "none" };
  }

  function format(number) {
    const rounded = Math.round(number * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  }

  // "Problem 4: Overlapping rectangles", from the heading of the problem's section.
  function problemName(block, i) {
    const section = block.closest("section");
    const heading = section ? section.querySelector("h3") : null;
    return heading ? heading.textContent.trim() : `Problem ${i + 1}`;
  }

  function finish(area) {
    let quizPoints = 0;
    questions.forEach((question) => {
      const choice = chosen(question);
      const right = choice === question.answer;
      if (right) quizPoints += 1;
      question.items.forEach((item, i) => {
        item.input.disabled = true;
        if (i + 1 === question.answer) item.label.classList.add("is-correct");
        else if (i + 1 === choice) item.label.classList.add("is-wrong");
      });
      const shown = question.items[(choice || question.answer) - 1];
      const verdict = choice === null ? "Not answered." : right ? "Correct." : "Wrong.";
      const message = document.createElement("p");
      message.className = `quiz-message is-shown ${right ? "is-correct" : "is-wrong"}`;
      message.innerHTML = `<strong>${verdict}</strong> ${shown.explanation}`;
      question.result.append(message);
    });

    const blocks = Array.from(document.querySelectorAll(".exam-code"));
    let codeTotal = 0;
    let codeMax = 0;
    const rows = blocks.map((block, i) => {
      const result = codePoints(block);
      const points = Number(block.dataset.points) || 0;
      codeTotal += result.points;
      codeMax += points;
      return `<tr><td>${problemName(block, i)}</td><td>${result.text}</td><td>${format(result.points)} of ${points}</td></tr>`;
    });

    const total = quizPoints + codeTotal;
    const max = questions.length + codeMax;
    const score = Math.round((total / max) * 1000) / 10;
    const passed = score >= PASS;
    area.innerHTML = `
      <div class="exam-score ${passed ? "is-pass" : "is-fail"}">
        <p class="exam-score-verdict">${passed ? "You passed the exam" : "You haven't passed the exam yet"}</p>
        <div class="exam-score-tiles">
          <div class="exam-tile">
            <span class="exam-tile-label">Part 1: Questions</span>
            <span class="exam-tile-value">${quizPoints}<small> of ${questions.length} points</small></span>
          </div>
          <div class="exam-tile">
            <span class="exam-tile-label">Part 2: Programming</span>
            <span class="exam-tile-value">${format(codeTotal)}<small> of ${codeMax} points</small></span>
          </div>
          <div class="exam-tile is-score">
            <span class="exam-tile-label">Score</span>
            <span class="exam-tile-value">${format(score)}<small> out of 100</small></span>
          </div>
        </div>
        <p>Together you have ${format(total)} of ${max} points, which gives a score of ${format(score)} out of 100.
        You pass with ${PASS} or more.</p>
        <table class="table exam-score-table">
          <thead><tr><th>Part 2</th><th>Tests passed</th><th>Points</th></tr></thead>
          <tbody>${rows.join("")}</tbody>
        </table>
        <p>Scroll up to see the right answers of Part 1, each with an explanation, and a solution for every problem of Part 2.</p>
        <button type="button" class="btn btn-outline-secondary exam-restart">Clear my answers and start again</button>
      </div>`;
    area.querySelector(".exam-restart").addEventListener("click", clearAndReload);
    document.body.classList.add("exam-finished");
  }

  function clearAndReload() {
    try {
      localStorage.removeItem(STORE);
    } catch (error) {
      // Nothing stored.
    }
    window.location.reload();
  }

  function mountReset(area) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-outline-secondary";
    button.textContent = "Clear my answers";
    const confirm = document.createElement("div");
    confirm.className = "exam-confirm";
    confirm.hidden = true;
    confirm.innerHTML = `
      <p>This clears your answers in Part 1 and your code in Part 2, and starts the exam again.</p>
      <button type="button" class="btn btn-primary exam-confirm-yes">Yes, clear my answers</button>
      <button type="button" class="btn btn-outline-secondary exam-confirm-no">Go back</button>`;
    button.addEventListener("click", () => {
      confirm.hidden = false;
      button.hidden = true;
    });
    confirm.querySelector(".exam-confirm-yes").addEventListener("click", clearAndReload);
    confirm.querySelector(".exam-confirm-no").addEventListener("click", () => {
      confirm.hidden = true;
      button.hidden = false;
    });
    area.append(button, confirm);
  }

  function mountFinish(area) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-primary";
    button.textContent = "Finish the exam";
    const confirm = document.createElement("div");
    confirm.className = "exam-confirm";
    confirm.hidden = true;
    button.addEventListener("click", () => {
      const open = questions.filter((question) => chosen(question) === null).length;
      const codeBlocks = Array.from(document.querySelectorAll(".exam-code"));
      const notRunTotal = codeBlocks.length;
      const notRun = codeBlocks.filter((block) => !block.querySelector(".exercise-grade")).length;
      const gaps = [];
      if (open) gaps.push(`${open} of the ${questions.length} questions in Part 1 ${open === 1 ? "has" : "have"} no answer`);
      if (notRun) gaps.push(`${notRun} of the ${notRunTotal} problems in Part 2 ${notRun === 1 ? "hasn't" : "haven't"} been run`);
      confirm.innerHTML = `
        <p>${gaps.length ? `${gaps.join(", and ")}. ` : ""}After you finish, you can't change your answers.
        For Part 2, the last time you clicked "Run Code" counts: run each problem once more if you changed it since.</p>
        <button type="button" class="btn btn-primary exam-confirm-yes">Yes, finish the exam</button>
        <button type="button" class="btn btn-outline-secondary exam-confirm-no">Go back</button>`;
      confirm.hidden = false;
      button.hidden = true;
      confirm.querySelector(".exam-confirm-yes").addEventListener("click", () => finish(area));
      confirm.querySelector(".exam-confirm-no").addEventListener("click", () => {
        confirm.hidden = true;
        button.hidden = false;
      });
    });
    const reset = document.createElement("div");
    reset.className = "exam-reset";
    mountReset(reset);
    area.append(button, confirm, reset);
  }

  function init() {
    document.querySelectorAll(".exam-question[data-answer]").forEach(mount);
    document.querySelectorAll(".exam-reset").forEach(mountReset);
    const area = document.getElementById("exam-finish");
    if (area) mountFinish(area);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
