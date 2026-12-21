"""Make images/datalab/message_lengths.png: the plot that /stats shows for the example
conversation of the DataLab pages (Iteration 7). The plot code is the same as in
assets/chatbot/chatbot.py. Run from the repository root:

    uv run --with matplotlib --with pandas python tools/make_datalab_figures.py
"""

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

HISTORY = [
    ("user", "I have a City 500. How far can it go?"),
    ("assistant", "The City 500 has a range of up to 80 km."),
    ("user", "Is the battery covered by the warranty?"),
    ("assistant", "Yes, the battery has a warranty of 2 years."),
    ("user", "How long does it take to charge?"),
    ("assistant", "The battery of the City 500 charges in 4 hours."),
    ("user", "Which bike do I have?"),
    ("assistant", "You have a City 500."),
]

df = pd.DataFrame(HISTORY, columns=["role", "content"])
df["word_count"] = [len(text.split()) for text in df["content"]]

plt.figure(figsize=(6, 4))
plt.plot(df["word_count"])
plt.xlabel("Message index")
plt.ylabel("Number of words")
plt.title("Conversation message lengths")
plt.savefig("images/datalab/message_lengths.png", dpi=100, bbox_inches="tight")
print(df["word_count"].tolist(), df["word_count"].mean())
