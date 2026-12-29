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
    const list = quiz.querySelector("ul, ol");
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
      return { points, text: `all ${all[1]} tests passed` };
    }
    const some = message.match(/(\d+) of (\d+) tests passed/);
    if (some) {
      const share = Number(some[1]) / Number(some[2]);
      return { points: points * share, text: `${some[1]} of ${some[2]} tests passed` };
    }
    return { points: 0, text: "no test passed" };
  }

  function format(number) {
    return Number.isInteger(number) ? String(number) : number.toFixed(1);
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
      codeTotal += result.points;
      codeMax += Number(block.dataset.points) || 0;
      return `<tr><td>Problem ${i + 1}</td><td>${result.text}</td><td>${format(Math.round(result.points * 10) / 10)}</td></tr>`;
    });

    const total = quizPoints + codeTotal;
    const max = questions.length + codeMax;
    const score = Math.round((total / max) * 1000) / 10;
    const passed = score >= PASS;
    area.innerHTML = `
      <div class="exam-score ${passed ? "is-pass" : "is-fail"}">
        <p class="exam-score-main">${format(score)} out of 100: ${passed ? "you passed" : "not passed yet"}</p>
        <p>Part 1: ${quizPoints} of ${questions.length} points. Part 2: ${format(Math.round(codeTotal * 10) / 10)} of ${codeMax} points.
        Together ${format(Math.round(total * 10) / 10)} of ${max} points; you need ${PASS} out of 100 to pass.</p>
        <table class="table exam-score-table"><thead><tr><th>Part 2</th><th>Tests</th><th>Points</th></tr></thead>
        <tbody>${rows.join("")}</tbody></table>
        <p>The answers of Part 1 are marked above, each with an explanation, and every problem of Part 2 now shows a solution.</p>
        <button type="button" class="btn btn-outline-secondary exam-restart">Clear my answers and start again</button>
      </div>`;
    area.querySelector(".exam-restart").addEventListener("click", () => {
      localStorage.removeItem(STORE);
      window.location.reload();
    });
    document.body.classList.add("exam-finished");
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
    area.append(button, confirm);
  }

  function init() {
    document.querySelectorAll(".exam-question[data-answer]").forEach(mount);
    const area = document.getElementById("exam-finish");
    if (area) mountFinish(area);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
