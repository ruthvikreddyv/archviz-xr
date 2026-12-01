from fastapi import FastAPI
from backend.server import app as backend

app = FastAPI()
app.mount("/api", backend)
