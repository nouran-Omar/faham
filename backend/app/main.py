from contextlib import asynccontextmanager
from fastapi import FastAPI
from .db import Base, engine
from . import models  # Register database models.
from .routers.study import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    yield


app = FastAPI(title="Fahem Study API", version="1.0.0", lifespan=lifespan)
app.include_router(router)
