from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from .models import Item

# Simple keyword map for auto-categorization
CATEGORY_KEYWORDS = {
    'electronics': ['phone', 'charger', 'laptop', 'earbuds', 'earphone', 'headphone', 'cable', 'mouse', 'keyboard', 'watch'],
    'id_card': ['id card', 'id', 'card', 'license', 'passport', 'document', 'certificate'],
    'books': ['book', 'notebook', 'pen', 'pencil', 'stationery', 'calculator', 'bag'],
    'clothing': ['jacket', 'shirt', 'scarf', 'cap', 'hat', 'shoe', 'sweater', 'hoodie'],
}

def auto_categorize(title, description):
    text = f"{title} {description}".lower()
    for category, keywords in CATEGORY_KEYWORDS.items():
        for kw in keywords:
            if kw in text:
                return category
    return 'other'


def find_matches(item, top_n=3):
    """
    Compare this item's text against all OPPOSITE-status, unresolved items
    using TF-IDF + cosine similarity. Returns top N matches with scores.
    """
    opposite_status = 'found' if item.status == 'lost' else 'lost'
    candidates = Item.objects.filter(status=opposite_status, resolved=False).exclude(pk=item.pk)

    if not candidates.exists():
        return []

    # Build corpus: candidate texts + the item itself (last position)
    corpus = [f"{c.title} {c.description} {c.location}" for c in candidates]
    corpus.append(f"{item.title} {item.description} {item.location}")

    vectorizer = TfidfVectorizer(stop_words='english')
    tfidf_matrix = vectorizer.fit_transform(corpus)

    # Compare last row (our item) against all others
    similarity_scores = cosine_similarity(tfidf_matrix[-1], tfidf_matrix[:-1])[0]

    # Pair each candidate with its score, sort descending
    scored = list(zip(candidates, similarity_scores))
    scored.sort(key=lambda x: x[1], reverse=True)

    results = []
    for candidate, score in scored[:top_n]:
        if score > 0:  # ignore zero-similarity matches
            results.append({
                'item_id': candidate.id,
                'title': candidate.title,
                'description': candidate.description,
                'location': candidate.location,
                'status': candidate.status,
                'confidence': round(float(score) * 100, 1)  # as percentage
            })
    return results