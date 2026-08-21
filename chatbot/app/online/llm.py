import ollama


def generate_with_llm(query, context):
    prompt = f"""
You are a helpful college AI assistant.

Answer the user's question using ONLY the college information
provided below.

If the answer cannot be found in the provided information,
say that you could not find it in the college knowledge base.

Do not invent information.

COLLEGE INFORMATION:
{context}

USER QUESTION:
{query}

Give a clear and concise answer.
"""

    response = ollama.chat(
        model="qwen3:4b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response["message"]["content"]