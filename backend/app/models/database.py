import os

from sqlalchemy import create_engine, Column, Integer, String, Float, Date
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "mysql+pymysql://root:root@localhost:3306/sales_db"
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class SalesData(Base):
    __tablename__ = "sales_data"
    
    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False)
    product_name = Column(String(255), nullable=False)
    quantity_sold = Column(Integer, default=0)
    revenue = Column(Float, default=0.0)
    weather = Column(String(50))
    price = Column(Float)
    
    day_of_week = Column(Integer)
    month = Column(Integer)
    year = Column(Integer)
    is_holiday = Column(Integer, default=0)
    promotion = Column(Integer, default=0)

def init_db():
    try:
        Base.metadata.create_all(bind=engine)
        print("Database initialized successfully")
    except Exception as e:
        print(f"Error initializing database: {e}")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()