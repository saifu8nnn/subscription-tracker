from datetime import date
from decimal import Decimal
from typing import List

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import models, schemas


def calculate_monthly_cost(cost: Decimal, billing_cycle: str) -> Decimal:
    if billing_cycle == "monthly":
        return cost.quantize(Decimal("0.01"))
    if billing_cycle == "yearly":
        return (cost / Decimal(12)).quantize(Decimal("0.01"))
    raise ValueError("Invalid billing cycle")


def calculate_days_until_renewal(next_renewal_date: date, current_date: date) -> int:
    return (next_renewal_date - current_date).days


def is_renewing_soon(days_until_renewal: int) -> bool:
    return 0 <= days_until_renewal <= 7


def build_subscription_response(subscription: models.Subscription, current_date: date) -> schemas.SubscriptionResponse:
    monthly_cost = calculate_monthly_cost(subscription.cost, subscription.billing_cycle)
    days_until_renewal = calculate_days_until_renewal(subscription.next_renewal_date, current_date)
    renewing_soon = is_renewing_soon(days_until_renewal)
    return schemas.SubscriptionResponse(
        id=subscription.id,
        service_name=subscription.service_name,
        currency=subscription.currency,
        cost=subscription.cost,
        billing_cycle=subscription.billing_cycle,
        next_renewal_date=subscription.next_renewal_date,
        is_active=subscription.is_active,
        created_at=subscription.created_at,
        updated_at=subscription.updated_at,
        monthly_cost=monthly_cost,
        days_until_renewal=days_until_renewal,
        renewing_soon=renewing_soon,
    )


def create_subscription(db: Session, payload: schemas.SubscriptionCreate) -> models.Subscription:
    subscription = models.Subscription(**payload.model_dump())
    db.add(subscription)
    db.commit()
    db.refresh(subscription)
    return subscription


def list_subscriptions(db: Session, current_date: date) -> List[schemas.SubscriptionResponse]:
    subscriptions = db.execute(select(models.Subscription)).scalars().all()
    return [build_subscription_response(subscription, current_date) for subscription in subscriptions]


def update_subscription_status(db: Session, subscription_id: int, is_active: bool) -> models.Subscription | None:
    subscription = db.get(models.Subscription, subscription_id)
    if subscription is None:
        return None
    subscription.is_active = is_active
    db.commit()
    db.refresh(subscription)
    return subscription


def get_dashboard(db: Session, current_date: date) -> schemas.DashboardResponse:
    subscriptions = db.execute(select(models.Subscription)).scalars().all()
    total_burn = Decimal("0.00")
    upcoming_count = 0
    for subscription in subscriptions:
        monthly_cost = calculate_monthly_cost(subscription.cost, subscription.billing_cycle)
        if subscription.is_active:
            total_burn += monthly_cost
        days_until_renewal = calculate_days_until_renewal(subscription.next_renewal_date, current_date)
        if is_renewing_soon(days_until_renewal):
            upcoming_count += 1
    return schemas.DashboardResponse(
        total_monthly_burn_rate=total_burn.quantize(Decimal("0.01")),
        upcoming_renewals_alert_count=upcoming_count,
    )
