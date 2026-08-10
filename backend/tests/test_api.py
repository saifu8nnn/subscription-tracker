from datetime import date
from decimal import Decimal

from fastapi.testclient import TestClient

from backend.app import models
from backend.app.main import app
from backend.app.database import Base, get_db
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
models.Base.metadata.create_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_create_subscription():
    response = client.post(
        "/api/subscriptions",
        json={
            "service_name": "Test Service",
            "currency": "USD",
            "cost": "12.00",
            "billing_cycle": "monthly",
            "next_renewal_date": "2026-08-17",
            "is_active": True,
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["service_name"] == "Test Service"
    assert data["monthly_cost"] == "12.00"


def test_pause_subscription():
    create_resp = client.post(
        "/api/subscriptions",
        json={
            "service_name": "Pause Service",
            "currency": "USD",
            "cost": "20.00",
            "billing_cycle": "monthly",
            "next_renewal_date": "2026-08-17",
            "is_active": True,
        },
    )
    sub_id = create_resp.json()["id"]

    pause_resp = client.patch(f"/api/subscriptions/{sub_id}/status", json={"is_active": False})
    assert pause_resp.status_code == 200
    assert pause_resp.json()["is_active"] is False
