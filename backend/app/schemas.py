from typing import Literal
from pydantic import BaseModel, Field


class SpaceInput(BaseModel):
    name: str = Field(default="", max_length=100)
    locale: Literal["ar", "en"] = "ar"
    daily_goal: int = Field(default=5, ge=1, le=50)


class QuestionInput(BaseModel):
    question: str = Field(min_length=2, max_length=2000)
    locale: Literal["ar", "en"] = "ar"
    tone: Literal["simple", "brief", "exam"] = "simple"


class QuizInput(BaseModel):
    page: int | None = Field(default=None, ge=1)
    locale: Literal["ar", "en"] = "ar"


class AnswerInput(BaseModel):
    question_index: int = Field(ge=0)
    choice: int = Field(ge=0)
