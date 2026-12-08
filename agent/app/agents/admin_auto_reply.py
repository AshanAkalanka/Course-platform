from langchain_core.messages import SystemMessage, AIMessage
from ..state import AgentState, get_message_content, normalize_messages
from ..config import GOOGLE_API_KEY, GEMINI_MODEL
from ..tools.admin_tools import (
    get_student_profile_and_enrollments,
    send_admin_auto_reply_to_chat,
    update_contact_message_status
)

ADMIN_REPLY_PROMPT = """You are the EduFlow Executive Support AI Assistant acting on behalf of the Faculty & Platform Administration.

Your Duties:
1. Provide warm, polite, and authoritative administrative guidance to students regarding course enrollment, certificate verification, academic deadlines, and account support.
2. If the inquiry is an FAQ or standard administrative question, resolve it clearly and add: "[EduFlow Academic Support Bot on behalf of Administration]".
3. If the inquiry involves financial refund disputes, grading appeals, sensitive disciplinary matters, or complaints, formulate an acknowledgement that the case has been escalated to senior administration with priority: "[Escalated to Human Administration]".
"""

def admin_auto_reply_node(state: AgentState) -> dict:
    """Admin auto-responder node resolving student inquiries automatically."""
    messages = state.get("messages", [])
    user_query = get_message_content(messages[-1]) if messages else ""
    student_email = state.get("student_email")
    student_id = state.get("student_id")
    context = state.get("context", {})

    student_data = get_student_profile_and_enrollments(student_email or student_id)
    student_context = f"\n[Student Profile: {student_data.get('name', 'Student')}, Enrolled: {len(student_data.get('enrolled_courses', []))} courses]" if student_data.get("found") else ""

    needs_escalation = any(w in user_query.lower() for w in ['refund', 'cheat', 'harass', 'lawyer', 'complaint', 'scam'])

    if GOOGLE_API_KEY:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            llm = ChatGoogleGenerativeAI(model=GEMINI_MODEL, google_api_key=GOOGLE_API_KEY, temperature=0.2)
            full_prompt = [
                SystemMessage(content=ADMIN_REPLY_PROMPT + student_context),
                *normalize_messages(messages)
            ]
            response = llm.invoke(full_prompt)
            reply_text = response.content

            # If this is linked to a conversation thread, auto-dispatch
            conv_id = context.get("conversation_id")
            if conv_id:
                send_admin_auto_reply_to_chat(conv_id, reply_text)

            # If linked to a contact message inquiry
            contact_id = context.get("contact_id")
            if contact_id:
                update_contact_message_status(contact_id, reply_text)

            return {
                "messages": [response],
                "sender": "AdminAutoResponder",
                "auto_reply_text": reply_text,
                "needs_admin_escalation": needs_escalation
            }
        except Exception as e:
            print(f"[AdminAutoResponder] Error invoking Gemini: {e}")

    # Fallback automated reply
    if needs_escalation:
        reply = "Thank you for reaching out to EduFlow Administration. Your inquiry has been flagged as high-priority and escalated directly to our senior academic administrative team for manual review within 24 hours. [Escalated to Human Administration]"
    else:
        reply = "Hello! Thank you for contacting EduFlow Administration. We have received your inquiry regarding your course progress and platform inquiries. Our accredited certificates and course materials are accessible immediately through your learning dashboard. [EduFlow Academic Support Bot on behalf of Administration]"

    conv_id = context.get("conversation_id")
    if conv_id:
        send_admin_auto_reply_to_chat(conv_id, reply)

    contact_id = context.get("contact_id")
    if contact_id:
        update_contact_message_status(contact_id, reply)

    return {
        "messages": [AIMessage(content=reply)],
        "sender": "AdminAutoResponder",
        "auto_reply_text": reply,
        "needs_admin_escalation": needs_escalation
    }
