chatbot_name = "PyBot"
question = "hello"

print("Welcome to", chatbot_name)
print("You:", question)

if question == "hello":
    answer = "Hello! How can I help you?"
elif question == "what are your opening hours":
    answer = "We are open Tuesday to Saturday, from 9:00 to 18:00."
elif question == "do you offer test rides":
    answer = "Yes, test rides are free during our opening hours."
else:
    answer = "I do not know the answer yet."

print(chatbot_name + ":", answer)
