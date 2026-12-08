from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from langchain_core.messages import HumanMessage
from ..graph import agent_app

router = APIRouter(prefix="/api/agent", tags=["Auto Reply"])

class AutoReplyRequest(BaseModel):
    inquiryText: str
    studentId: Optional[int] = None
    studentEmail: Optional[str] = None
    conversationId: Optional[int] = None
    contactId: Optional[int] = None

class AutoReplyResponse(BaseModel):
    success: bool
    replyText: str
    escalated: bool
    sender: str

@router.post("/auto-reply", response_model=AutoReplyResponse)
async def trigger_admin_auto_reply(payload: AutoReplyRequest):
    """Triggered by Express webhook when student contacts administration or messages admin."""
    if not payload.inquiryText.strip():
        raise HTTPException(status_code=400, detail="Inquiry text cannot be empty")

    initial_state = {
        "messages": [HumanMessage(content=payload.inquiryText)],
        "sender": "Student",
        "intent": "admin_auto_reply",
        "student_id": payload.studentId,
        "student_email": payload.studentEmail,
        "context": {
            "conversation_id": payload.conversationId,
            "contact_id": payload.contactId
        }
    }

    try:
        final_state = agent_app.invoke(initial_state)
        reply_text = final_state.get("auto_reply_text") or (
            final_state.get("messages", [])[-1].content if final_state.get("messages") else "Inquiry received."
        )

        return AutoReplyResponse(
            success=True,
            replyText=reply_text,
            escalated=bool(final_state.get("needs_admin_escalation", False)),
            sender=final_state.get("sender", "AdminAutoResponder")
        )
    except Exception as e:
        print(f"[AutoReply Router Error] {e}")
        return AutoReplyResponse(
            success=False,
            replyText="Your inquiry has been logged for administrative review.",
            escalated=True,
            sender="AdminAutoResponder"
        )
