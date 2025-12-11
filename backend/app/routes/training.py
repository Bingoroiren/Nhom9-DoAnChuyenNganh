from fastapi import APIRouter, UploadFile, File, HTTPException
from services.data_processor import DataProcessor
from services.model_trainer import ModelTrainer
import os
import shutil
import hashlib
from datetime import datetime

router = APIRouter()


def generate_model_id(filename):
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_hash = hashlib.md5(filename.encode()).hexdigest()[:8]
    return f"model_{timestamp}_{file_hash}"

@router.post("/train")
async def train_model(file: UploadFile = File(...)):
    
    # Validate file type
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed")
    
    # Generate unique model_id
    model_id = generate_model_id(file.filename)
    
    # Create temp directory if not exists
    temp_dir = "temp_uploads"
    os.makedirs(temp_dir, exist_ok=True)
    
    # Save uploaded file temporarily with proper path
    temp_file = os.path.join(temp_dir, file.filename)
    
    try:
        # Save file
        with open(temp_file, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Process data with model_id
        processor = DataProcessor(model_id=model_id)
        df = processor.process_csv(temp_file)
        
        if len(df) < 10:
            raise HTTPException(
                status_code=400,
                detail="Not enough data. Need at least 10 rows."
            )
        
        # Prepare features
        X, y = processor.prepare_features(df)
        
        # Train model with same model_id
        trainer = ModelTrainer(model_id=model_id)
        metrics = trainer.train(X, y)
        
        return {
            "status": "success",
            "message": "Model trained successfully",
            "model_id": model_id,
            "metrics": metrics,
            "data_info": {
                "total_rows": len(df),
                "products": df['product_name'].nunique() if 'product_name' in df.columns else 0,
                "date_range": {
                    "start": str(df['date'].min()),
                    "end": str(df['date'].max())
                }
            }
        }
        
    except Exception as e:
        # Clean up model files if training failed
        model_path = os.path.join("models", model_id)
        if os.path.exists(model_path):
            shutil.rmtree(model_path)
        raise HTTPException(status_code=500, detail=str(e))
    
    finally:
        # Clean up temporary file
        if os.path.exists(temp_file):
            os.remove(temp_file)