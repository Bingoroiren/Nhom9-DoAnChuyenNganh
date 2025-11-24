from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import upload, training, prediction, chat
from app.models.database import init_db
import uvicorn

app = FastAPI(
    title="Drink Forecast API",
    description="API for beverage sales prediction using ML",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database
@app.on_event("startup")
async def startup_event():
    init_db()

# Include routers
app.include_router(upload.router, prefix="/api", tags=["Upload"])
app.include_router(training.router, prefix="/api", tags=["Training"])
app.include_router(prediction.router, prefix="/api", tags=["Prediction"])
app.include_router(chat.router, prefix="/api", tags=["Chat"])

@app.get("/")
async def root():
    return {
        "message": "Drink Forecast API",
        "status": "running",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)