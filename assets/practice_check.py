"""Tests for the Coding Practice pages (modules/*/NN_coding_practice.qmd).

Each problem on those pages is a quarto-live exercise with a check block. quarto-live runs the
check block in the browser after the learner's code, with two variables: `envir_result`, the
variables that the learner's code created, and `user_code`, its text. The last value of the check
block is a dictionary with "correct" and "message": quarto-live shows it in a green or red box.

A page loads this file with `pyodide: resources: [../../assets/practice_check.py]` in its front
matter, and a check block imports it with `from assets.practice_check import ...`.

Every check runs all its tests. The message shows the first failed test and "N of M tests passed",
which the Final Exam page (assets/exam.js) reads to give partial points.

- check: test a function against (arguments, expected result) pairs.
- check_program: run code without functions (Modules 1 and 2) with different starting values.
- check_steps: test a class with short scenarios of statements and expressions.
"""

import ast
import contextlib
import copy
import io
import math


def _result(correct, message):
    return {"correct": correct, "message": message}


def _same(got, expected):
    """True if `got` equals `expected`; floats and NumPy arrays may differ by rounding errors."""
    if hasattr(expected, "shape"):
        import numpy as np

        return hasattr(got, "shape") and got.shape == expected.shape and bool(np.allclose(got, expected))
    if isinstance(expected, bool) or expected is None:
        return got is expected
    if isinstance(expected, float):
        return (
            isinstance(got, (int, float))
            and not isinstance(got, bool)
            and math.isclose(got, expected, rel_tol=1e-9, abs_tol=1e-9)
        )
    if isinstance(expected, (list, tuple)):
        return (
            type(got) is type(expected)
            and len(got) == len(expected)
            and all(_same(g, e) for g, e in zip(got, expected))
        )
    if isinstance(expected, dict):
        return (
            isinstance(got, dict)
            and got.keys() == expected.keys()
            and all(_same(got[key], expected[key]) for key in expected)
        )
    return got == expected


def _uses(user_code, names):
    """The first of `names` that the code calls, as a function or a method, or None."""
    try:
        tree = ast.parse(user_code)
    except SyntaxError:
        return None
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            func = node.func
            name = func.id if isinstance(func, ast.Name) else getattr(func, "attr", None)
            if name in names:
                return name
    return None


def _summary(failure, passed, total):
    """The result of a check: green if every test passed, otherwise the first failure and the count."""
    if failure is None:
        return _result(True, f"All {total} tests passed.")
    return _result(False, f"{failure} {passed} of {total} tests passed.")


def check(envir_result, name, cases, user_code=None, forbidden=()):
    """Call the function `name` with each tuple of arguments in `cases` and compare the result.

    cases: a list of (arguments, expected), where arguments is a tuple: ((3, 4), 7) tests f(3, 4).
    forbidden: names of functions or methods the code may not call, such as ("sorted", "sort").
    Every test runs; the message shows the first failed test and how many tests passed.
    """
    function = envir_result.get(name)
    if not callable(function):
        return _result(False, f"Define a function called {name}.")
    if user_code is not None:
        used = _uses(user_code, forbidden)
        if used:
            return _result(False, f"Solve this one without {used}.")
    failure = None
    passed = 0
    for arguments, expected in cases:
        call = f"{name}({', '.join(repr(argument) for argument in arguments)})"
        try:
            got = function(*copy.deepcopy(arguments))
        except Exception as error:
            failure = failure or f"{call} stopped with {type(error).__name__}: {error}."
            continue
        if _same(got, expected):
            passed += 1
        elif failure is None:
            failure = f"{call} returned {got!r}, expected {expected!r}."
            if got is None:
                failure += " Does your function return its result, instead of printing it?"
    return _summary(failure, passed, len(cases))


def _set_to_constant(user_code, names):
    """The first of `names` that the code sets to a fixed value, such as year = 2024, or None."""
    try:
        tree = ast.parse(user_code)
    except SyntaxError:
        return None
    for node in tree.body:
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.Constant):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id in names:
                    return target.id
    return None


def check_program(user_code, cases):
    """Run the code once for each case and compare the variables it creates and what it prints.

    cases: a list of (given, expected). given holds the starting variables, such as {"year": 2023}.
    expected holds the variables the code should create, and "printed" for its printed output.
    """
    constant = _set_to_constant(user_code, cases[0][0])
    if constant:
        return _result(
            False,
            f"Don't give {constant} a value yourself: the tests run your code with different values of {constant}.",
        )
    failure = None
    passed = 0
    for given, expected in cases:
        values = ", ".join(f"{name} = {value!r}" for name, value in given.items())
        variables = copy.deepcopy(given)
        output = io.StringIO()
        try:
            with contextlib.redirect_stdout(output):
                exec(user_code, variables)
        except Exception as error:
            failure = failure or f"With {values}, your code stopped with {type(error).__name__}: {error}."
            continue
        problem = None
        for name, value in expected.items():
            if name == "printed":
                printed = output.getvalue().strip()
                if printed != value:
                    problem = f"With {values}, your code printed {printed!r}, expected {value!r}."
            elif name not in variables:
                problem = f"Your code doesn't create the variable {name}."
            elif not _same(variables[name], value):
                problem = f"With {values}, {name} is {variables[name]!r}, expected {value!r}."
            if problem:
                break
        if problem is None:
            passed += 1
        else:
            failure = failure or problem
    return _summary(failure, passed, len(cases))


def check_steps(envir_result, name, scenarios):
    """Test a class called `name` with short scenarios. Each scenario is a list of steps: statements,
    such as "account = BankAccount(100)", and (expression, expected) pairs, such as ("account.balance", 100).
    A failed test shows the steps of its scenario before it; the rest of that scenario counts as failed.
    """
    if name not in envir_result:
        return _result(False, f"Define a class called {name}.")
    failure = None
    passed = 0
    total = sum(1 for steps in scenarios for step in steps if not isinstance(step, str))
    for steps in scenarios:
        variables = dict(envir_result)
        done = []
        for step in steps:
            before = f"After {'; '.join(done)}: " if done else ""
            if isinstance(step, str):
                try:
                    exec(step, variables)
                except Exception as error:
                    failure = failure or f"{before}{step} stopped with {type(error).__name__}: {error}."
                    break
                done.append(step)
                continue
            expression, expected = step
            try:
                got = eval(expression, variables)
            except Exception as error:
                failure = failure or f"{before}{expression} stopped with {type(error).__name__}: {error}."
                break
            if not _same(got, expected):
                failure = failure or f"{before}{expression} is {got!r}, expected {expected!r}."
                break
            passed += 1
            done.append(expression)
    return _summary(failure, passed, total)
