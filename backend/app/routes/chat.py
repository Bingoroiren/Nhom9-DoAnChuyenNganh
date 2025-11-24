from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.services.openai_service import OpenAIService

router = APIRouter()

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[Message]] = None

@router.post("/chat")
async def chat_with_ai(request: ChatRequest):
    """Chat with OpenAI assistant"""
    
    try:
        openai_service = OpenAIService()
        
        history = []
        if request.history:
            for msg in request.history:
                if msg.role in ['user', 'assistant']:
                    history.append({
                        "role": msg.role,
                        "content": msg.content
                    })
        
        # Get response
        response = openai_service.chat(request.message, history)
        
        return {
            "status": "success",
            "reply": response["reply"],
            "tokens_used": response.get("tokens_used", 0)
        }
        
    except ValueError as e:
        raise HTTPException(
            status_code=500,
            detail="OpenAI API key not configured"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))