from CampusVerse.CAMPUSVERSE.chatbot.app.online.retriever import search_knowledge


question = "I'm studying BBA. Am I allowed to take part in the running activity?"

results = search_knowledge(question)

print("\nQuestion:")
print(question)

print("\nRelevant information:\n")

for result in results:

    print("Category:", result["category"])
    print("Similarity:", round(result["score"], 3))
    print("Document:", result["document"])
    print("-" * 60)