from CampusVerse.CAMPUSVERSE.chatbot.app.online.chatbot import ask_chatbot


def process_message(message, session_id):
    """
    Process a user's message through the AI chatbot.

    Flow:
    Frontend → FastAPI → Router → RAG Retriever → Qwen3 → Response
    """

    # Send the user's question to the AI chatbot
    answer = ask_chatbot(message)

    return {
        "reply": answer,
        "mode": "ai",
        "session_id": session_id
    }