from typing import Literal, Optional, Union
from pydantic import BaseModel, Field

# Shared request and response contracts; commands intentionally accept only known actions.
ComponentId = Literal[
    "front-grille",
    "rear-grille",
    "blades",
    "motor-housing",
    "motor-assembly",
    "shaft",
    "stand",
    "base",
    "controls",
]


# Appliance and curriculum records provide a foundation for additional models.
class Appliance(BaseModel):
    id: str
    name: str
    category: str
    model_kind: Literal["procedural", "glb"]
    model_source: str


class Component(BaseModel):
    id: str
    appliance_id: str
    name: str
    description: str


class Symptom(BaseModel):
    id: str
    appliance_id: str
    description: str


class Fault(BaseModel):
    id: str
    appliance_id: str
    description: str
    symptom_ids: list[str] = []


class LearningModule(BaseModel):
    id: str
    appliance_id: str
    title: str
    component_ids: list[str] = []


class SafetyRequirement(BaseModel):
    id: str
    appliance_id: str
    guidance: str


# Each scene command has an explicit shape and bounded values.
class SelectCommand(BaseModel):
    action: Literal["select"]
    componentId: ComponentId


class ExplodeCommand(BaseModel):
    action: Literal["explode"]
    value: float = Field(ge=0, le=1, allow_inf_nan=False)


class SpeedCommand(BaseModel):
    action: Literal["speed"]
    value: Literal["off", "low", "medium", "high"]


class ResetCommand(BaseModel):
    action: Literal["reset"]


SceneCommand = Union[SelectCommand, ExplodeCommand, SpeedCommand, ResetCommand]


# The public API validates both incoming questions and outgoing scene commands.
class DiagnosticRequest(BaseModel):
    appliance_id: Literal["pedestal-fan"]
    question: str = Field(min_length=1, max_length=1000)


class DiagnosticResponse(BaseModel):
    answer: str
    scene_command: Optional[SceneCommand] = None
