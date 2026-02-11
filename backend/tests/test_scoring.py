def test_score_returns_valid_response(client):
    payload = {"entity_id": "ENT-001", "entity_name": "Acme Corporation"}
    response = client.post("/api/v1/scoring/score", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["entity_id"] == "ENT-001"
    assert data["entity_name"] == "Acme Corporation"
    assert data["provider"] == "mock"
    assert 0 <= data["overall_score"] <= 100
    assert data["risk_level"] in ("low", "medium", "high", "critical")
    assert len(data["breakdown"]) == 5
    assert len(data["deterministic_hash"]) == 16


def test_score_is_deterministic(client):
    payload = {"entity_id": "ENT-042", "entity_name": "Determinism Corp"}
    r1 = client.post("/api/v1/scoring/score", json=payload)
    r2 = client.post("/api/v1/scoring/score", json=payload)
    assert r1.json() == r2.json()


def test_different_entities_get_different_scores(client):
    r1 = client.post(
        "/api/v1/scoring/score",
        json={"entity_id": "A", "entity_name": "Alpha"},
    )
    r2 = client.post(
        "/api/v1/scoring/score",
        json={"entity_id": "B", "entity_name": "Beta"},
    )
    assert r1.json()["overall_score"] != r2.json()["overall_score"]


def test_list_providers(client):
    response = client.get("/api/v1/scoring/providers")
    assert response.status_code == 200
    providers = response.json()
    assert len(providers) >= 1
    mock = providers[0]
    assert mock["name"] == "mock"
    assert mock["deterministic"] is True


def test_unknown_provider_returns_400(client):
    payload = {
        "entity_id": "ENT-001",
        "entity_name": "Test",
        "provider": "nonexistent",
    }
    response = client.post("/api/v1/scoring/score", json=payload)
    assert response.status_code == 400
