from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.data_processor import DataProcessor
from app.services.model_trainer import ModelTrainer
import os
import shutil

router = APIRouter()

@router.post("/train")
async def train_model(file: UploadFile = File(...)):
    
    # Validate file type
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed")
    
    # Save uploaded file temporarily
    temp_file = f"/tmp/{file.filename}"
    
    try:
        with open(temp_file, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Process data
        processor = DataProcessor()
        df = processor.process_csv(temp_file)
        
        if len(df) < 10:
            raise HTTPException(
                status_code=400,
                detail="Not enough data. Need at least 10 rows."
            )
        
        # Prepare features
        X, y = processor.prepare_features(df)
        
        # Train model
        trainer = ModelTrainer()
        metrics = trainer.train(X, y)
        
        return {
            "status": "success",
            "message": "Model trained successfully",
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
        raise HTTPException(status_code=500, detail=str(e))
    
    finally:
        # Clean up temporary file
        if os.path.exists(temp_file):
            os.remove(temp_file)