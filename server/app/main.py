import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from .models import DiagnosticRequest, DiagnosticResponse
from .diagnostics import diagnose

DB_PATH = Path(__file__).resolve().parent.parent / "iknow.db"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize the local schema and seed the first appliance at startup."""
    with sqlite3.connect(DB_PATH) as db:
        db.executescript(
            """CREATE TABLE IF NOT EXISTS appliances (id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, model_kind TEXT NOT NULL, model_source TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS components (id TEXT PRIMARY KEY, appliance_id TEXT NOT NULL REFERENCES appliances(id), name TEXT NOT NULL, description TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS symptoms (id TEXT PRIMARY KEY, appliance_id TEXT NOT NULL REFERENCES appliances(id), description TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS faults (id TEXT PRIMARY KEY, appliance_id TEXT NOT NULL REFERENCES appliances(id), description TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS fault_symptoms (fault_id TEXT REFERENCES faults(id), symptom_id TEXT REFERENCES symptoms(id), PRIMARY KEY(fault_id, symptom_id));
        CREATE TABLE IF NOT EXISTS learning_modules (id TEXT PRIMARY KEY, appliance_id TEXT NOT NULL REFERENCES appliances(id), title TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS module_components (module_id TEXT REFERENCES learning_modules(id), component_id TEXT REFERENCES components(id), PRIMARY KEY(module_id, component_id));
        CREATE TABLE IF NOT EXISTS safety_requirements (id TEXT PRIMARY KEY, appliance_id TEXT NOT NULL REFERENCES appliances(id), guidance TEXT NOT NULL);"""
        )
        db.execute(
            "INSERT OR IGNORE INTO appliances VALUES (?, ?, ?, ?, ?)",
            (
                "pedestal-fan",
                "Pedestal fan",
                "Electric fans",
                "procedural",
                "pedestal-fan",
            ),
        )
    yield


app = FastAPI(title="I-KNOW API", version="0.1.0", lifespan=lifespan)


@app.get("/api/health")
def health():
    """Expose a lightweight service availability check."""
    return {"status": "ok"}


@app.post("/api/diagnose", response_model=DiagnosticResponse)
def diagnostic(request: DiagnosticRequest):
    """Return the mock learning response using the validated API contract."""
    return diagnose(request)
