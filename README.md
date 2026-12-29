# Introduction to Programming with Python

The open version of the first-year Python course of
[Applied Data Science & AI](https://ai.buas.nl/) at Breda University of Applied Sciences (BUas).
It starts at your first line of code and ends with data analysis in NumPy, pandas and Matplotlib.
Along the way you build an AI chatbot for a client. No programming experience is needed.

**Course website:** <https://ai.buas.nl/open-courses/introduction-to-programming-with-python/>

## Start here

Read the course on the website and start with
[Your First Lines of Python](https://ai.buas.nl/open-courses/introduction-to-programming-with-python/modules/1_getting_started/01_first_lines_of_python.html).
Module 1 runs in your browser and in Google Colab, without installing anything. In Module 2,
[Set Up Your Course](https://ai.buas.nl/open-courses/introduction-to-programming-with-python/modules/2_infrastructure/09_set_up_your_course.html)
explains how to make a private copy of this repository ("Use this template"), download it in VS Code and run
`uv sync`. Then work through the notebooks in `modules/`, in the order of their numbers.

## Modules

| Module | Folder | Topics |
|---|---|---|
| 1. Getting Started | [`modules/1_getting_started/`](modules/1_getting_started/) | your first lines of Python in the browser, working in Colab, values and types, variables, operators, input, errors, `if`/`elif`/`else` |
| 2. Software Development | [`modules/2_infrastructure/`](modules/2_infrastructure/) | the landscape of software development, computer literacy (CPU, RAM, storage, files and paths, networks), the terminal, VS Code, Git, GitHub, Python environments and packages with uv, ways to run Python (terminal, script, notebook), setting up your course |
| 3. Functions, Loops & Strings | [`modules/3_functions_loops_strings/`](modules/3_functions_loops_strings/) | functions, `while` and `for` loops, strings |
| 4. Data Structures | [`modules/4_data_structures/`](modules/4_data_structures/) | lists, dictionaries, tuples, sets |
| 5. Objects & Data | [`modules/5_objects_and_data/`](modules/5_objects_and_data/) | classes, files and paths, CSV and JSON, APIs, Pydantic |
| 6. Python Scripts | [`modules/6_python_scripts/`](modules/6_python_scripts/) | running scripts, imports between files, `__name__` |
| 7. Data Analysis & Algorithms | [`modules/7_numpy_pandas_matplotlib/`](modules/7_numpy_pandas_matplotlib/) | arrays, data frames, plots, algorithms and Big O |
| Final Exam | [`modules/8_final_exam/`](modules/8_final_exam/) | 10 multiple-choice questions and 5 programming problems with tests |

Each module has a Self-study (the lessons, a Review and a Coding Practice page) and a DataLab iteration (`NN_datalab.qmd`) of the
project Building Your AI Chatbot. The client is a company that wants a chatbot that answers questions with its
own information; each learner chooses a use case (BUas students: the client of their Block Y1A project). One
terminal chatbot grows from a few `if` statements in Module 1 to an application that talks to a language model
through OpenRouter (free models) with a knowledge base (`knowledge.txt`), saves and loads its history and
analyzes it in Module 7. The worked example is a made-up e-bike shop. The code of each iteration is in
[`assets/chatbot/`](assets/chatbot/): `iteration_N.py`, the final `chatbot.py` and the example `knowledge.txt`.

## Building the website

```bash
quarto render     # into _book/
quarto preview    # live preview
```

The notebooks are shown as saved; they are not executed during the build.

The site at <https://ai.buas.nl/open-courses/introduction-to-programming-with-python/> is built from version tags: a
tag `vX.Y.Z` builds the site and attaches it to a GitHub Release, and the ADS&AI department site serves the release
it points to. Pushes to `main` only refresh the redirects from the old github.io address and run the checks
(`.github/workflows/check.yml`). What changed in each version is on the
[What's New](https://ai.buas.nl/open-courses/introduction-to-programming-with-python/whats-new.html) page.

## License

See [LICENSE.md](LICENSE.md).
