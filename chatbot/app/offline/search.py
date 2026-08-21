import json
from pathlib import Path


KNOWLEDGE_PATH = Path(__file__).parent / "knowledge"


def load_faqs():

    file_path = KNOWLEDGE_PATH / "faqs.json"

    with open(
        file_path,
        "r",
        encoding="utf-8"
    ) as file:

        return json.load(file)


def offline_chat(message):

    faqs = load_faqs()

    message = message.lower()

    for faq in faqs:

        for keyword in faq["keywords"]:

            if keyword.lower() in message:

                return faq["answer"]

    return (
        "I'm currently offline, and I couldn't find "
        "that information in my saved campus knowledge."
    )