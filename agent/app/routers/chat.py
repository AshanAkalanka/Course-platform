from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
from langchain_core.messages import HumanMessage, AIMessage
from ..graph import agent_app

router = APIRouter(prefix="/api/agent", tags=["Agent Chat"])

class ChatRequest(BaseModel):
    message: str
    studentId: Optional[int] = None
    studentName: Optional[str] = None
    studentEmail: Optional[str] = None
    history: Optional[List[Dict[str, str]]] = []

class ChatResponse(BaseModel):
    reply: str
    sender: str
    intent: str

@router.post("/chat", response_model=ChatResponse)
async def chat_with_agent(payload: ChatRequest):
    """Processes student questions through the LangGraph Multi-Agent network."""
    if not payload.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    # Reconstruct conversation history
    messages = []
    for h in (payload.history or []):
        role = h.get("role", "user")
        content = h.get("content", "")
        if role == "user":
            messages.append(HumanMessage(content=content))
        else:
            messages.append(AIMessage(content=content))

    messages.append(HumanMessage(content=payload.message))

    initial_state = {
        "messages": messages,
        "sender": "User",
        "student_id": payload.studentId,
        "student_name": payload.studentName,
        "student_email": payload.studentEmail,
        "context": {}
    }

    try:
        final_state = agent_app.invoke(initial_state)
        agent_msgs = final_state.get("messages", [])
        last_agent_msg = agent_msgs[-1].content if agent_msgs else "I am here to assist your learning journey."

        return ChatResponse(
            reply=last_agent_msg,
            sender=final_state.get("sender", "EduTutor"),
            intent=final_state.get("intent", "learning_tutor")
        )
    except Exception as e:
        print(f"[Agent Router Error] {e}")
        return ChatResponse(
            reply=f"I experienced an error processing your request: {str(e)}",
            sender="EduTutor",
            intent="learning_tutor"
        )
