# Build from the repository root (Render: dockerContext "."), so the curriculum JSON that the
# content-version endpoint hashes can be copied next to the API with the same relative layout.
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 PIP_DISABLE_PIP_VERSION_CHECK=1
WORKDIR /srv

COPY apps/api/pyproject.toml apps/api/pyproject.toml
COPY apps/api/app apps/api/app
COPY packages/content/data packages/content/data
RUN pip install -e apps/api

RUN useradd --create-home --uid 10001 api
USER api
WORKDIR /srv/apps/api

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import urllib.request,os;urllib.request.urlopen('http://127.0.0.1:'+os.environ.get('PORT','8000')+'/health')"
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
