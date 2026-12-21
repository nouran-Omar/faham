# Architecture

## Runtime

The React application uses same-origin `/api` requests. Vite proxies them to FastAPI during development. Netlify can rewrite them to a separately hosted API. The Compose frontend routes them to the backend service. PDF pages are rendered by the browser's built-in PDF viewer, with Fahem page controls around it; citation buttons navigate directly to the cited page.

The public routes `/`, `/tips`, `/guide`, `/login` and `/register` use a standalone page shell and do not start the study API. The project guide links to FastAPI's Swagger page at `/api/docs`. Login and registration are visual previews only. The dashboard and study routes use the current browser's stored study-space ID; this is not a user identity and does not provide per-account data isolation.

FastAPI routes call services and repositories. Repositories use SQLAlchemy with SQLite for local development or PostgreSQL with pgvector for vector search. A study space stores its name, locale and bookmarks. The browser retains the space ID.

The current study spaces have no account authentication. IDs organize data and do not establish identity. The application is a limited prototype and should use non-personal demonstration data.

## Ingestion

PDF text is extracted page by page with pypdf. Each chunk retains the physical page number. Reuploading identical content with the same embedding provider in one space returns the existing lecture. PDF pages without a text layer need OCR, which is not implemented.

The default character-hash representation is a lightweight local baseline. It does not provide cross-language semantic understanding. The optional `e5` provider uses `intfloat/multilingual-e5-base` with passage and query prefixes and normalized 768-dimensional vectors. PostgreSQL uses pgvector cosine distance. SQLite computes similarity in the application.

## Answers and quizzes

The default answer provider returns the highest-ranked excerpt and its page. The optional Ollama provider generates an answer from retrieved excerpts. Source badges open the corresponding PDF page. The source list identifies retrieved material and does not prove every generated sentence is supported.

Quizzes currently use source-excerpt recognition questions. Review history changes question ordering by prioritizing previously missed pages. More varied conceptual question generation remains future work.

## Recall estimates

The baseline decays with elapsed time and the last answer. An optional calibrated classifier can estimate the probability of a correct next review. See [model notes](ml-forgetting-model.md). The estimate is not a measured memory score.

## Optional local models

Install `backend/requirements-e5.txt` and set `EMBEDDING_PROVIDER=e5` for E5. Existing lectures retain the provider used at ingestion.

For a running Ollama service, set `LLM_PROVIDER=ollama`, `OLLAMA_URL` to its base URL and `OLLAMA_MODEL` to an installed model name. The default `extractive` mode requires no LLM service.

## References

- [Multilingual E5 model card](https://huggingface.co/intfloat/multilingual-e5-base)
- [pgvector Python integration](https://github.com/pgvector/pgvector-python)
- [FastAPI file uploads](https://fastapi.tiangolo.com/tutorial/request-files/)
