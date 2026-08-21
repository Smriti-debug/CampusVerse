from .retriever import search_knowledge
from .llm import generate_with_llm


def build_context(results):
    """Convert retrieved documents into readable context."""

    if not results:
        return "No relevant college information was found."

    context_parts = []

    for result in results:
        document = result["document"]

        context_parts.append(
            f"""
Category: {result["category"]}
Name: {document.get("name", "N/A")}
Description: {document.get("description", "N/A")}
Eligibility: {document.get("eligibility", "N/A")}
Location: {document.get("location", "N/A")}
Registration: {document.get("registration_method", "N/A")}
Deadline: {document.get("deadline", "N/A")}
Contact: {document.get("contact_person", "N/A")}
"""
        )

    return "\n".join(context_parts)


def generate_answer(query, results):
    """
    Temporary local answer generator.

    This is being used while the OpenAI API
    quota is unavailable.
    """

    if not results:
        return (
            "I'm sorry, but I couldn't find relevant "
            "information in the college knowledge base."
        )

    best_result = results[0]
    document = best_result["document"]

    eligibility = document.get("eligibility")

    # Eligibility question
    if any(
        word in query.lower()
        for word in [
            "eligible",
            "eligibility",
            "allowed",
            "participate",
            "take part",
            "join"
        ]
    ):

        if eligibility:
            return (
                f"Yes. According to the college information, "
                f"{document.get('name', 'this program')} is "
                f"{eligibility.lower()}"
            )

    # Registration question
    if any(
        word in query.lower()
        for word in [
            "register",
            "registration",
            "signup",
            "sign up",
            "enroll"
        ]
    ):

        registration = document.get("registration_method")

        if registration:
            return (
                f"For {document.get('name', 'this program')}, "
                f"you can register as follows: {registration}"
            )

    # Deadline question
    if any(
        word in query.lower()
        for word in [
            "deadline",
            "last date",
            "closing date"
        ]
    ):

        deadline = document.get("deadline")

        if deadline:
            return (
                f"The registration deadline for "
                f"{document.get('name', 'this program')} is "
                f"{deadline}."
            )

    # Location question
    if any(
        word in query.lower()
        for word in [
            "where",
            "location",
            "place",
            "venue"
        ]
    ):

        location = document.get("location")

        if location:
            return (
                f"{document.get('name', 'This program')} "
                f"is held at {location}."
            )

    # Contact question
    if any(
        word in query.lower()
        for word in [
            "contact",
            "who should I ask",
            "president"
        ]
    ):

        contact = document.get("contact_person")

        if contact:
            return (
                f"You can contact {contact} "
                f"for more information."
            )

    # General question
    return (
        f"According to the college information, "
        f"{document.get('name', 'this program')} "
        f"is: {document.get('description', 'No description available.')}"
    )


def ask_chatbot(query):
    results = search_knowledge(query, top_k=3)

    context = build_context(results)

    answer = generate_with_llm(query, context)

    return answer