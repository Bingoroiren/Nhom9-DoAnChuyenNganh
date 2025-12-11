import os
import json
from groq import Groq
from services.model_trainer import ModelTrainer
from services.data_processor import DataProcessor
import pandas as pd
from datetime import datetime, timedelta

class GroqService:
    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY not found in environment")
        
        self.client = Groq(api_key=api_key)
        self.base_system_prompt = """Bạn là trợ lý AI chuyên gia về kinh doanh cửa hàng đồ uống với khả năng:
- Phân tích dữ liệu bán hàng thực tế
- Dự đoán xu hướng tiêu thụ
- Tư vấn menu và sản phẩm dựa trên data
- Gợi ý khuyến mãi và chiến lược kinh doanh thông minh
- Phân tích ảnh hưởng của thời tiết, ngày lễ đến doanh số

Hãy trả lời ngắn gọn, thân thiện, chuyên nghiệp bằng tiếng Việt và luôn dựa trên dữ liệu thực tế."""
    
    def get_ml_insights(self, model_id: str = None):
        
        insights = {
            "has_model": False,
            "model_performance": {},
            "predictions": {},
            "trends": {},
            "recommendations": []
        }
        
        try:
            # Tìm model tốt nhất nếu không chỉ định
            if not model_id:
                models_dir = "/app/models"
                if os.path.exists(models_dir):
                    model_folders = [f for f in os.listdir(models_dir) if os.path.isdir(os.path.join(models_dir, f))]
                    if model_folders:
                        # Lấy model mới nhất
                        model_id = sorted(model_folders)[-1]
            
            if not model_id:
                return insights
            
            # Load model metadata
            trainer = ModelTrainer(model_id=model_id)
            if not trainer.model_exists():
                return insights
            
            metadata = trainer.load_metadata()
            if not metadata:
                return insights
            
            insights["has_model"] = True
            insights["model_id"] = model_id
            
            # Performance metrics
            insights["model_performance"] = {
                "accuracy": round((1 - metadata.get("MAPE", 0) / 100) * 100, 1),
                "r2_score": round(metadata.get("R2", 0) * 100, 1),
                "mae": round(metadata.get("MAE", 0), 1),
                "samples": metadata.get("samples_trained", 0)
            }
            
            # Prediction stats
            pred_stats = metadata.get("prediction_stats", {})
            actual_stats = metadata.get("actual_stats", {})
            
            insights["predictions"] = {
                "avg_predicted": round(pred_stats.get("mean", 0), 1),
                "max_predicted": round(pred_stats.get("max", 0), 1),
                "min_predicted": round(pred_stats.get("min", 0), 1),
                "avg_actual": round(actual_stats.get("mean", 0), 1),
                "max_actual": round(actual_stats.get("max", 0), 1)
            }
            
            # Generate smart recommendations
            r2 = metadata.get("R2", 0)
            mape = metadata.get("MAPE", 100)
            
            if r2 >= 0.85:
                insights["recommendations"].append(
                    f"Model có độ chính xác cao ({round(r2*100, 1)}%), có thể tin tưởng sử dụng cho dự đoán."
                )
            elif r2 >= 0.7:
                insights["recommendations"].append(
                    f"Model có độ chính xác khá ({round(r2*100, 1)}%), nên kết hợp với kinh nghiệm thực tế."
                )
            else:
                insights["recommendations"].append(
                    "Model cần thêm dữ liệu để cải thiện độ chính xác."
                )
            
            # Trends based on data
            avg_sales = actual_stats.get("mean", 0)
            max_sales = actual_stats.get("max", 0)
            
            if max_sales > avg_sales * 2:
                insights["recommendations"].append(
                    f"Có những ngày bán rất cao (gấp 2 lần trung bình). Nên phân tích các yếu tố: thời tiết, khuyến mãi, ngày lễ."
                )
            
            insights["trends"] = {
                "avg_daily_sales": round(avg_sales, 1),
                "peak_sales": round(max_sales, 1),
                "peak_vs_avg_ratio": round(max_sales / avg_sales, 2) if avg_sales > 0 else 0
            }
            
            return insights
            
        except Exception as e:
            print(f"Error getting ML insights: {str(e)}")
            return insights
    
    def predict_for_conditions(self, model_id: str, conditions: dict):
        
        try:
            trainer = ModelTrainer(model_id=model_id)
            if not trainer.model_exists():
                return None
            
            processor = DataProcessor(model_id=model_id)
            processor.load_encoders()
            
            # Parse date
            date_obj = datetime.strptime(conditions.get("date", datetime.now().strftime("%Y-%m-%d")), "%Y-%m-%d")
            
            # Encode product and weather
            product_enc, weather_enc = processor.encode_input(
                conditions.get("product", "Trà sữa"),
                conditions.get("weather", "Nắng")
            )
            
            # Create features
            features = pd.DataFrame([{
                'product_encoded': product_enc,
                'weather_encoded': weather_enc,
                'price': conditions.get("price", 35000),
                'day_of_week': date_obj.weekday(),
                'month': date_obj.month,
                'year': date_obj.year,
                'day': date_obj.day,
                'is_holiday': conditions.get("holiday", 0),
                'promotion': conditions.get("promo", 0)
            }])
            
            # Predict
            prediction = trainer.predict(features)[0]
            prediction = max(0, prediction)
            
            return {
                "predicted_quantity": round(prediction, 1),
                "conditions": conditions,
                "confidence": "cao" if trainer.load_metadata().get("R2", 0) > 0.85 else "trung bình"
            }
            
        except Exception as e:
            print(f"Prediction error: {str(e)}")
            return None
    
    def enhance_prompt_with_data(self, user_message: str):
        
        # Lấy insights từ model
        insights = self.get_ml_insights()
        
        if not insights["has_model"]:
            return self.base_system_prompt
        
        # Build enhanced system prompt
        enhanced_prompt = self.base_system_prompt + "\n\n"
        enhanced_prompt += "📊 **DỮ LIỆU THỰC TẾ TỪ HỆ THỐNG:**\n\n"
        
        # Model performance
        perf = insights["model_performance"]
        enhanced_prompt += f"**Hiệu suất Model:**\n"
        enhanced_prompt += f"- Độ chính xác: {perf.get('accuracy', 0)}%\n"
        enhanced_prompt += f"- R² Score: {perf.get('r2_score', 0)}%\n"
        enhanced_prompt += f"- Sai số trung bình: ±{perf.get('mae', 0)} ly\n"
        enhanced_prompt += f"- Dữ liệu training: {perf.get('samples', 0)} mẫu\n\n"
        
        # Sales trends
        trends = insights["trends"]
        preds = insights["predictions"]
        
        enhanced_prompt += f"**Xu hướng bán hàng:**\n"
        enhanced_prompt += f"- Trung bình: {trends.get('avg_daily_sales', 0)} ly/ngày\n"
        enhanced_prompt += f"- Cao điểm: {trends.get('peak_sales', 0)} ly/ngày\n"
        enhanced_prompt += f"- Biên độ dao động: {trends.get('peak_vs_avg_ratio', 0)}x\n\n"
        
        # Recommendations
        if insights["recommendations"]:
            enhanced_prompt += "**Phân tích từ dữ liệu:**\n"
            for rec in insights["recommendations"]:
                enhanced_prompt += f"- {rec}\n"
        
        enhanced_prompt += "\n**LÀM THẾ NÀO ĐỂ TƯ VẤN TỐT:**\n"
        enhanced_prompt += "- Dựa vào dữ liệu thực tế ở trên\n"
        enhanced_prompt += "- Đưa ra con số cụ thể khi có thể\n"
        enhanced_prompt += "- So sánh với trung bình và cao điểm\n"
        enhanced_prompt += "- Gợi ý dựa trên trends đã phân tích\n"
        
        return enhanced_prompt
    
    def chat(self, message: str, conversation_history: list = None, model_id: str = None):
        
        try:
            # Enhance system prompt with ML data
            system_prompt = self.enhance_prompt_with_data(message)
            
            messages = [{"role": "system", "content": system_prompt}]
            
            # Add conversation history
            if conversation_history:
                messages.extend(conversation_history)
            
            # Kiểm tra nếu user hỏi về dự đoán cụ thể
            message_lower = message.lower()
            prediction_result = None
            
            if any(word in message_lower for word in ["dự đoán", "predict", "bán được bao nhiêu", "ngày mai"]):
                # Thử extract thông tin từ message
                insights = self.get_ml_insights(model_id)
                if insights["has_model"]:
                    # Tạo dự đoán mẫu
                    tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")
                    conditions = {
                        "date": tomorrow,
                        "product": "Trà sữa",  # Default
                        "price": 35000,
                        "weather": "Nắng",
                        "holiday": 0,
                        "promo": 0
                    }
                    
                    prediction_result = self.predict_for_conditions(insights.get("model_id"), conditions)
                    
                    if prediction_result:
                        pred_info = f"\n\n📊 **DỰ ĐOÁN MẪU (Ngày mai - Trà sữa):**\n"
                        pred_info += f"Dự kiến bán: ~{prediction_result['predicted_quantity']} ly\n"
                        pred_info += f"Độ tin cậy: {prediction_result['confidence']}\n"
                        
                        message += pred_info
            
            # Add current message
            messages.append({"role": "user", "content": message})
            
            # Call Groq API
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                max_tokens=600,
                temperature=0.7
            )
            
            reply = response.choices[0].message.content
            
            return {
                "reply": reply,
                "tokens_used": response.usage.total_tokens if hasattr(response, 'usage') else 0,
                "has_ml_insights": True,
                "prediction": prediction_result
            }
            
        except Exception as e:
            raise Exception(f"Groq API error: {str(e)}")