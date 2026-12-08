from langchain_core.messages import SystemMessage, HumanMessage
from ..state import AgentState, get_message_content
from ..config import GOOGLE_API_KEY, GEMINI_MODEL

ROUTER_PROMPT = """You are the Supervisor Router for the EduFlow Intelligent Multi-Agent Learning System.
Classify the user's latest query into exactly one of these 3 specialized agent domains:

1. 'learning_tutor': Course content, programming concepts, debugging, code explanations, quiz prep, software engineering, machine learning, web development.
2. 'university_advisor': Sri Lankan university degree modules, academic credits, weekly lecture PDF materials, university syllabus, exam schedules.
3. 'admin_auto_reply': Administrative inquiries, student enrollment approvals, certificate verification, tuition/billing policies, contact form submissions, account issues, instructor application.

Respond with ONLY the domain key: 'learning_tutor', 'university_advisor', or 'admin_auto_reply'.
"""

def supervisor_node(state: AgentState) -> dict:
    """Supervises state and assigns routing decision."""
    messages = state.get("messages", [])
    if not messages:
        return {"intent": "learning_tutor"}

    last_msg = get_message_content(messages[-1]).lower()

    # Fast heuristic routing
    if any(k in last_msg for k in ['university', 'degree module', 'syllabus', 'week 1', 'week 2', 'lecture 0', 'tutorial 0', 'academic credits']):
        return {"intent": "university_advisor"}
    elif any(k in last_msg for k in ['enrollment', 'contact admin', 'billing', 'certificate verification', 'refund', 'complaint', 'admin reply']):
        return {"intent": "admin_auto_reply"}

    # Gemini LLM routing if key is configured
    if GOOGLE_API_KEY:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            llm = ChatGoogleGenerativeAI(model=GEMINI_MODEL, google_api_key=GOOGLE_API_KEY, temperature=0.0)
            res = llm.invoke([SystemMessage(content=ROUTER_PROMPT), HumanMessage(content=last_msg)])
            intent = res.content.strip().lower()
            if intent in ['learning_tutor', 'university_advisor', 'admin_auto_reply']:
                return {"intent": intent}
        except Exception as e:
            print(f"[Supervisor] LLM routing fallback: {e}")

    return {"intent": "learning_tutor"}
