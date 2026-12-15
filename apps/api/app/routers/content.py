import hashlib
import json
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter

from app.config import settings
from app.models import ContentVersionOut

router = APIRouter(prefix="/v1/content", tags=["content"])

# The curriculum JSON lives in packages/content/data (copied from reference/curriculum/spec).
_DATA = Path(__file__).resolve().parents[4] / "packages" / "content" / "data"
_FILES = {"1": "age2_level1.json", "2": "age3_level2.json"}


@lru_cache(maxsize=1)
def _compute() -> ContentVersionOut:
    digest = hashlib.sha256()
    levels: dict[str, dict[str, int]] = {}
    for level, name in _FILES.items():
        path = _DATA / name
        if not path.exists():
            continue
        raw = path.read_bytes()
        digest.update(raw)
        days = json.loads(raw)["days"]
        levels[level] = {"days": len(days), "topics": sum(len(d["topics"]) for d in days)}
    version = settings.content_version or (digest.hexdigest()[:12] if levels else "unknown")
    return ContentVersionOut(version=version, levels=levels)


@router.get("/version", response_model=ContentVersionOut)
def content_version():
    """The app compares this with the version it has bundled to know when new content exists."""
    return _compute()
