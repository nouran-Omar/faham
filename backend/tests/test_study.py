from io import BytesIO
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from backend.app.db import Base, get_session
from backend.app.main import app
from backend.app.services.ingestion import split_page


def pdf_bytes():
    texts = ["A transaction groups database operations into one logical unit.",
             "A primary key uniquely identifies a row in a table."]
    objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 7 0 R >> >> /Contents 4 0 R >>",
        "",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>",
        "",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    for index, text in enumerate(texts):
        stream = f"BT /F1 16 Tf 70 700 Td ({text}) Tj ET"
        objects[3 if index == 0 else 5] = f"<< /Length {len(stream)} >>\nstream\n{stream}\nendstream"
    pdf = "%PDF-1.4\n"
    offsets = []
    for index, obj in enumerate(objects, 1):
        offsets.append(len(pdf.encode()))
        pdf += f"{index} 0 obj\n{obj}\nendobj\n"
    xref = len(pdf.encode())
    pdf += f"xref\n0 {len(offsets)+1}\n0000000000 65535 f \n"
    for offset in offsets:
        pdf += f"{offset:010d} 00000 n \n"
    pdf += f"trailer\n<< /Size {len(offsets)+1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF"
    return pdf.encode()


def test_study_flow():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    sessions = sessionmaker(bind=engine, expire_on_commit=False)

    def session_override():
        with sessions() as session:
            yield session

    app.dependency_overrides[get_session] = session_override
    try:
        client = TestClient(app)
        space = client.post("/spaces", json={"name": "Test learner", "locale": "en"}).json()
        base = "/spaces/" + space["id"]
        assert client.get(base + "/dashboard").json()["state"] == "cold_start"
        files = {"file": ("lecture.pdf", BytesIO(pdf_bytes()), "application/pdf")}
        lecture = client.post(base + "/lectures", files=files).json()
        assert len(lecture["pages"]) == 2
        lecture_url = base + "/lectures/" + lecture["id"]
        assert client.get(lecture_url + "/file").content == pdf_bytes()
        duplicate = client.post(base + "/lectures",
                                files={"file": ("copy.pdf", pdf_bytes(), "application/pdf")}).json()
        assert duplicate["id"] == lecture["id"]
        answer = client.post(lecture_url + "/questions",
                             json={"question": "What is a transaction?", "locale": "en"}).json()
        assert answer["sources"][0]["page"] == 1
        quiz = client.post(lecture_url + "/quizzes", json={"page": 1, "locale": "en"}).json()
        choice = quiz["questions"][0]["correct"]
        result = client.post(base + "/quizzes/" + quiz["id"] + "/answers",
                             json={"question_index": 0, "choice": choice}).json()
        assert result["correct"]
        dashboard = client.get(base + "/dashboard").json()
        assert dashboard["xp"] == 50
        assert dashboard["streak_days"] == 1
        assert dashboard["state"] == "ready"
        assert client.post(lecture_url + "/bookmarks/1").json()["bookmarks"]
        assert client.get("/glossary").json()
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


def test_chunks_keep_page_text():
    assert split_page("  ") == []
    assert split_page("a" * 1000)[0] == "a" * 900
    assert len(split_page("a" * 1000)) == 2
