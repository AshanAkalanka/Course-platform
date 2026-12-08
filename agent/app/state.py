from typing import Annotated, Sequence, TypedDict, Optional, List, Union
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage
import operator

def get_message_content(msg: Union[BaseMessage, dict, str]) -> str:
    """Extract string content regardless of whether message is BaseMessage, dict, or str."""
    if hasattr(msg, "content"):
        return str(msg.content or "")
    elif isinstance(msg, dict):
        return str(msg.get("content", ""))
    return str(msg)

def normalize_messages(messages: Sequence[Union[BaseMessage, dict, str]]) -> List[BaseMessage]:
    """Convert dictionaries and strings into typed LangChain BaseMessage objects."""
    normalized = []
    for m in messages:
        if isinstance(m, BaseMessage):
            normalized.append(m)
        elif isinstance(m, dict):
            role = m.get("role", "user")
            content = m.get("content", "")
            if role in ["user", "human"]:
                normalized.append(HumanMessage(content=content))
            elif role in ["assistant", "ai"]:
                normalized.append(AIMessage(content=content))
            elif role == "system":
                normalized.append(SystemMessage(content=content))
            else:
                normalized.append(HumanMessage(content=content))
        elif isinstance(m, str):
            normalized.append(HumanMessage(content=m))
    return normalized

class AgentState(TypedDict):
    """LangGraph shared multi-agent state dictionary."""
    messages: Annotated[Sequence[BaseMessage], operator.add]
    sender: str
    intent: Optional[str]            # 'learning_tutor' | 'university_advisor' | 'admin_auto_reply' | 'general'
    student_id: Optional[int]
    student_name: Optional[str]
    student_email: Optional[str]
    context: Optional[dict]
    needs_admin_escalation: Optional[bool]
    auto_reply_text: Optional[str]
