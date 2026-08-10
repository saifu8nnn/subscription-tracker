from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .database import get_db
from . import schemas, services

router = APIRouter(prefix="/api")


@router.post("/subscriptions", response_model=schemas.SubscriptionResponse, status_code=status.HTTP_201_CREATED)
def create_subscription(payload: schemas.SubscriptionCreate, db: Session = Depends(get_db)):
    subscription = services.create_subscription(db, payload)
    return services.build_subscription_response(subscription, date.today())


@router.get("/subscriptions", response_model=list[schemas.SubscriptionResponse])
def get_subscriptions(db: Session = Depends(get_db)):
    return services.list_subscriptions(db, date.today())


@router.patch("/subscriptions/{subscription_id}/status", response_model=schemas.SubscriptionResponse)
def patch_subscription_status(subscription_id: int, payload: schemas.SubscriptionUpdateStatus, db: Session = Depends(get_db)):
    subscription = services.update_subscription_status(db, subscription_id, payload.is_active)
    if subscription is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found")
    return services.build_subscription_response(subscription, date.today())


@router.get("/dashboard", response_model=schemas.DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):
    return services.get_dashboard(db, date.today())
