import hashlib
import struct


class MockProvider:
    """Deterministic scoring provider.

    Uses SHA-256 hashing of input fields to produce stable, reproducible scores.
    The same input will always yield the same output regardless of when or where
    it is called.
    """

    NAME = "mock"
    VERSION = "1.0.0"
    DESCRIPTION = "Deterministic mock scoring provider for development and testing"

    CATEGORIES = [
        ("financial_stability", 0.30),
        ("credit_history", 0.25),
        ("market_risk", 0.20),
        ("operational_risk", 0.15),
        ("compliance", 0.10),
    ]

    @staticmethod
    def _hash_to_seed(entity_id: str, entity_name: str, category: str) -> int:
        raw = f"{entity_id}:{entity_name}:{category}".encode("utf-8")
        digest = hashlib.sha256(raw).digest()
        return struct.unpack(">I", digest[:4])[0]

    @staticmethod
    def _seed_to_score(seed: int) -> float:
        return round((seed % 10001) / 100, 2)

    @classmethod
    def compute_hash(cls, entity_id: str, entity_name: str) -> str:
        raw = f"{entity_id}:{entity_name}".encode("utf-8")
        return hashlib.sha256(raw).hexdigest()[:16]

    @classmethod
    def score(
        cls, entity_id: str, entity_name: str, parameters: dict | None = None
    ) -> dict:
        breakdown = []
        weighted_total = 0.0

        for category, weight in cls.CATEGORIES:
            seed = cls._hash_to_seed(entity_id, entity_name, category)
            cat_score = cls._seed_to_score(seed)
            breakdown.append(
                {"category": category, "score": cat_score, "weight": weight}
            )
            weighted_total += cat_score * weight

        overall = round(weighted_total, 2)

        if overall >= 75:
            risk_level = "low"
        elif overall >= 50:
            risk_level = "medium"
        elif overall >= 25:
            risk_level = "high"
        else:
            risk_level = "critical"

        return {
            "entity_id": entity_id,
            "entity_name": entity_name,
            "provider": cls.NAME,
            "overall_score": overall,
            "risk_level": risk_level,
            "breakdown": breakdown,
            "deterministic_hash": cls.compute_hash(entity_id, entity_name),
        }
