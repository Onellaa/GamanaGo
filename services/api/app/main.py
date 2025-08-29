# services/api/app/main.py
from fastapi import FastAPI
from pydantic import BaseModel

from typing import List, Literal

app = FastAPI(
    title="GamanaGo API",
    version="0.1.0",
)

# --- Optional: CORS (helps when calling from mobile) ---
# from fastapi.middleware.cors import CORSMiddleware
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],      # tighten later
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )
# --- Models (request/response) ---
class Leg(BaseModel):
    mode: Literal["walk","bus","train","tuk"]
    from_name: str
    to_name: str
    duration_min: int
    cost_lkr: float

class Itinerary(BaseModel):
    id: str
    total_duration_min: int
    total_cost_lkr: float
    legs: List[Leg]

class PlanRequest(BaseModel):
    from_lat: float
    from_lng: float
    to_lat: float
    to_lng: float
    pref: Literal["fastest","cheapest","fewest_changes"] = "fastest"

# --- Routes ---
@app.get("/")
def home():
    return {
        "message": "GamanaGo API is running. Use /docs to try endpoints. POST /plan expects a JSON body."
    }

@app.get("/health")
def health():
    return {"ok": True, "service": "GamanaGo API"}

# Nice hint if someone accidentally does GET /plan
@app.get("/plan")
def plan_hint():
    return {"hint": "Use POST /plan with a JSON body. See /docs for the schema."}

@app.post("/plan")
def plan(req: PlanRequest):
    # Mock itineraries for now
    demo = [
        Itinerary(
            id="demo-1",
            total_duration_min=52,
            total_cost_lkr=180.0,
            legs=[
                Leg(mode="walk", from_name="Your Location", to_name="Pettah Bus Stand", duration_min=7, cost_lkr=0),
                Leg(mode="bus", from_name="Pettah", to_name="Kaduwela", duration_min=35, cost_lkr=150),
                Leg(mode="tuk", from_name="Kaduwela", to_name="Destination", duration_min=10, cost_lkr=30),
            ],
        )
    ]
    if req.pref == "cheapest":
        demo.sort(lambda x: x.total_cost_lkr)  # pydantic models are fine here
    else:
        demo.sort(key=lambda x: x.total_duration_min)
    return {"itineraries": [d.model_dump() for d in demo]}
