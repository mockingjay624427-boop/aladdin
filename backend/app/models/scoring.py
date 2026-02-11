from pydantic import BaseModel, Field


class ScoringRequest(BaseModel):
    entity_id: str = Field(..., description="Unique identifier for the entity to score")
    entity_name: str = Field(..., description="Name of the entity")
    provider: str = Field(default="mock", description="Scoring provider to use")
    parameters: dict[str, str | int | float] = Field(
        default_factory=dict, description="Additional scoring parameters"
    )


class ScoreBreakdown(BaseModel):
    category: str
    score: float = Field(..., ge=0, le=100)
    weight: float = Field(..., ge=0, le=1)


class ScoringResponse(BaseModel):
    entity_id: str
    entity_name: str
    provider: str
    overall_score: float = Field(..., ge=0, le=100)
    risk_level: str
    breakdown: list[ScoreBreakdown]
    deterministic_hash: str


class ProviderInfo(BaseModel):
    name: str
    description: str
    version: str
    deterministic: bool
