import os
from openai import OpenAI

class OpenAIService:
    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY not found in environment")
        
        self.client = OpenAI(api_key=api_key)
        self.system_prompt = """Bạn là trợ lý AI chuyên tư vấn cho cửa hàng đồ uống.
Bạn có thể:
- Tư vấn về menu, sản phẩm
- Gợi ý khuyến mãi và chiến lược kinh doanh
- Phân tích xu hướng tiêu thụ
- Trả lời các câu hỏi về vận hành cửa hàng

Hãy trả lời ngắn gọn, thân thiện và chuyên nghiệp bằng tiếng Việt."""
    
    def chat(self, message: str, conversation_history: list = None):
        try:
            messages = [{"role": "system", "content": self.system_prompt}]
            
            # Add conversation history if provided
            if conversation_history:
                messages.extend(conversation_history)
            
            # Add current message
            messages.append({"role": "user", "content": message})
            
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=messages,
                max_tokens=500,
                temperature=0.7
            )
            
            reply = response.choices[0].message.content
            
            return {
                "reply": reply,
                "tokens_used": response.usage.total_tokens
            }
            
        except Exception as e:
            raise Exception(f"OpenAI API error: {str(e)}")