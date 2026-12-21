from dataclasses import dataclass
import os


@dataclass(frozen=True)
class Settings:
    database_url: str
    embedding_provider: str
    llm_provider: str
    ollama_url: str
    ollama_model: str
    model_path: str


def get_settings() -> Settings:
    url = os.getenv("DATABASE_URL", "sqlite:///./fahem.db")
    if url.startswith("postgres://"):
        url = "postgresql+psycopg://" + url.removeprefix("postgres://")
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url.removeprefix("postgresql://")
    return Settings(
        database_url=url,
        embedding_provider=os.getenv("EMBEDDING_PROVIDER", "hash"),
        llm_provider=os.getenv("LLM_PROVIDER", "extractive"),
        ollama_url=os.getenv("OLLAMA_URL", "http://localhost:11434"),
        ollama_model=os.getenv("OLLAMA_MODEL", ""),
        model_path=os.getenv("ML_MODEL_PATH", ""),
    )
