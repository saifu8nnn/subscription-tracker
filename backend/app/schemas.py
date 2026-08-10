from datetime import date
from enum import Enum
from decimal import Decimal
from pydantic import BaseModel, condecimal, constr


class BillingCycle(str, Enum):
    monthly = "monthly"
    yearly = "yearly"


class SubscriptionBase(BaseModel):
    service_name: constr(min_length=1)
    currency: constr(min_length=1)
    cost: condecimal(gt=0, max_digits=10, decimal_places=2)
    billing_cycle: BillingCycle
    next_renewal_date: date


class SubscriptionCreate(SubscriptionBase):
    pass


class SubscriptionUpdateStatus(BaseModel):
    is_active: bool


class SubscriptionResponse(SubscriptionBase):
    id: int
    is_active: bool
    created_at: date
    updated_at: date

    class Config:
        orm_mode = True
