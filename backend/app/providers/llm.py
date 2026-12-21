from typing import Protocol
import httpx
from ..config import Settings


class AnswerProvider(Protocol):
    def answer(self, question: str, passages: list[dict], locale: str, tone: str) -> str: ...


class ExtractiveAnswer:
    def answer(self, question: str, passages: list[dict], locale: str, tone: str) -> str:
        return passages[0]["text"] if passages else ""


class OllamaAnswer:
    def __init__(self, settings: Settings):
        self.url = settings.ollama_url.rstrip("/")
        self.model = settings.ollama_model
        if not self.model:
            raise ValueError("Set OLLAMA_MODEL to use the Ollama provider")

    def answer(self, question: str, passages: list[dict], locale: str, tone: str) -> str:
        context = "\n\n".join(f'Page {p["page"]}: {p["text"]}' for p in passages)
        language = "Arabic" if locale == "ar" else "English"
        style = {"simple": "Explain simply with a short example when supported.",
                 "brief": "Keep the answer brief.",
                 "exam": "Use precise exam-ready terminology."}[tone]
        prompt = (
            f"Answer the question in {language} using the lecture excerpts. {style} "
            "If the excerpts do not answer it, say so.\n"
            f"Question: {question}\nLecture excerpts:\n{context}"
        )
        response = httpx.post(self.url + "/api/generate", json={
            "model": self.model, "prompt": prompt, "stream": False}, timeout=120)
        response.raise_for_status()
        return str(response.json()["response"]).strip()


def get_answer_provider(settings: Settings) -> AnswerProvider:
    if settings.llm_provider == "extractive":
        return ExtractiveAnswer()
    if settings.llm_provider == "ollama":
        return OllamaAnswer(settings)
    raise ValueError("Unknown answer provider")
