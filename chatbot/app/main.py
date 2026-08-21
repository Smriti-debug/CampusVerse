from fastapi import FastAPI
from pydantic import BaseModel

from CampusVerse.CAMPUSVERSE.chatbot.app.router import process_message




app = FastAPI(
    title="Dev Rumble AI Chatbot",
    description="College AI chatbot backend",
    version="1.0.0"
)


class ChatRequest(BaseModel):
    message: str
    session_id: str = "default-session"


@app.get("/")
def home():
    return {
        "message": "Dev Rumble AI Chatbot API is running!"
    }


@app.post("/chat")
def chat(request: ChatRequest):

    response = process_message(
        request.message,
        request.session_id
    )

    return response