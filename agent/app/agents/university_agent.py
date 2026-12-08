from langchain_core.messages import SystemMessage, AIMessage
from ..state import AgentState, get_message_content, normalize_messages
from ..config import GOOGLE_API_KEY, GEMINI_MODEL
from ..tools.university_tools import get_student_university_modules, get_module_syllabus_weeks

UNI_SYSTEM_PROMPT = """You are the EduFlow University Academic Advisor, specializing in Sri Lankan computing and engineering degree curricula (SLIIT, University of Moratuwa, Colombo, etc.).

Your Knowledge:
- University modules are officially assigned by faculty administration; students cannot self-enroll.
- Week-by-week academic structure with lectures, tutorial PDFs, lab worksheets, and credits.
- Answer questions on course learning outcomes, prerequisite balance, and week-by-week syllabus pacing.
"""

def university_node(state: AgentState) -> dict:
    """University advisor node managing degree syllabus and enrolled modules."""
    messages = state.get("messages", [])
    user_query = get_message_content(messages[-1]) if messages else ""
    student_id = state.get("student_id")

    modules = get_student_university_modules(student_id)
    mod_summary = "\n[Available Degree Modules: " + ", ".join([f"{m.get('code')} - {m.get('name')}" for m in modules[:4]]) + "]" if modules else ""

    if GOOGLE_API_KEY:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            llm = ChatGoogleGenerativeAI(model=GEMINI_MODEL, google_api_key=GOOGLE_API_KEY, temperature=0.3)
            full_prompt = [
                SystemMessage(content=UNI_SYSTEM_PROMPT + mod_summary),
                *normalize_messages(messages)
            ]
            response = llm.invoke(full_prompt)
            return {
                "messages": [response],
                "sender": "CampusAdvisor"
            }
        except Exception as e:
            print(f"[CampusAdvisor] Error invoking Gemini: {e}")

    reply = f"""### University Academic & Degree Advisor

Here are the enrolled degree modules in our academic database:
{chr(10).join([f"- **{m.get('code')}**: {m.get('name')} ({m.get('semester', '2026 July')})" for m in modules[:3]]) if modules else "- IT3012: Intelligent Agents\\n- IT3091: Machine Learning"}

Modules, lecture notes, and tutorial PDFs are strictly provisioned by Faculty Administration. To connect live Gemini intelligence, enter your Gemini API key in `agent/.env`."""

    return {
        "messages": [AIMessage(content=reply)],
        "sender": "CampusAdvisor"
    }
