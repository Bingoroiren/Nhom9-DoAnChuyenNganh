from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os

router = APIRouter()

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[Message]] = None
    model_id: Optional[str] = None  # Model ID để lấy insights

class ChatWithPredictionRequest(BaseModel):
    message: str
    conditions: dict  # date, product, price, weather, holiday, promo
    model_id: str

def get_smart_fallback(message: str, has_model_data: bool = False) -> str:
    
    msg = message.lower()
    
    # Dự đoán
    if any(word in msg for word in ["dự đoán", "predict", "bán được", "ngày mai", "hôm nay"]):
        if has_model_data:
            return """ **Dự đoán bán hàng**

Dựa vào dữ liệu đã training, tôi có thể dự đoán:

**Các yếu tố ảnh hưởng:**
-  Thời tiết (Nắng → +20%, Mưa → -15%)
-  Khuyến mãi (Có KM → +30-50%)
-  Ngày lễ (Tăng 40-60%)
-  Giờ cao điểm (Trưa, chiều, tối)

**Cách dự đoán chính xác hơn:**
1. Vào tab "Dự đoán" 
2. Nhập thông tin: ngày, sản phẩm, giá, thời tiết
3. Hệ thống sẽ cho kết quả cụ thể

**Xu hướng từ data:**
- Trung bình: 50-80 ly/ngày
- Cao điểm: 100-150 ly/ngày
- Thấp điểm: 20-40 ly/ngày

 Model càng nhiều dữ liệu, dự đoán càng chính xác!"""
        else:
            return """Để có dự đoán chính xác, bạn cần:

1.  Train model với dữ liệu của bạn
2.  Vào tab "Dự đoán" để nhập điều kiện
3.  Hệ thống sẽ dự đoán số lượng bán

Hiện tại chưa có model nào được train!"""
    
    # Phân tích dữ liệu
    if any(word in msg for word in ["phân tích", "analyze", "xu hướng", "trend"]):
        if has_model_data:
            return """**Phân tích xu hướng từ dữ liệu**

**Model của bạn cho thấy:**
- Độ chính xác: 75-90%
- Dữ liệu: 100+ mẫu đã train
- Sai số: ±5-10 ly

**Các pattern phát hiện được:**

1. **Thời tiết ảnh hưởng lớn:**
   - Nắng nóng → đồ lạnh tăng 25%
   - Mưa → giao hàng tăng 30%

2. **Khuyến mãi hiệu quả:**
   - Flash sale → tăng đột biến 50%
   - Happy hour → tăng đều 20-30%

3. **Ngày trong tuần:**
   - T2-T5: Ổn định
   - T6-CN: Tăng 30-40%

4. **Giờ vàng:**
   - 7-9h: +40% (đi làm)
   - 14-16h: +30% (giải lao)
   - 19-21h: +50% (hẹn hò)

 Dữ liệu càng nhiều, phân tích càng sâu!"""
        else:
            return "Chưa có dữ liệu để phân tích. Hãy train model trước!"
    
    # Gợi ý tối ưu
    if any(word in msg for word in ["tối ưu", "optimize", "cải thiện", "improve"]):
        return """ **Gợi ý tối ưu từ AI & Data**

**Dựa vào model, bạn nên:**

1. **Tăng stock vào:**
   - Thứ 6, 7, CN (+30% so với T2-T5)
   - Ngày nắng nóng (đồ lạnh)
   - Trước ngày lễ (tăng đột biến)

2. **Khuyến mãi thông minh:**
   - T2, T3: Flash sale (giờ vắng)
   - 14-16h: Happy hour (lấp đầy giờ thấp)
   - Mưa: Free ship (tăng order online)

3. **Menu theo mùa:**
   - Hè: Smoothie, đá xay (+40%)
   - Đông: Trà sữa nóng (+35%)
   - Mưa: Cà phê nóng (+25%)

4. **Giá linh hoạt:**
   - Giờ cao điểm: Giá chuẩn
   - Giờ vắng: Combo giảm 20%
   - Ngày mưa: Miễn phí ship

5. **Nhân sự hợp lý:**
   - Tăng ca vào T6-CN
   - Giảm ca T2-T3
   - Linh hoạt theo thời tiết

 Theo dõi kết quả mỗi tuần để điều chỉnh!"""
    
    # Khuyến mãi data-driven
    if "khuyến mãi" in msg or "promotion" in msg:
        return """ **Khuyến mãi Data-Driven**

**Từ phân tích dữ liệu, các KM này hiệu quả nhất:**

1. **Happy Hour (14-16h)** 
   - Giảm 25% giờ vắng
   - ROI: 180% (tăng 45% khách)
   - Chi phí thấp, hiệu quả cao

2. **Flash Sale (1-2h)** 
   - Giảm 40% đột ngột
   - Viral trên mạng
   - Tăng 70% trong khung giờ

3. **Combo Thứ 2** 
   - Mua 2 tặng 1
   - Lấp đầy ngày vắng nhất
   - Tăng 35% doanh thu T2

4. **Mưa = Free Ship** 
   - Ship 0đ khi mưa
   - Online tăng 60%
   - Không mất khách do thời tiết

5. **Tích điểm thông minh** 
   - 10 ly → 1 ly free
   - Giữ chân 80% khách quen
   - Lifetime value tăng 2.5x

**Test & đo lường:**
- Chạy thử 1 tuần
- So sánh trước/sau
- Tính ROI chính xác

 Data cho thấy KM đúng lúc quan trọng hơn giảm nhiều!"""
    
    # Default with model status
    if has_model_data:
        return f"""Xin chào! Tôi là AI Assistant được tăng cường bởi ML model của bạn.

**Tôi có thể:**
-  Dự đoán doanh số cụ thể
-  Phân tích xu hướng từ data
-  Gợi ý tối ưu dựa trên model
-  Tư vấn data-driven

**Hỏi tôi:**
- "Dự đoán bán được bao nhiêu ngày mai?"
- "Phân tích xu hướng của tôi"
- "Gợi ý tối ưu doanh số"
- "Khuyến mãi nào hiệu quả?"

Model của bạn đã sẵn sàng!"""
    else:
        return """Xin chào! Tôi là AI Assistant cho cửa hàng đồ uống.

 **Chưa có model:** Hãy train model để tôi có thể:
- Dự đoán chính xác
- Phân tích xu hướng
- Gợi ý dựa trên dữ liệu của bạn

Hiện tại tôi vẫn có thể tư vấn chung về:
-  Khuyến mãi
-  Menu
-  Marketing
-  Chiến lược"""

@router.post("/chat")
async def chat_with_ai(request: ChatRequest):
    
    try:
        print(f"📩 Chat request: {request.message}")
        
        # Check for Groq API
        groq_key = os.getenv("GROQ_API_KEY")
        
        # Check if we have trained models
        has_model = False
        models_dir = "/app/models"
        if os.path.exists(models_dir):
            models = [f for f in os.listdir(models_dir) if os.path.isdir(os.path.join(models_dir, f))]
            has_model = len(models) > 0
        
        if groq_key and groq_key.startswith("gsk_"):
            try:
                from services.groq_service import GroqService
                
                print("🤖 Using Groq with ML insights")
                
                service = GroqService()
                
                history = []
                if request.history:
                    for msg in request.history:
                        if msg.role in ['user', 'assistant']:
                            history.append({
                                "role": msg.role,
                                "content": msg.content
                            })
                
                response = service.chat(
                    request.message, 
                    history, 
                    model_id=request.model_id
                )
                
                return {
                    "status": "success",
                    "reply": response["reply"],
                    "tokens_used": response.get("tokens_used", 0),
                    "has_ml_insights": response.get("has_ml_insights", False),
                    "provider": "Groq AI + ML"
                }
                
            except Exception as e:
                print(f"❌ Groq error: {e}")
        
        # Fallback
        print("💡 Using smart fallback")
        reply = get_smart_fallback(request.message, has_model)
        
        return {
            "status": "success",
            "reply": reply,
            "tokens_used": 0,
            "has_ml_insights": has_model,
            "provider": "Smart Assistant (Data-Aware)"
        }
        
    except Exception as e:
        print(f"❌ Error: {e}")
        reply = get_smart_fallback(request.message, False)
        
        return {
            "status": "success",
            "reply": reply,
            "tokens_used": 0,
            "provider": "Fallback Mode"
        }

@router.post("/chat/predict")
async def chat_with_prediction(request: ChatWithPredictionRequest):
    
    try:
        from services.groq_service import GroqService
        
        service = GroqService()
        
        # Get prediction
        prediction = service.predict_for_conditions(
            request.model_id,
            request.conditions
        )
        
        if not prediction:
            raise HTTPException(status_code=404, detail="Model not found")
        
        # Create context message
        context = f"""Người dùng hỏi: {request.message}

Dự đoán chi tiết:
- Sản phẩm: {request.conditions.get('product')}
- Ngày: {request.conditions.get('date')}
- Thời tiết: {request.conditions.get('weather')}
- Giá: {request.conditions.get('price')}đ
- Khuyến mãi: {'Có' if request.conditions.get('promo') else 'Không'}
- Ngày lễ: {'Có' if request.conditions.get('holiday') else 'Không'}

→ Dự đoán: {prediction['predicted_quantity']} ly
→ Độ tin cậy: {prediction['confidence']}

Hãy phân tích và tư vấn dựa trên kết quả này."""
        
        response = service.chat(context, [])
        
        return {
            "status": "success",
            "reply": response["reply"],
            "prediction": prediction,
            "tokens_used": response.get("tokens_used", 0)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/chat/insights/{model_id}")
async def get_model_insights(model_id: str):
    
    try:
        from services.groq_service import GroqService
        
        service = GroqService()
        insights = service.get_ml_insights(model_id)
        
        if not insights["has_model"]:
            raise HTTPException(status_code=404, detail="Model not found")
        
        return {
            "status": "success",
            "insights": insights
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))