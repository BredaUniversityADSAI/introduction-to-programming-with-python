# Introduction to Programming with Python

The open version of the first-year Python course of
[Applied Data Science & AI](https://ai.buas.nl/) at Breda University of Applied Sciences (BUas).
It starts at your first line of code and ends with data analysis in NumPy, pandas and Matplotlib.
No programming experience is needed.

**Course website:** <https://bredauniversityadsai.github.io/introduction-to-programming-with-python/>

## Start here

Read the course on the website and start with
[Getting Started](https://bredauniversityadsai.github.io/introduction-to-programming-with-python/getting-started.html).
Modules 1 and 2 run in Google Colab, without installing anything. After Module 2,
[Set Up Your Computer](https://bredauniversityadsai.github.io/introduction-to-programming-with-python/setup.html)
explains how to make a private copy of this repository ("Use this template"), download it in VS Code and run
`uv sync`. Then work through the notebooks in `modules/`, in the order of their numbers.

## Modules

| Module | Folder | Topics |
|---|---|---|
| 1. Variables & Conditionals | [`modules/1_variables_and_conditionals/`](modules/1_variables_and_conditionals/) | your first notebook in Colab, values and types, variables, operators, input, errors, `if`/`elif`/`else` |
| Computer Literacy | website page `computer-literacy.qmd` | CPU, RAM, storage, GPU, files and paths, the terminal, networks and APIs |
| 2. Functions, Loops & Strings | [`modules/2_functions_loops_strings/`](modules/2_functions_loops_strings/) | functions, `while` and `for` loops, strings |
| 3. Data Structures | [`modules/3_data_structures/`](modules/3_data_structures/) | lists, dictionaries, tuples, sets |
| 4. Objects & Data | [`modules/4_objects_and_data/`](modules/4_objects_and_data/) | classes, files and paths, CSV and JSON, APIs, Pydantic |
| 5. Python Scripts | [`modules/5_python_scripts/`](modules/5_python_scripts/) | running scripts, imports between files, `__name__` |
| 6. NumPy, pandas & Matplotlib | [`modules/6_numpy_pandas_matplotlib/`](modules/6_numpy_pandas_matplotlib/) | arrays, data frames, plots |
| Extra Practice | [`modules/7_extra_practice/`](modules/7_extra_practice/) | exercises in three levels, with tests |

## Building the website

```bash
quarto render     # into _book/
quarto preview    # live preview
```

The notebooks are shown as saved; they are not executed during the build. Every push to `main`
publishes the website on GitHub Pages (`.github/workflows/publish.yml`).

## License

See [LICENSE.md](LICENSE.md).
