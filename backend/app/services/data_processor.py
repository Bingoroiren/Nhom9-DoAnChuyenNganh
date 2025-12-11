import os
import pickle
import pandas as pd
import numpy as np
from datetime import datetime
from sklearn.preprocessing import LabelEncoder

class DataProcessor:
    def __init__(self, model_id=None):
        self.model_id = model_id or "default"
        
        # Use relative path instead of /app/models/
        self.base_path = os.path.join("models", self.model_id)
        self.encoder_path = os.path.join(self.base_path, "encoders.pkl")
        self.product_encoder = LabelEncoder()
        self.weather_encoder = LabelEncoder()
        self.weather_map = {'Nắng': 0, 'Mưa': 1, 'Âm u': 2}
        
    def save_encoders(self):
        os.makedirs(self.base_path, exist_ok=True)
        with open(self.encoder_path, 'wb') as f:
            pickle.dump({
                'product_encoder': self.product_encoder,
                'weather_encoder': self.weather_encoder,
                'weather_map': self.weather_map
            }, f)  
    def load_encoders(self):
        if os.path.exists(self.encoder_path):
            with open(self.encoder_path, 'rb') as f:
                data = pickle.load(f)
                self.product_encoder = data['product_encoder']
                self.weather_encoder = data['weather_encoder']
                self.weather_map = data['weather_map']
            return True
        return False
    def process_csv(self, file_path):
        try:
            # Read CSV with semicolon separator
            df = pd.read_csv(file_path, sep=';', encoding='utf-8')
            
            # Convert date string to datetime
            df['date'] = pd.to_datetime(df['date'], format='%d/%m/%Y', errors='coerce')
            
            # Extract date features
            df['day_of_week'] = df['date'].dt.dayofweek
            df['month'] = df['date'].dt.month
            df['year'] = df['date'].dt.year
            df['day'] = df['date'].dt.day
            
            # Handle missing values
            df['quantity_sold'] = df['quantity_sold'].fillna(0).astype(int)
            df['revenue'] = df['revenue'].fillna(0).astype(float)
            df['price'] = df['price'].fillna(df['price'].median())
            
            # Map weather
            df['weather'] = df['weather'].fillna('Nắng')
            df['weather_encoded'] = df['weather'].map(self.weather_map).fillna(0).astype(int)
            
            # Encode product names
            if 'product_name' in df.columns:
                df['product_encoded'] = self.product_encoder.fit_transform(df['product_name'])
            
            # Add optional fields if not present
            if 'is_holiday' not in df.columns:
                df['is_holiday'] = 0
            if 'promotion' not in df.columns:
                df['promotion'] = 0
            if 'product_name' in df.columns:
                df['product_encoded'] = self.product_encoder.fit_transform(df['product_name'])
            self.save_encoders()
                        
            return df
            
        except Exception as e:
            raise Exception(f"Error processing CSV: {str(e)}")
    
    def prepare_features(self, df):
        feature_cols = [
            'product_encoded', 'weather_encoded', 'price',
            'day_of_week', 'month', 'year', 'day',
            'is_holiday', 'promotion'
        ]
        
        # Ensure all columns exist
        for col in feature_cols:
            if col not in df.columns:
                df[col] = 0
        
        X = df[feature_cols].fillna(0)
        y = df['quantity_sold']
        
        return X, y
    
    def encode_input(self, product_name, weather):
        if not hasattr(self.product_encoder, 'classes_'):
            self.load_encoders()
        try:
            product_enc = self.product_encoder.transform([product_name])[0]
        except:
            product_enc = 0
            
        weather_enc = self.weather_map.get(weather, 0)
        
        return product_enc, weather_enc