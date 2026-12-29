import json
import os
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import requests
from dotenv import load_dotenv
from pydantic import BaseModel

API_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "openrouter/free"
HISTORY_FILE = Path("history.json")
KNOWLEDGE_FILE = Path("knowledge.txt")
INSTRUCTIONS = """You are the assistant of an e-bike shop.
Answer questions with the information below.
If the answer is not in the information, say that you do not know."""


class Message(BaseModel):
    role: str
    content: str


def load_history():
    if not HISTORY_FILE.exists():
        return []

    with HISTORY_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def save_history(history):
    with HISTORY_FILE.open("w", encoding="utf-8") as file:
        json.dump(history, file, indent=4, ensure_ascii=False)


def get_response(messages, api_key):
    response = requests.post(
        API_URL,
        headers={"Authorization": f"Bearer {api_key}"},
        json={"model": MODEL, "messages": messages},
        timeout=60
    )
    response.raise_for_status()

    data = response.json()
    choices = data.get("choices", [])
    if len(choices) == 0:
        raise ValueError(f"the response contains no answer: {data}")

    message = Message.model_validate(choices[0]["message"])
    return message.content


def show_stats(history):
    if len(history) == 0:
        print("There are no messages yet.")
        return

    df = pd.DataFrame(history)

    word_counts = []
    for message in history:
        words = message["content"].split()
        word_counts.append(len(words))
    df["word_count"] = word_counts

    user_messages = df[df["role"] == "user"]
    assistant_messages = df[df["role"] == "assistant"]
    average_words = np.mean(df["word_count"])

    print("Total messages:", len(df))
    print("User messages:", len(user_messages))
    print("Assistant messages:", len(assistant_messages))
    print("Average words per message:", round(average_words, 1))

    plt.plot(df["word_count"])
    plt.xlabel("Message index")
    plt.ylabel("Number of words")
    plt.title("Conversation message lengths")
    plt.show()


def search_history(history, keyword):
    results = []

    for message in history:
        if keyword.lower() in message["content"].lower():
            results.append(message)

    return results


def main():
    load_dotenv()
    api_key = os.getenv("OPENROUTER_API_KEY")

    if api_key is None:
        print("No API key found. Add OPENROUTER_API_KEY to the .env file.")
        return

    if not KNOWLEDGE_FILE.exists():
        print("No knowledge base found. Create the file knowledge.txt.")
        return

    knowledge = KNOWLEDGE_FILE.read_text(encoding="utf-8")
    system_message = {
        "role": "system",
        "content": INSTRUCTIONS + "\n\n" + knowledge
    }

    history = load_history()

    print("Welcome to PyBot!")
    if len(history) > 0:
        print("Loaded", len(history), "previous messages.")
    print("Type /exit to quit, /search to search, /stats for statistics.")

    while True:
        question = input("You: ")

        if question == "/exit":
            break

        if question == "/stats":
            show_stats(history)
            print()
            continue

        if question == "/search":
            keyword = input("Keyword: ")
            results = search_history(history, keyword)
            if len(results) == 0:
                print("No messages found.")
            for message in results:
                print(message["role"] + ":", message["content"])
            print()
            continue

        user_message = {
            "role": "user",
            "content": question
        }
        messages = [system_message] + history + [user_message]

        try:
            answer = get_response(messages, api_key)
        except (requests.RequestException, KeyError, ValueError) as error:
            print("PyBot could not answer:", error)
            print("Try again, or type /exit to quit.")
            continue

        print("PyBot:", answer)
        print()

        assistant_message = {
            "role": "assistant",
            "content": answer
        }
        history.append(user_message)
        history.append(assistant_message)
        save_history(history)

    print("Goodbye!")


if __name__ == "__main__":
    main()
