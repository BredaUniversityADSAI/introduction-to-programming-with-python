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


print("Welcome to PyBot!")
print("Type /exit to quit.")

while True:
    question = input("You: ")

    if question == "/exit":
        break

    answer = get_response(question)
    print("PyBot:", answer)
    print()

print("Goodbye!")
