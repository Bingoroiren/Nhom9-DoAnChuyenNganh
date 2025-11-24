import pickle
import os
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error
import numpy as np

class ModelTrainer:
    def __init__(self):
        self.model = None
        self.model_path = "/app/models/trained_model.pkl"
        self.ensure_model_dir()
    
    def ensure_model_dir(self):
        """Ensure model directory exists"""
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
    
    def train(self, X, y):
        """Train Random Forest model"""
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
            
            # Evaluate
            y_pred = self.model.predict(X_test)
            
            mae = mean_absolute_error(y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            r2 = self.model.score(X_test, y_test)
            
            # Save model
            self.save_model()
            
            return {
                "MAE": float(mae),
                "RMSE": float(rmse),
                "R2": float(r2),
                "samples_trained": len(X_train),
                "samples_tested": len(X_test)
            }
            
        except Exception as e:
            raise Exception(f"Training failed: {str(e)}")
    
    def save_model(self):
        """Save trained model to disk"""
        try:
            with open(self.model_path, 'wb') as f:
                pickle.dump(self.model, f)
        except Exception as e:
            raise Exception(f"Failed to save model: {str(e)}")
    
    def load_model(self):
        """Load trained model from disk"""
        try:
            if os.path.exists(self.model_path):
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                return True
            return False
        except Exception as e:
            raise Exception(f"Failed to load model: {str(e)}")
    
    def predict(self, X):
        """Make prediction"""
        if self.model is None:
            if not self.load_model():
                raise Exception("No trained model found. Please train first.")
        
        try:
            prediction = self.model.predict(X)
            return prediction
        except Exception as e:
            raise Exception(f"Prediction failed: {str(e)}")