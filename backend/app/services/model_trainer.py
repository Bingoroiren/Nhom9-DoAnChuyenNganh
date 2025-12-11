import pickle
import os
import json
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, mean_absolute_percentage_error
import numpy as np

class ModelTrainer:
    def __init__(self, model_id=None):
        self.model_id = model_id or "default"
        self.model = None
        
        # Use relative path instead of /app/models/
        self.base_path = os.path.join("models", self.model_id)
        self.model_path = os.path.join(self.base_path, "model.pkl")
        self.metadata_path = os.path.join(self.base_path, "metadata.json")
        self.ensure_model_dir()
    
    def model_exists(self):
        return os.path.exists(self.model_path)

    def ensure_model_dir(self):
        os.makedirs(self.base_path, exist_ok=True)
    
    def train(self, X, y):
        try:
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Initialize and train model
            self.model = RandomForestRegressor(
                n_estimators=100,
                max_depth=10,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42,
                n_jobs=-1
            )
            
            self.model.fit(X_train, y_train)
            
            # Predictions
            y_pred_train = self.model.predict(X_train)
            y_pred_test = self.model.predict(X_test)
            
            # Calculate metrics
            mae = mean_absolute_error(y_test, y_pred_test)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred_test))
            r2_test = self.model.score(X_test, y_test)
            r2_train = self.model.score(X_train, y_train)
            
            # MAPE (Mean Absolute Percentage Error)
            # Tránh chia cho 0 bằng cách thêm epsilon nhỏ
            mape = mean_absolute_percentage_error(
                y_test.replace(0, 0.001), 
                y_pred_test
            ) * 100
            
            # Overfit check
            overfit_diff = r2_train - r2_test
            overfit_status = "OK" if overfit_diff < 0.1 else "WARNING"
            
            # Save model
            self.save_model()
            
            # Prepare metadata
            metadata = {
                # Test metrics
                "MAE": float(mae),
                "RMSE": float(rmse),
                "R2": float(r2_test),
                "MAPE": float(mape),
                
                # Training metrics
                "train_R2": float(r2_train),
                "overfit_diff": float(overfit_diff),
                "overfit_check": overfit_status,
                
                # Data info
                "samples_trained": len(X_train),
                "samples_tested": len(X_test),
                "feature_names": list(X.columns),
                "n_features": len(X.columns),
                
                # Prediction stats
                "prediction_stats": {
                    "min": float(y_pred_test.min()),
                    "max": float(y_pred_test.max()),
                    "mean": float(y_pred_test.mean()),
                    "median": float(np.median(y_pred_test))
                },
                
                # Actual stats
                "actual_stats": {
                    "min": float(y_test.min()),
                    "max": float(y_test.max()),
                    "mean": float(y_test.mean()),
                    "median": float(y_test.median())
                }
            }
            
            # Save metadata
            self.save_metadata(metadata)
            
            return metadata
            
        except Exception as e:
            raise Exception(f"Training failed: {str(e)}")
    
    def save_model(self):
        try:
            with open(self.model_path, 'wb') as f:
                pickle.dump(self.model, f)
        except Exception as e:
            raise Exception(f"Failed to save model: {str(e)}")
    
    def save_metadata(self, metadata):
        try:
            with open(self.metadata_path, 'w', encoding='utf-8') as f:
                json.dump(metadata, f, indent=2, ensure_ascii=False)
        except Exception as e:
            raise Exception(f"Failed to save metadata: {str(e)}")
    
    def load_metadata(self):
        try:
            if os.path.exists(self.metadata_path):
                with open(self.metadata_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            return None
        except Exception as e:
            raise Exception(f"Failed to load metadata: {str(e)}")
    
    def load_model(self):
        try:
            if os.path.exists(self.model_path):
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                return True
            return False
        except Exception as e:
            raise Exception(f"Failed to load model: {str(e)}")
    
    def predict(self, X):
        if self.model is None:
            if not self.load_model():
                raise Exception("No trained model found. Please train first.")
        
        try:
            prediction = self.model.predict(X)
            return prediction
        except Exception as e:
            raise Exception(f"Prediction failed: {str(e)}")