import io
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from .model import train_model_for_user, predict_for_user
from .schemas import PredictRequest, ChatRequest
from .chat import chat_reply

app = FastAPI(title="Drink Forecast Chatbot API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.post("/api/train")
async def train(file: UploadFile = File(...), user_id: str = Form("default")):
    try:
        content = await file.read()
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Không đọc được CSV: {e}")

    if df.empty:
        raise HTTPException(status_code=400, detail="File CSV rỗng.")

    metrics = train_model_for_user(user_id=user_id, df=df)
    return {"message": "Huấn luyện thành công", "metrics": metrics}

@app.post("/api/predict")
def predict(req: PredictRequest):
    try:
        yhat = predict_for_user(req.user_id, req.model_dump())
        return {"prediction": float(yhat)}
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Chưa có mô hình. Hãy huấn luyện trước (Upload CSV).")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/chat")
def chat(req: ChatRequest):
    return {"reply": chat_reply(req.message)}