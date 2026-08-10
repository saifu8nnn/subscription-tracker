from fastapi import FastAPI
from .database import engine
from . import models
from .routes import router

app = FastAPI(title="Subscription Tracker")
app.include_router(router)


@app.on_event("startup")
def on_startup():
    models.Base.metadata.create_all(bind=engine)
