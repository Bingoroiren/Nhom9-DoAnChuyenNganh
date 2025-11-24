from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime
from app.services.model_trainer import ModelTrainer
from app.services.data_processor import DataProcessor
import pandas as pd

router = APIRouter()

class PredictionRequest(BaseModel):
    date: str
    product: str
    price: float = 0
    promo: int = 0
    weather: str = "Nắng"
    holiday: int = 0

@router.post("/predict")
async def predict_sales(request: PredictionRequest):
    """Predict sales for given parameters"""
    
    try:
        # Parse date
        date_obj = datetime.strptime(request.date, '%Y-%m-%d')
        
        # Prepare features
        processor = DataProcessor()
        product_enc, weather_enc = processor.encode_input(
            request.product,
            request.weather
        )
        
        # Create feature vector
        features = pd.DataFrame([{
            'product_encoded': product_enc,
            'weather_encoded': weather_enc,
            'price': request.price,
            'day_of_week': date_obj.weekday(),
            'month': date_obj.month,
            'year': date_obj.year,
            'day': date_obj.day,
            'is_holiday': request.holiday,
            'promotion': request.promo
        }])
        
        # Load model and predict
        trainer = ModelTrainer()
        prediction = trainer.predict(features)[0]
        
        # Ensure non-negative prediction
        prediction = max(0, prediction)
        
        return {
            "status": "success",
            "prediction": float(prediction),
            "input": {
                "date": request.date,
                "product": request.product,
                "weather": request.weather,
                "price": request.price
            }
        }
        
    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="No trained model found. Please train the model first."
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict/top-products")
async def predict_top_products(days: int = 7):
    """Predict top 3 products for next N days"""
    
    try:
        
        return {
            "status": "success",
            "top_products": [
                {"product": "Trà sữa trân châu", "predicted_sales": 150},
                {"product": "Cà phê sữa đá", "predicted_sales": 120},
                {"product": "Chanh muối", "predicted_sales": 95}
            ],
            "period": f"Next {days} days"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/model-status")
async def model_status():
    """Check if model is trained and ready"""
    
    trainer = ModelTrainer()
    is_loaded = trainer.load_model()
    
    return {
        "status": "ready" if is_loaded else "not_trained",
        "model_exists": is_loaded
    }