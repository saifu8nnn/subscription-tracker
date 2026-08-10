from datetime import date, datetime
from decimal import Decimal
from enum import Enum
from pydantic import BaseModel, condecimal, constr


class BillingCycle(str, Enum):
    monthly = "monthly"
    yearly = "yearly"


class SubscriptionBase(BaseModel):
    service_name: constr(min_length=1)
    currency: constr(min_length=1)
    cost: condecimal(ge=0, max_digits=10, decimal_places=2)
    billing_cycle: BillingCycle
    next_renewal_date: date
    is_active: bool = True


class SubscriptionCreate(SubscriptionBase):
    pass


class SubscriptionUpdateStatus(BaseModel):
    is_active: bool


class SubscriptionComputed(BaseModel):
    monthly_cost: Decimal
    days_until_renewal: int
    renewing_soon: bool


class SubscriptionResponse(SubscriptionBase, SubscriptionComputed):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True


class DashboardResponse(BaseModel):
    total_monthly_burn_rate: Decimal
    upcoming_renewals_alert_count: int
