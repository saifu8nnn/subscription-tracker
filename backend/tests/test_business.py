from datetime import date
from decimal import Decimal

from backend.app import services


def test_monthly_cost_unchanged():
    assert services.calculate_monthly_cost(Decimal("10.00"), "monthly") == Decimal("10.00")


def test_yearly_cost_divided_by_12():
    assert services.calculate_monthly_cost(Decimal("120.00"), "yearly") == Decimal("10.00")


def test_renewal_exactly_7_days():
    current = date(2026, 8, 10)
    renewal = date(2026, 8, 17)
    days = services.calculate_days_until_renewal(renewal, current)
    assert days == 7
    assert services.is_renewing_soon(days)


def test_renewal_past_returns_false():
    current = date(2026, 8, 10)
    renewal = date(2026, 8, 9)
    days = services.calculate_days_until_renewal(renewal, current)
    assert days == -1
    assert not services.is_renewing_soon(days)


def test_paused_excluded_from_burn(db_session):
    from backend.app.models import Subscription

    subscription = Subscription(
        service_name="Test",
        currency="USD",
        cost=Decimal("20.00"),
        billing_cycle="monthly",
        next_renewal_date=date(2026, 8, 15),
        is_active=False,
    )
    db_session.add(subscription)
    db_session.commit()

    dashboard = services.get_dashboard(db_session, date(2026, 8, 10))
    assert dashboard.total_monthly_burn_rate == Decimal("0.00")
