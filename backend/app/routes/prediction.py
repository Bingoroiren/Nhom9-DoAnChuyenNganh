from fastapi import APIRouter, HTTPException
from pydantic import BaseModel,ConfigDict
from datetime import datetime
from services.model_trainer import ModelTrainer
from services.data_processor import DataProcessor
import pandas as pd
import os
from typing import Optional, List

router = APIRouter()

class PredictionRequest(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    model_id: str  
    date: str
    product: str
    price: float = 0
    promo: int = 0
    weather: str = "Nắng"
    holiday: int = 0

class BatchPredictionRequest(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    model_id: str
    predictions: List[dict]  # List of prediction inputs

@router.post("/predict")
async def predict_sales(request: PredictionRequest):
    
    try:
        # Kiểm tra model_id có tồn tại
        trainer = ModelTrainer(model_id=request.model_id)
        if not trainer.model_exists():
            raise HTTPException(
                status_code=404,
                detail=f"Model {request.model_id} not found. Please train first."
            )
        
        # Parse date
        date_obj = datetime.strptime(request.date, '%Y-%m-%d')
        
        # Load processor của model này
        processor = DataProcessor(model_id=request.model_id)
        processor.load_encoders()
        
        product_enc, weather_enc = processor.encode_input(
            request.product,
            request.weather
        )
        
        # Create features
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
        
        # Predict với model của model_id này
        prediction = trainer.predict(features)[0]
        prediction = max(0, prediction)
        
        return {
            "status": "success",
            "model_id": request.model_id,
            "prediction": float(prediction),
            "input": {
                "date": request.date,
                "product": request.product,
                "weather": request.weather,
                "price": request.price,
                "is_holiday": bool(request.holiday),
                "promotion": bool(request.promo)
            }
        }
        
    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail=f"Model {request.model_id} not found"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict/batch")
async def batch_predict(request: BatchPredictionRequest):
    
    try:
        trainer = ModelTrainer(model_id=request.model_id)
        if not trainer.model_exists():
            raise HTTPException(
                status_code=404,
                detail=f"Model {request.model_id} not found"
            )
        
        processor = DataProcessor(model_id=request.model_id)
        processor.load_encoders()
        
        results = []
        
        for item in request.predictions:
            date_obj = datetime.strptime(item['date'], '%Y-%m-%d')
            product_enc, weather_enc = processor.encode_input(
                item['product'],
                item.get('weather', 'Nắng')
            )
            
            features = pd.DataFrame([{
                'product_encoded': product_enc,
                'weather_encoded': weather_enc,
                'price': item.get('price', 0),
                'day_of_week': date_obj.weekday(),
                'month': date_obj.month,
                'year': date_obj.year,
                'day': date_obj.day,
                'is_holiday': item.get('holiday', 0),
                'promotion': item.get('promo', 0)
            }])
            
            prediction = trainer.predict(features)[0]
            prediction = max(0, prediction)
            
            results.append({
                "input": item,
                "prediction": float(prediction)
            })
        
        return {
            "status": "success",
            "model_id": request.model_id,
            "total_predictions": len(results),
            "results": results
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/model-info/{model_id}")
async def get_model_info(model_id: str):
    
    trainer = ModelTrainer(model_id=model_id)
    
    if not trainer.model_exists():
        raise HTTPException(
            status_code=404,
            detail=f"Model {model_id} not found"
        )
    
    metadata = trainer.load_metadata()
    
    if metadata is None:
        raise HTTPException(
            status_code=404,
            detail="Model metadata not found"
        )
    
    # Tính model file size
    model_size_mb = os.path.getsize(trainer.model_path) / (1024 * 1024)
    
    return {
        "status": "ready",
        "model_id": model_id,
        "model_size_mb": round(model_size_mb, 2),
        "performance": {
            "MAE": metadata.get("MAE"),
            "RMSE": metadata.get("RMSE"),
            "R2": metadata.get("R2"),
            "MAPE": metadata.get("MAPE"),
            "accuracy_percentage": round((1 - metadata.get("MAPE", 0) / 100) * 100, 2)
        },
        "training_info": {
            "samples_trained": metadata.get("samples_trained"),
            "samples_tested": metadata.get("samples_tested"),
            "train_R2": metadata.get("train_R2"),
            "overfit_diff": metadata.get("overfit_diff"),
            "overfit_status": metadata.get("overfit_check")
        },
        "features": {
            "total_features": metadata.get("n_features"),
            "feature_names": metadata.get("feature_names", [])
        },
        "prediction_range": metadata.get("prediction_stats", {}),
        "actual_range": metadata.get("actual_stats", {})
    }

@router.get("/model-status/{model_id}")
async def model_status(model_id: str):
    
    trainer = ModelTrainer(model_id=model_id)
    exists = trainer.model_exists()
    
    metadata = None
    if exists:
        metadata = trainer.load_metadata()
    
    return {
        "model_id": model_id,
        "status": "ready" if exists else "not_trained",
        "model_exists": exists,
        "has_metadata": metadata is not None,
        "quick_metrics": {
            "R2": metadata.get("R2") if metadata else None,
            "MAPE": metadata.get("MAPE") if metadata else None
        } if metadata else None
    }

@router.get("/models/list")
async def list_all_models():
    
    # Use relative path
    models_dir = "models"
    
    if not os.path.exists(models_dir):
        return {
            "status": "success",
            "total_models": 0,
            "models": []
        }
    
    models = []
    
    for model_id in os.listdir(models_dir):
        model_path = os.path.join(models_dir, model_id)
        
        if os.path.isdir(model_path):
            trainer = ModelTrainer(model_id=model_id)
            
            if trainer.model_exists():
                metadata = trainer.load_metadata()
                model_size = os.path.getsize(trainer.model_path) / (1024 * 1024)
                
                models.append({
                    "model_id": model_id,
                    "size_mb": round(model_size, 2),
                    "R2": metadata.get("R2") if metadata else None,
                    "MAPE": metadata.get("MAPE") if metadata else None,
                    "samples_trained": metadata.get("samples_trained") if metadata else None,
                    "features": metadata.get("n_features") if metadata else None
                })
    
    # Sort by R2 score (best first)
    models.sort(key=lambda x: x.get("R2", 0), reverse=True)
    
    return {
        "status": "success",
        "total_models": len(models),
        "models": models
    }

@router.delete("/models/{model_id}")
async def delete_model(model_id: str):
    
    trainer = ModelTrainer(model_id=model_id)
    
    if not trainer.model_exists():
        raise HTTPException(
            status_code=404,
            detail=f"Model {model_id} not found"
        )
    
    try:
        import shutil
        shutil.rmtree(trainer.base_path)
        
        return {
            "status": "success",
            "message": f"Model {model_id} deleted successfully",
            "model_id": model_id
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete model: {str(e)}"
        )

@router.get("/models/compare")
async def compare_models(model_ids: str):
    
    model_list = [m.strip() for m in model_ids.split(",")]
    
    comparisons = []
    
    for model_id in model_list:
        trainer = ModelTrainer(model_id=model_id)
        
        if trainer.model_exists():
            metadata = trainer.load_metadata()
            
            comparisons.append({
                "model_id": model_id,
                "metrics": {
                    "MAE": metadata.get("MAE"),
                    "RMSE": metadata.get("RMSE"),
                    "R2": metadata.get("R2"),
                    "MAPE": metadata.get("MAPE")
                },
                "data_size": metadata.get("samples_trained"),
                "overfit_status": metadata.get("overfit_check")
            })
    
    if not comparisons:
        raise HTTPException(
            status_code=404,
            detail="No valid models found to compare"
        )
    
    # Find best model by R2
    best_model = max(comparisons, key=lambda x: x["metrics"]["R2"] or 0)
    
    return {
        "status": "success",
        "total_compared": len(comparisons),
        "best_model": best_model["model_id"],
        "best_R2": best_model["metrics"]["R2"],
        "comparisons": comparisons
    }

@router.get("/models/{model_id}/summary")
async def model_summary(model_id: str):
    
    trainer = ModelTrainer(model_id=model_id)
    
    if not trainer.model_exists():
        raise HTTPException(
            status_code=404,
            detail=f"Model {model_id} not found"
        )
    
    metadata = trainer.load_metadata()
    
    if not metadata:
        raise HTTPException(
            status_code=404,
            detail="Model metadata not found"
        )
    
    # Đánh giá quality
    r2 = metadata.get("R2", 0)
    mape = metadata.get("MAPE", 100)
    
    if r2 >= 0.9:
        quality = "Excellent"
    elif r2 >= 0.8:
        quality = "Good"
    elif r2 >= 0.7:
        quality = "Fair"
    else:
        quality = "Poor"
    
    # Recommendations
    recommendations = []
    
    if metadata.get("overfit_check") == "WARNING":
        recommendations.append("⚠️ Model might be overfitting. Consider more data or regularization.")
    
    if mape > 20:
        recommendations.append("⚠️ High prediction error. Consider feature engineering.")
    
    if metadata.get("samples_trained", 0) < 100:
        recommendations.append("⚠️ Small training dataset. More data recommended.")
    
    if not recommendations:
        recommendations.append("✅ Model is performing well and ready for production.")
    
    return {
        "model_id": model_id,
        "quality_rating": quality,
        "summary": {
            "accuracy": f"{round((1 - mape/100) * 100, 1)}%",
            "typical_error": f"±{round(metadata.get('MAE', 0), 1)} units",
            "variance_explained": f"{round(r2 * 100, 1)}%",
            "training_samples": metadata.get("samples_trained"),
            "overfitting": metadata.get("overfit_check")
        },
        "prediction_capability": {
            "expected_range": f"{round(metadata.get('prediction_stats', {}).get('min', 0), 1)} - {round(metadata.get('prediction_stats', {}).get('max', 0), 1)}",
            "average_prediction": round(metadata.get('prediction_stats', {}).get('mean', 0), 1)
        },
        "recommendations": recommendations
    }