# backend/app/__init__.py
"""
Drink Forecast Backend Application
"""
__version__ = "1.0.0"

# backend/app/models/__init__.py
from .database import Base, SalesData, get_db, init_db

__all__ = ['Base', 'SalesData', 'get_db', 'init_db']

# backend/app/routes/__init__.py
"""
API Routes
"""

# backend/app/services/__init__.py
from .data_processor import DataProcessor
from .model_trainer import ModelTrainer
from .openai_service import OpenAIService

__all__ = ['DataProcessor', 'ModelTrainer', 'OpenAIService']

# backend/app/utils/__init__.py
"""
Utility functions
"""