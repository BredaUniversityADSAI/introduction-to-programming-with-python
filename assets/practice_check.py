"""Tests for the Coding Practice pages (modules/*/NN_coding_practice.qmd).

Each problem on those pages is a quarto-live exercise with a check block. quarto-live runs the
check block in the browser after the learner's code, with two variables: `envir_result`, the
variables that the learner's code created, and `user_code`, its text. The last value of the check
block is a dictionary with "correct" and "message": quarto-live shows it in a green or red box.

A page loads this file with `pyodide: resources: [../../assets/practice_check.py]` in its front
matter, and a check block imports it with `from assets.practice_check import ...`.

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


def check(envir_result, name, cases, user_code=None, forbidden=()):
    """Call the function `name` with each tuple of arguments in `cases` and compare the result.

    cases: a list of (arguments, expected), where arguments is a tuple: ((3, 4), 7) tests f(3, 4).
    forbidden: names of functions or methods the code may not call, such as ("sorted", "sort").
    """
    function = envir_result.get(name)
    if not callable(function):
        return _result(False, f"Define a function called {name}.")
    if user_code is not None:
        used = _uses(user_code, forbidden)
        if used:
            return _result(False, f"Solve this one without {used}.")
    for arguments, expected in cases:
        call = f"{name}({', '.join(repr(argument) for argument in arguments)})"
        try:
            got = function(*copy.deepcopy(arguments))
        except Exception as error:
            return _result(False, f"{call} stopped with {type(error).__name__}: {error}")
        if not _same(got, expected):
            message = f"{call} returned {got!r}, expected {expected!r}."
            if got is None:
                message += " Does your function return its result, instead of printing it?"
            return _result(False, message)
    return _result(True, f"All {len(cases)} tests passed.")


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
    for given, expected in cases:
        values = ", ".join(f"{name} = {value!r}" for name, value in given.items())
        variables = copy.deepcopy(given)
        output = io.StringIO()
        try:
            with contextlib.redirect_stdout(output):
                exec(user_code, variables)
        except Exception as error:
            return _result(False, f"With {values}, your code stopped with {type(error).__name__}: {error}")
        for name, value in expected.items():
            if name == "printed":
                printed = output.getvalue().strip()
                if printed != value:
                    return _result(False, f"With {values}, your code printed {printed!r}, expected {value!r}.")
            elif name not in variables:
                return _result(False, f"Your code doesn't create the variable {name}.")
            elif not _same(variables[name], value):
                return _result(False, f"With {values}, {name} is {variables[name]!r}, expected {value!r}.")
    return _result(True, f"All {len(cases)} tests passed.")


def check_steps(envir_result, name, scenarios):
    """Test a class called `name` with short scenarios. Each scenario is a list of steps: statements,
    such as "account = BankAccount(100)", and (expression, expected) pairs, such as ("account.balance", 100).
    A failed test shows the steps of its scenario before it.
    """
    if name not in envir_result:
        return _result(False, f"Define a class called {name}.")
    tests = 0
    for steps in scenarios:
        variables = dict(envir_result)
        done = []
        for step in steps:
            before = f"After {'; '.join(done)}: " if done else ""
            if isinstance(step, str):
                try:
                    exec(step, variables)
                except Exception as error:
                    return _result(False, f"{before}{step} stopped with {type(error).__name__}: {error}")
                done.append(step)
                continue
            expression, expected = step
            tests += 1
            try:
                got = eval(expression, variables)
            except Exception as error:
                return _result(False, f"{before}{expression} stopped with {type(error).__name__}: {error}")
            if not _same(got, expected):
                return _result(False, f"{before}{expression} is {got!r}, expected {expected!r}.")
            done.append(expression)
    return _result(True, f"All {tests} tests passed.")
