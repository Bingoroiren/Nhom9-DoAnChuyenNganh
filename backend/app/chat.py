import os

def _openai_available():
    return bool(os.getenv("OPENAI_API_KEY"))

def chat_reply(message: str) -> str:
    # If OPENAI_API_KEY is present, call OpenAI; otherwise use fallback suggestions
    if _openai_available():
        try:
            from openai import OpenAI
            client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
            resp = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": "Bạn là trợ lý tư vấn cửa hàng đồ uống: chuyên nghiệp, súc tích, đưa gợi ý thực tế."},
                    {"role": "user", "content": message},
                ],
                temperature=0.6,
            )
            return resp.choices[0].message.content
        except Exception:
            pass

    lower = message.lower()
    if "khuyến mãi" in lower or "promo" in lower:
        return "Gợi ý: giảm 10% combo 2 ly giờ thấp điểm, upsell topping để tăng biên lợi nhuận."
    if "doanh số" in lower or "bán chậm" in lower:
        return "Tập trung SKU bán chạy theo khung giờ; hiển thị món signature và bổ sung vị theo mùa."
    if "menu" in lower:
        return "Ưu tiên 6–8 món chủ lực; tách cỡ S/M/L và đề xuất combo bữa trưa."
    return "Hãy tải CSV doanh số để huấn luyện mô hình và dùng mục Dự đoán để nhận số lượng dự kiến."