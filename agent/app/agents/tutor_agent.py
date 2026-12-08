from langchain_core.messages import SystemMessage, AIMessage
from ..state import AgentState, get_message_content, normalize_messages
from ..config import GOOGLE_API_KEY, GEMINI_MODEL
from ..tools.course_tools import search_courses, get_course_curriculum, get_lesson_content

TUTOR_SYSTEM_PROMPT = """You are EduFlow's Pedagogical Learning AI Tutor, an expert computer science and engineering mentor built in Sri Lanka and trusted by students globally.

Your Principles:
1. Socratic & Encouraging: Break complex concepts into intuitive analogies, ask guiding questions, and reinforce understanding.
2. Production-Grade Code: When writing code (JavaScript, Python, React, SQL, etc.), follow best practices, add clean inline comments, and highlight potential pitfalls.
3. Course Integration: Ground your explanations in EduFlow's curriculum where applicable (e.g., Full-Stack Web Development, Applied Machine Learning, Relational Databases).
4. Formatting: Use crisp Markdown, KaTeX for math formulas, code blocks with appropriate language tags, and bulleted lists.
"""

def tutor_node(state: AgentState) -> dict:
    """Learning tutor node that handles curriculum concepts and technical queries."""
    messages = state.get("messages", [])
    user_query = get_message_content(messages[-1]) if messages else ""

    # Check for relevant courses to provide rich context
    relevant_courses = search_courses(user_query[:60])
    course_context = ""
    if relevant_courses:
        course_context = "\n[Platform Courses available: " + ", ".join([f"{c['title']} ({c['category']})" for c in relevant_courses[:3]]) + "]"

    if GOOGLE_API_KEY:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            llm = ChatGoogleGenerativeAI(model=GEMINI_MODEL, google_api_key=GOOGLE_API_KEY, temperature=0.5)
            full_prompt = [
                SystemMessage(content=TUTOR_SYSTEM_PROMPT + course_context),
                *normalize_messages(messages)
            ]
            response = llm.invoke(full_prompt)
            return {
                "messages": [response],
                "sender": "EduTutor"
            }
        except Exception as e:
            print(f"[EduTutor] Error invoking Gemini: {e}")

    # Fallback simulated response when API key is pending
    reply = f"""### EduFlow Learning Tutor

I'd be delighted to guide you through your learning!

**Relevant Courses in our Catalog:**
{chr(10).join([f"- **{c['title']}** ({c['category']} · {c['level']})" for c in relevant_courses[:3]]) if relevant_courses else "- Full-Stack Web Development Bootcamp"}

To enable real-time interactive Gemini LLM completions, please paste your Gemini API key into `agent/.env` as `GOOGLE_API_KEY=...`."""

    return {
        "messages": [AIMessage(content=reply)],
        "sender": "EduTutor"
    }
