from app.online.chatbot import ask_chatbot

print("================================")
print("      College AI Assistant")
print("================================")

while True:
    question = input("\nYou: ")

    if question.lower() in ["exit", "quit", "bye"]:
        print("Bot: Goodbye!")
        break

    answer = ask_chatbot(question)

    print("Bot:", answer)