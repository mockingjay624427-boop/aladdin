from fastapi import APIRouter, HTTPException

from app.models.scoring import (
    ProviderInfo,
    ScoringRequest,
    ScoringResponse,
)
from app.services.scoring_engine import ScoringEngine

router = APIRouter(prefix="/scoring", tags=["scoring"])


@router.post("/score", response_model=ScoringResponse)
async def compute_score(request: ScoringRequest) -> ScoringResponse:
    try:
        result = ScoringEngine.score(
            entity_id=request.entity_id,
            entity_name=request.entity_name,
            provider=request.provider,
            parameters=request.parameters,
        )
        return ScoringResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/providers", response_model=list[ProviderInfo])
async def list_providers() -> list[ProviderInfo]:
    providers = ScoringEngine.get_providers()
    return [ProviderInfo(**p) for p in providers]
