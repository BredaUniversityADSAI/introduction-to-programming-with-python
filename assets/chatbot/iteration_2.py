chatbot_name = "PyBot"
question = "hello"

print("Welcome to", chatbot_name)
print("You:", question)

if question == "hello":
    answer = "Hello! How can I help you?"
elif question == "what is python":
    answer = "Python is a programming language."
elif question == "who made you":
    answer = "A student who is learning Python."
else:
    answer = "I do not know the answer yet."

print(chatbot_name + ":", answer)
