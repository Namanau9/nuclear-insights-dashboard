import csv
import json
import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str
    sources: list[str] = []


ROOT_DIR = Path(__file__).resolve().parents[1]
DATASETS_DIR = ROOT_DIR / "datasets"
DEFAULT_FRONTEND_ORIGINS = (
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
)


def _load_allowed_origins() -> list[str]:
    raw_origins = os.getenv("FRONTEND_ORIGINS", "")
    if not raw_origins.strip():
        return list(DEFAULT_FRONTEND_ORIGINS)

    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


app = FastAPI(title="Nuclear Insights API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_load_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _read_json_file(file_path: Path):
    with file_path.open("r", encoding="utf-8") as f:
        return json.load(f)


def _read_csv_file(file_path: Path):
    with file_path.open("r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def _normalize_text(value: str) -> str:
    return " ".join(value.lower().split())


def _load_nuclear_states():
    rows = _read_csv_file(DATASETS_DIR / "nuclear_states_latest.csv")
    states = []
    for row in rows:
        states.append(
            {
                "country": row["country"],
                "iso3": row["iso3"],
                "lat": float(row["lat"]),
                "lon": float(row["lon"]),
                "warheads_estimated": int(row["warheads_estimated"]),
                "color_hex": row.get("color_hex", "#3B82F6"),
                "source": row.get("source", ""),
                "source_url": row.get("source_url", ""),
                "last_updated": row.get("last_updated", ""),
            }
        )
    return states


def _load_warheads_trend():
    rows = _read_csv_file(DATASETS_DIR / "warheads_by_country_year.csv")
    by_year = {}
    for row in rows:
        year = row["year"]
        country = row["country"]
        count = int(row["warheads_estimated"])
        if country not in ("United States", "Russia"):
            continue

        if year not in by_year:
            by_year[year] = {"year": year, "US": 0, "Russia": 0}

        if country == "United States":
            by_year[year]["US"] = count
        elif country == "Russia":
            by_year[year]["Russia"] = count

    return [by_year[k] for k in sorted(by_year.keys(), key=lambda x: int(x))]


def _load_dashboard_metrics():
    return _read_json_file(DATASETS_DIR / "dashboard_metrics_latest.json")


def _load_timeline_events():
    return _read_json_file(DATASETS_DIR / "nuclear_timeline_events.json")


def _load_quiz_questions():
    return _read_json_file(DATASETS_DIR / "quiz_questions.json")


def _load_treaties_reference():
    return _read_json_file(DATASETS_DIR / "treaties_reference.json")


def _load_rag_index():
    index_path = DATASETS_DIR / "rag_index.json"
    if not index_path.exists():
        return {"chunks": []}
    return _read_json_file(index_path)


def _score_text_match(query: str, text: str) -> int:
    query_tokens = set(_normalize_text(query).split())
    text_tokens = set(_normalize_text(text).split())
    return len(query_tokens & text_tokens)


def _find_relevant_sources(query: str) -> list[str]:
    sources: list[str] = []

    for treaty in _load_treaties_reference():
        haystack = " ".join(
            [
                treaty.get("name", ""),
                treaty.get("summary", ""),
                treaty.get("treaty_id", ""),
            ]
        )
        if _score_text_match(query, haystack) > 0:
            sources.append(f"{treaty['name']} ({treaty['official_url']})")

    rag_index = _load_rag_index()
    ranked_chunks = sorted(
        rag_index.get("chunks", []),
        key=lambda chunk: _score_text_match(query, chunk.get("text", "")),
        reverse=True,
    )
    for chunk in ranked_chunks[:2]:
        if _score_text_match(query, chunk.get("text", "")) == 0:
            continue
        sources.append(chunk.get("source_path", chunk.get("source", "RAG corpus")))

    if not sources:
        sources.append("SIPRI/FAS educational datasets")

    # Keep order stable while de-duplicating.
    deduped = []
    seen = set()
    for source in sources:
        if source in seen:
            continue
        seen.add(source)
        deduped.append(source)
    return deduped


def _build_chat_reply(query: str) -> str:
    lower_query = _normalize_text(query)
    metrics = _load_dashboard_metrics()
    states = _load_nuclear_states()

    if "which countries" in lower_query or "countries have weapons" in lower_query:
        countries = ", ".join(state["country"] for state in states)
        return (
            f"Public educational estimates in this dataset list {len(states)} nuclear-armed states: "
            f"{countries}."
        )

    if "treaty" in lower_query or "npt" in lower_query:
        return (
            "The Treaty on the Non-Proliferation of Nuclear Weapons (NPT) is the core global "
            "non-proliferation framework. It is organized around non-proliferation, peaceful use "
            "of nuclear energy, and long-term disarmament commitments."
        )

    if "deterrence" in lower_query:
        return (
            "Nuclear deterrence is the idea that the threat of severe retaliation can discourage "
            "an adversary from starting a conflict. In public policy discussions, it is usually "
            "framed around preventing escalation rather than winning a nuclear exchange."
        )

    return (
        "This project uses public educational data only. In the current dataset snapshot, there are "
        f"{metrics['nuclear_states_count']} nuclear-armed states with an estimated global total of "
        f"about {metrics['global_warheads_estimate']:,} warheads, and the long-term trend since the "
        "Cold War peak is downward even as modernization programs continue."
    )


@app.get("/")
def read_root():
    return {"status": "ok", "message": "Nuclear Insights API is running."}


@app.get("/api/health")
def healthcheck():
    return {"status": "ok", "service": "backend"}


@app.get("/api/data/dashboard")
def dashboard_data():
    return {
        "metrics": _load_dashboard_metrics(),
        "nuclear_states": _load_nuclear_states(),
        "arsenal_trend": _load_warheads_trend(),
    }


@app.get("/api/data/timeline")
def timeline_data():
    return {"events": _load_timeline_events()}


@app.get("/api/data/quiz")
def quiz_data():
    return {"questions": _load_quiz_questions()}


@app.get("/api/data/treaties")
def treaties_data():
    return {"treaties": _load_treaties_reference()}


@app.post("/api/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest):
    reply = _build_chat_reply(request.message)
    sources = _find_relevant_sources(request.message)
    return ChatResponse(reply=reply, sources=sources)


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
