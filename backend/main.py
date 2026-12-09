from fastapi import FastAPI

import models
from database import Base, engine
from auth import router as auth_router

app = FastAPI(
    title="SENTINEL AI API",
    description="AI-Powered Security Testing and Vulnerability Assessment Platform",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)
app.include_router(auth_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to SENTINEL AI Backend",
        "status": "online"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "SENTINEL AI"
    }
