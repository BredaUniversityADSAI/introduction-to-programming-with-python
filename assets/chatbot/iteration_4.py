def get_response(question):
    cleaned = question.lower().strip()

    if cleaned == "hello":
        return "Hello! How can I help you?"
    elif cleaned == "what is python":
        return "Python is a programming language."
    elif cleaned == "who made you":
        return "A student who is learning Python."
    else:
        return "I do not know the answer yet."


history = []

print("Welcome to PyBot!")
print("Type /exit to quit.")

while True:
    question = input("You: ")

    if question == "/exit":
        break

    user_message = {
        "role": "user",
        "content": question
    }
    history.append(user_message)

    answer = get_response(question)
    print("PyBot:", answer)
    print()

    assistant_message = {
        "role": "assistant",
        "content": answer
    }
    history.append(assistant_message)

print()
print("This conversation had", len(history), "messages:")
for message in history:
    print(message["role"] + ":", message["content"])

print("Goodbye!")
