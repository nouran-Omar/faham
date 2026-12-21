# فاهم | Fahem

مساعد مذاكرة عربي وإنجليزي للطلاب. بيربط أسئلة الطالب بنص المحاضرة وأرقام الصفحات، وبيسجّل نتائج الكويزات عشان يعرض أولويات المراجعة.

Fahem is a bilingual study workspace for lecture-grounded questions, quizzes and review planning.

## حالة الإصدار

الواجهة والـAPI وتخزين المحاضرات والمراجعات شغالين محلياً. الصفحة الرئيسية بتشرح المنتج، ولوحة المذاكرة موجودة في مسار مستقل. المساحة الحالية مرتبطة بمعرّف في المتصفح، من غير حسابات أو تسجيل دخول. شاشات الدخول والتسجيل تصميم تجريبي فقط، ومش مرتبطة بإنشاء حساب. استخدمي بيانات غير شخصية.

The default retrieval provider uses character hashing. The optional multilingual-e5 provider and Ollama adapter require their respective models. The recall curve uses a transparent heuristic until a model is trained from real, time-ordered review records. No recall accuracy claim is made. PostgreSQL and container deployment still need verification on the chosen host.

## هيكل المشروع

| المجلد | المسؤولية |
|---|---|
| `frontend/` | React, TypeScript, Vite, Tailwind, RTL/LTR and routes |
| `backend/` | FastAPI, repositories, ingestion, retrieval, quizzes and review data |
| `ml/` | Feature extraction, chronological training and evaluation |
| `infra/` | Compose and PostgreSQL schema |
| `docs/` | Architecture, API, hosting, model notes and screenshots |

## التشغيل المحلي

من جذر المشروع، شغّلي خادم البيانات في نافذة طرفية.

```powershell
python -m venv backend/.venv
& backend/.venv/Scripts/python.exe -m pip install -r backend/requirements.txt
& backend/.venv/Scripts/python.exe -m uvicorn backend.app.main:app --reload --port 8000
```

وفي نافذة تانية شغّلي الواجهة.

```powershell
npm ci --prefix frontend
npm run dev --prefix frontend
```

افتحي عنوان Vite الظاهر. الصفحة الرئيسية بتشرح فاهم؛ «ابدئي تجربة فاهم» تفتح رفع المحاضرات بعد اتصال الـAPI.

## Local setup

The API defaults to SQLite and a local extractive answer provider. To use multilingual-e5, install `backend/requirements-e5.txt` and set `EMBEDDING_PROVIDER=e5` before starting the API. E5 downloads its model on first use. For generated answers, configure the Ollama adapter as described in [architecture](docs/architecture.md).

```powershell
& backend/.venv/Scripts/python.exe -m pytest backend/tests ml/tests -q
npm run build --prefix frontend
```

## Architecture

```mermaid
flowchart LR
  UI[React workspace] --> API[FastAPI]
  API --> S[Study services]
  S --> R[Repositories]
  R --> DB[(SQLite or PostgreSQL + pgvector)]
  S --> E[Hash or multilingual-e5]
  S --> L[Extractive or Ollama]
  ML[Optional trained recall model] --> S
```

## النشر

- [إعداد Netlify والـAPI وقاعدة البيانات](docs/database-hosting.md)
- [تفاصيل المعمارية وحدود النسخة](docs/architecture.md)
- [مرجع API](docs/api-reference.md)
- [تدريب وتقييم التذكّر](docs/ml-forgetting-model.md)
- [نتائج التحقق](docs/verification.md)

الصفحات العامة تشمل `/` للصفحة الرئيسية، و`/tips` لنصائح المذاكرة، و`/guide` لدليل المشروع وروابط Swagger. توثيق الـAPI المحلي متاح من `/api/docs` أثناء تشغيل الواجهة والـAPI.

Netlify بيستضيف الواجهة الثابتة. الـAPI وقاعدة البيانات والموديل محتاجين استضافة منفصلة. إعداد الربط موضح في دليل الاستضافة.

## Screenshots

الصور اتاخدت من التطبيق الشغال باستخدام مساحة عرض وبيانات مراجعة تجريبية أنشأها سكربت الالتقاط.

![Home page](docs/screenshots/07-home.png)

![Dashboard](docs/screenshots/02-dashboard.png)

```powershell
node frontend/scripts/capture.mjs
```

لازم الواجهة والـAPI يكونوا شغالين قبل التقاط الصور. السكربت بيستخدم Chrome المثبّت على ويندوز أو متصفح Playwright المتاح.
