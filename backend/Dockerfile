FROM python:3.13-slim
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
COPY backend/requirements-e5.txt backend/requirements-e5.txt
ARG INSTALL_E5=0
RUN if [ "$INSTALL_E5" = "1" ]; then pip install --no-cache-dir -r backend/requirements-e5.txt; else pip install --no-cache-dir -r backend/requirements.txt; fi
COPY backend/__init__.py backend/__init__.py
COPY backend/app backend/app
COPY ml ml
EXPOSE 8000
CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
