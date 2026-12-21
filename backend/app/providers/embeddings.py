from functools import lru_cache
from typing import Protocol
from sklearn.feature_extraction.text import HashingVectorizer


class Embedder(Protocol):
    def passages(self, texts: list[str]) -> list[list[float]]: ...
    def query(self, text: str) -> list[float]: ...


class HashEmbedder:
    """Local character features for a lightweight, non-semantic baseline."""
    def __init__(self):
        self.vectorizer = HashingVectorizer(
            n_features=768, analyzer="char_wb", ngram_range=(3, 5),
            alternate_sign=False, norm="l2")

    def passages(self, texts: list[str]) -> list[list[float]]:
        return self.vectorizer.transform(texts).toarray().tolist()

    def query(self, text: str) -> list[float]:
        return self.passages([text])[0]


class E5Embedder:
    def __init__(self):
        from sentence_transformers import SentenceTransformer
        self.model = SentenceTransformer("intfloat/multilingual-e5-base")

    def passages(self, texts: list[str]) -> list[list[float]]:
        return self.model.encode(
            ["passage: " + text for text in texts],
            normalize_embeddings=True).tolist()

    def query(self, text: str) -> list[float]:
        return self.model.encode("query: " + text, normalize_embeddings=True).tolist()


@lru_cache
def get_embedder(name: str) -> Embedder:
    if name == "hash":
        return HashEmbedder()
    if name == "e5":
        return E5Embedder()
    raise ValueError("Unknown embedding provider")
