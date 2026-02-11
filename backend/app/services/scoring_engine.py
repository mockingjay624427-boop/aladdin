from app.services.mock_provider import MockProvider


class ScoringEngine:
    """Orchestrates scoring requests across providers."""

    _providers = {
        MockProvider.NAME: MockProvider,
    }

    @classmethod
    def get_providers(cls) -> list[dict]:
        return [
            {
                "name": p.NAME,
                "description": p.DESCRIPTION,
                "version": p.VERSION,
                "deterministic": True,
            }
            for p in cls._providers.values()
        ]

    @classmethod
    def score(
        cls,
        entity_id: str,
        entity_name: str,
        provider: str = "mock",
        parameters: dict | None = None,
    ) -> dict:
        provider_cls = cls._providers.get(provider)
        if provider_cls is None:
            raise ValueError(f"Unknown provider: {provider}")
        return provider_cls.score(entity_id, entity_name, parameters)
