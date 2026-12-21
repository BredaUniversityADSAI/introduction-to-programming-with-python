def get_response(question):
    cleaned = question.lower().strip()

    if cleaned == "hello":
        return "Hello! How can I help you?"
    elif cleaned == "what are your opening hours":
        return "We are open Tuesday to Saturday, from 9:00 to 18:00."
    elif cleaned == "do you offer test rides":
        return "Yes, test rides are free during our opening hours."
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
