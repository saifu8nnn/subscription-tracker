from sqlalchemy.orm import Session
from . import models, schemas


def init_db(db: Session):
    models.Base.metadata.create_all(bind=db.bind)
