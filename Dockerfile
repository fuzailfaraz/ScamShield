# Hugging Face Spaces (Docker). Put models/ next to this file if you trained a model.
FROM python:3.12-slim
WORKDIR /app
COPY requirements-api.txt .
RUN pip install --no-cache-dir -r requirements-api.txt
COPY src ./src
COPY api ./api
COPY web/config ./web/config
COPY models ./models
ENV ALLOWED_ORIGINS=https://YOUR-FRONTEND-DOMAIN
EXPOSE 7860
CMD ["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "7860"]
