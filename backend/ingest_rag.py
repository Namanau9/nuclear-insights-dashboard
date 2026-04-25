import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
DATASETS_DIR = ROOT_DIR / "datasets"
MODELS_DIR = ROOT_DIR / "models"
CORPUS_DIR = DATASETS_DIR / "rag_corpus"
INDEX_FILE = DATASETS_DIR / "rag_index.json"
EMBEDDINGS_CONFIG = MODELS_DIR / "embeddings_config.json"


def load_embeddings_config() -> dict:
    if not EMBEDDINGS_CONFIG.exists():
        return {"chunk_size": 700, "chunk_overlap": 120}

    with EMBEDDINGS_CONFIG.open("r", encoding="utf-8") as f:
        cfg = json.load(f)

    return {
        "chunk_size": int(cfg.get("chunk_size", 700)),
        "chunk_overlap": int(cfg.get("chunk_overlap", 120)),
    }


def tokenize(text: str) -> list[str]:
    tokens = re.findall(r"[a-zA-Z0-9]+", text.lower())
    # Keep insertion order while removing duplicates.
    seen = set()
    unique = []
    for t in tokens:
        if t in seen:
            continue
        seen.add(t)
        unique.append(t)
    return unique


def chunk_text(text: str, chunk_size: int, chunk_overlap: int) -> list[str]:
    text = " ".join(text.split())
    if not text:
        return []

    chunks = []
    start = 0
    step = max(1, chunk_size - chunk_overlap)

    while start < len(text):
        end = min(len(text), start + chunk_size)
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end >= len(text):
            break
        start += step

    return chunks


def read_corpus_files() -> list[tuple[Path, str]]:
    if not CORPUS_DIR.exists():
        return []

    files = []
    for path in sorted(CORPUS_DIR.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in {".md", ".txt"}:
            continue
        text = path.read_text(encoding="utf-8")
        files.append((path, text))
    return files


def build_index() -> dict:
    cfg = load_embeddings_config()
    corpus = read_corpus_files()

    chunks = []
    chunk_counter = 1

    for path, text in corpus:
        for chunk in chunk_text(text, cfg["chunk_size"], cfg["chunk_overlap"]):
            chunks.append(
                {
                    "chunk_id": f"chunk-{chunk_counter}",
                    "source": path.name,
                    "source_path": str(path.relative_to(ROOT_DIR)).replace('\\\\', '/'),
                    "text": chunk,
                    "tokens": tokenize(chunk),
                }
            )
            chunk_counter += 1

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "chunk_size": cfg["chunk_size"],
        "chunk_overlap": cfg["chunk_overlap"],
        "chunk_count": len(chunks),
        "chunks": chunks,
    }


def main() -> None:
    index = build_index()
    INDEX_FILE.write_text(json.dumps(index, indent=2), encoding="utf-8")
    print(f"Built RAG index with {index['chunk_count']} chunks at {INDEX_FILE}")


if __name__ == "__main__":
    main()
