# API reference

The interactive OpenAPI page is available at `/docs` on the FastAPI service. The frontend calls these routes through `/api`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Service status |
| POST | `/spaces` | Create a study space |
| GET, PUT | `/spaces/{space_id}` | Read or update preferences |
| GET | `/spaces/{space_id}/dashboard` | KPIs, heatmap, queue and curve |
| GET, POST | `/spaces/{space_id}/lectures` | List or upload a PDF as multipart `file` |
| GET | `/spaces/{space_id}/lectures/{lecture_id}` | Lecture pages |
| GET | `/spaces/{space_id}/lectures/{lecture_id}/file` | Original PDF |
| POST | `/spaces/{space_id}/lectures/{lecture_id}/questions` | Retrieve an answer and sources |
| POST | `/spaces/{space_id}/lectures/{lecture_id}/quizzes` | Create a quiz |
| GET | `/spaces/{space_id}/quizzes/{quiz_id}` | Read a quiz |
| POST | `/spaces/{space_id}/quizzes/{quiz_id}/answers` | Record an answer |
| POST | `/spaces/{space_id}/lectures/{lecture_id}/bookmarks/{page}` | Toggle a saved page |
| GET | `/glossary` | Bilingual terms |

Example question body

```json
{"question":"What is 3NF?","locale":"en","tone":"simple"}
```

Question responses contain `answer`, `sources` with page, text and score, and `mode`. A `no_match` response has no sources. The supported tones are `simple`, `brief` and `exam`. Tone affects the generation provider.

Quiz creation accepts an optional `page` and a `locale`. An answer body contains `question_index` and `choice`, both zero-based. Repeated submissions for the same quiz question return the recorded result.

Study spaces do not authenticate users. Do not use this API for private student records.
