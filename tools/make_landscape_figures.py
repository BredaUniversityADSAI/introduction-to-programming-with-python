"""Make the timing figure of The Landscape (images/landscape/lookup-times.svg).

Measures how long it takes to check whether a username is taken, in a list and in a set
of usernames, for 200,000 to 2,000,000 users (worst case for the list: the name is not
in it, so Python compares it with every name). The times depend on the computer.

    uv run --with matplotlib python tools/make_landscape_figures.py
"""

import timeit
from pathlib import Path

import matplotlib.pyplot as plt

OUT = Path(__file__).resolve().parent.parent / "images" / "landscape" / "lookup-times.svg"

sizes = list(range(200_000, 2_000_001, 200_000))
list_ms, set_ms = [], []
for n in sizes:
    names = [f"student{i:07d}" for i in range(n)]
    taken = set(names)
    new = "student-new"
    runs = 20
    list_ms.append(min(timeit.repeat(lambda: new in names, number=1, repeat=runs)) * 1000)
    set_ms.append(min(timeit.repeat(lambda: new in taken, number=1, repeat=runs)) * 1000)
    print(f"{n:>9,} users: list {list_ms[-1]:7.3f} ms, set {set_ms[-1]:.6f} ms")

plt.rcParams.update({"font.family": "sans-serif", "font.size": 12})
fig, ax = plt.subplots(figsize=(8, 4.2), dpi=100)
users_m = [n / 1_000_000 for n in sizes]
ax.plot(users_m, list_ms, marker="o", color="#5b6575", linewidth=2.5, label="list of usernames")
ax.plot(users_m, set_ms, marker="o", color="#f47a20", linewidth=2.5, label="set of usernames")
ax.set_xlabel("Number of users (millions)")
ax.set_ylabel("Time for one check (milliseconds)")
ax.set_ylim(bottom=0)
ax.set_xlim(0, 2.1)
ax.set_xticks([0, 0.5, 1, 1.5, 2])
for side in ("top", "right"):
    ax.spines[side].set_visible(False)
ax.grid(axis="y", color="#e5e7eb")
ax.legend(frameon=False, loc="upper left")
fig.tight_layout()
fig.savefig(OUT, facecolor="white")
print("wrote", OUT)
