import json
import re
from pathlib import Path


KNOWLEDGE_PATH = (
    Path(__file__).parent.parent
    / "offline"
    / "knowledge"
)


def load_json(filename):
    """Load a JSON knowledge file."""

    file_path = KNOWLEDGE_PATH / filename

    with open(
        file_path,
        "r",
        encoding="utf-8"
    ) as file:
        return json.load(file)


def load_knowledge():
    """Load all available college knowledge."""

    return {
        "clubs": load_json("clubs.json"),
        "programs": load_json("programs.json"),
        "notices": load_json("notices.json"),
        "procedures": load_json("procedures.json"),
        "faqs": load_json("faqs.json")
    }


# ============================================================
# COMMON WORDS
# ============================================================

STOP_WORDS = {
    "i", "me", "my", "we", "our", "you", "your",
    "am", "is", "are", "was", "were", "be", "been",
    "to", "the", "a", "an", "and", "or", "of",
    "in", "on", "for", "with", "from", "at", "by",
    "do", "does", "did", "can", "could", "would",
    "should", "will", "this", "that", "it",
    "what", "when", "where", "who", "how",
    "which", "about", "tell", "me"
}


# ============================================================
# INTENT GROUPS
# ============================================================

INTENT_GROUPS = {

    "eligibility": {
        "join",
        "participate",
        "participation",
        "eligible",
        "eligibility",
        "allowed",
        "take",
        "part",
        "attend",
        "student"
    },

    "registration": {
        "register",
        "registration",
        "signup",
        "sign",
        "enroll",
        "enrollment"
    },

    "deadline": {
        "deadline",
        "last",
        "date",
        "closing"
    },

    "location": {
        "where",
        "location",
        "place",
        "venue",
        "ground",
        "lab"
    },

    "contact": {
        "contact",
        "person",
        "president",
        "ask",
        "reach"
    }
}


# ============================================================
# IMPORTANT TOPIC KEYWORDS
# ============================================================

IMPORTANT_KEYWORDS = {
    "running",
    "coding",
    "workshop",
    "hackathon",
    "seminar",
    "business",
    "entrepreneurship",
    "leadership",
    "quiz",
    "technology",
    "programming"
}


# ============================================================
# TEXT NORMALIZATION
# ============================================================

def normalize_text(text):
    """
    Convert text into normalized words.

    Example:
        "Can BBA students participate?"
        ->
        ["bba", "students", "participate"]
    """

    text = str(text).lower()

    # Remove punctuation
    text = re.sub(r"[^a-z0-9\s]", " ", text)

    words = text.split()

    # Remove common words
    return [
        word
        for word in words
        if word not in STOP_WORDS
    ]


# ============================================================
# INTENT DETECTION
# ============================================================

def get_intents(query):
    """Identify possible user intents from the query."""

    query_words = set(normalize_text(query))

    detected_intents = set()

    for intent, keywords in INTENT_GROUPS.items():

        if query_words.intersection(keywords):
            detected_intents.add(intent)

    return detected_intents


# ============================================================
# SEARCH KNOWLEDGE
# ============================================================

def search_knowledge(query, top_k=3):
    """
    Search college knowledge using improved keyword matching.

    The retriever considers:

    1. Exact keyword matching
    2. Important topic matching
    3. User intent
    4. Category relevance
    5. Structured document fields
    """

    knowledge = load_knowledge()

    query_words = set(normalize_text(query))
    query_lower = query.lower()

    detected_intents = get_intents(query)

    results = []

    # ========================================================
    # SEARCH EACH CATEGORY
    # ========================================================

    for category, documents in knowledge.items():

        for document in documents:

            # Combine all document fields into searchable text
            searchable_text = " ".join(
                str(value)
                for value in document.values()
            ).lower()

            document_words = set(
                normalize_text(searchable_text)
            )

            score = 0

            # =================================================
            # 1. EXACT KEYWORD MATCHING
            # =================================================

            matched_words = (
                query_words.intersection(document_words)
            )

            score += len(matched_words)

            # =================================================
            # 2. IMPORTANT TOPIC MATCHING
            # =================================================

            important_matches = (
                query_words
                .intersection(IMPORTANT_KEYWORDS)
                .intersection(document_words)
            )

            # Important topic words receive extra weight
            score += len(important_matches) * 3

            if category == "programs" and important_matches:
                score += 4
           
    		

            # =================================================
            # 3. INTENT-BASED SCORING
            # =================================================

            # -------------------------
            # Eligibility
            # -------------------------

            if "eligibility" in detected_intents:

                eligibility_text = str(
                    document.get("eligibility", "")
                ).lower()

                if eligibility_text:
                    score += 2

            # -------------------------
            # Registration
            # -------------------------

            if "registration" in detected_intents:

                registration_text = str(
                    document.get("registration_method", "")
                ).lower()

                if registration_text:
                    score += 4

            # -------------------------
            # Deadline
            # -------------------------

            if "deadline" in detected_intents:

                deadline_text = str(
                    document.get("deadline", "")
                ).lower()

                if deadline_text:
                    score += 4

            # -------------------------
            # Location
            # -------------------------

            if "location" in detected_intents:

                location_text = str(
                    document.get("location", "")
                ).lower()

                if location_text:
                    score += 4

            # -------------------------
            # Contact
            # -------------------------

            if "contact" in detected_intents:

                contact_text = str(
                    document.get("contact_person", "")
                ).lower()

                if contact_text:
                    score += 4

            # =================================================
            # 4. CATEGORY PRIORITY
            # =================================================

            # Program questions should prioritize programs
            if category == "programs":

                if detected_intents.intersection({
                    "eligibility",
                    "registration",
                    "deadline",
                    "location"
                }):
                    score += 2

            # Club questions should prioritize clubs
            if category == "clubs":

                if "club" in query_lower:
                    score += 2

            # =================================================
            # 5. SAVE RESULT
            # =================================================

            if score > 0:

                results.append({
                    "category": category,
                    "document": document,
                    "score": score,
                    "matched_words": sorted(matched_words),
                    "important_matches": sorted(
                        important_matches
                    ),
                    "intents": sorted(detected_intents)
                })

    # ========================================================
    # SORT BY RELEVANCE
    # ========================================================

    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    return results[:top_k]