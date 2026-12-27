FROM python:3.11-slim

WORKDIR /app

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Install application dependencies
COPY requirements-serve.txt .

RUN pip install --no-cache-dir -r requirements-serve.txt

# Install CPU-only PyTorch
RUN pip install --no-cache-dir \
    torch --index-url https://download.pytorch.org/whl/cpu

# Copy application source code
COPY app/ ./app/
COPY src/ ./src/

# Download and extract the production model
ARG MODEL_URL=https://github.com/thakurswetan200-dotcom/Ticketcounter-fasttext-new/releases/download/model-v1.0.0/ticketrouter-model-v1.zip

RUN python -c "import urllib.request, zipfile; urllib.request.urlretrieve('${MODEL_URL}', '/tmp/model.zip'); zipfile.ZipFile('/tmp/model.zip').extractall('/app/models')" \
    && rm /tmp/model.zip

# Render provides PORT at runtime
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
