# Project Engineering Rules

## General
- Keep the implementation simple and proportional to the assessment.
- Do not over-engineer.
- Use type hints.
- Keep functions small and focused.
- Do not introduce unnecessary dependencies.

## Backend
- Use FastAPI for REST APIs.
- Use Pydantic for request validation.
- Use SQLAlchemy for database access.
- Keep route handlers thin.
- Put business logic in the service layer.
- All business logic, calculations and validation must happen on the backend.

## Subscription Rules
- Monthly subscriptions use their monthly cost.
- Yearly subscriptions are normalized to monthly cost by dividing annual cost by 12.
- Paused subscriptions remain stored.
- Paused subscriptions must not contribute to Monthly Burn Rate.
- Renewal calculations must be performed on the backend.
- A subscription is considered "Renewing Soon" when its renewal is within 7 days.

## API
- Use appropriate HTTP methods and status codes.
- Validate all incoming data.
- Return clear error responses.
- Do not expose internal exceptions.

## Testing
- Every important feature must have tests.
- Test success cases.
- Test validation failures.
- Test edge cases.
- Run tests after implementation.
- Never weaken tests just to make them pass.

## Security
- Never hardcode secrets.
- Never commit .env files.
- Validate external input.

## Code Quality
- Avoid unnecessary abstractions.
- Avoid duplicate code.
- Prefer readable code over clever code.
- Before finishing, run tests and review changed files.