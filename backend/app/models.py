from sqlalchemy import Column, Integer, String, Numeric, Boolean, Date, DateTime, func
from .database import Base


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    service_name = Column(String, nullable=False)
    currency = Column(String, nullable=False)
    cost = Column(Numeric(10, 2), nullable=False)
    billing_cycle = Column(String, nullable=False)
    next_renewal_date = Column(Date, nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
