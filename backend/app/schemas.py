from pydantic import BaseModel, Field

class PredictRequest(BaseModel):
    user_id: str = "default"
    date: str = Field(..., description="YYYY-MM-DD")
    product: str
    price: float = 0.0
    promo: int = 0
    weather: str = ""
    holiday: int = 0

class ChatRequest(BaseModel):
    message: str