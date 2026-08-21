from sentence_transformers import SentenceTransformer


MODEL_NAME = "all-MiniLM-L6-v2"

model = SentenceTransformer(MODEL_NAME)


def create_embedding(text):
    """Convert one piece of text into an embedding."""

    return model.encode(
        text,
        convert_to_numpy=True
    )


def create_embeddings(texts):
    """Convert multiple texts into embeddings."""

    return model.encode(
        texts,
        convert_to_numpy=True
    )