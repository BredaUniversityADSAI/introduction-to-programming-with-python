# tests for the functions in step_14_understand_name_5.py
# run this file with uv; it prints one line if every test passes

from step_14_understand_name_5 import find_sum, find_mean, find_max

assert find_sum(2, 3) == 5
assert find_sum(-1, 1) == 0
assert find_sum(0, 0) == 0

assert find_mean(4, 6) == 5
assert find_mean(-2, 2) == 0

assert find_max(30, 10) == 30
assert find_max(10, 30) == 30
assert find_max(7, 7) == 7

print("All tests passed.")
