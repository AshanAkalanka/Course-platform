from langgraph.graph import StateGraph, END
from .state import AgentState
from .agents.supervisor import supervisor_node
from .agents.tutor_agent import tutor_node
from .agents.university_agent import university_node
from .agents.admin_auto_reply import admin_auto_reply_node

def route_next_node(state: AgentState):
    """Conditional edge router based on supervisor intent."""
    intent = state.get("intent", "learning_tutor")
    if intent == "university_advisor":
        return "CampusAdvisor"
    elif intent == "admin_auto_reply":
        return "AdminAutoResponder"
    return "EduTutor"

def build_multi_agent_graph():
    """Builds and compiles the multi-agent LangGraph workflow."""
    workflow = StateGraph(AgentState)

    # Register agent nodes
    workflow.add_node("Supervisor", supervisor_node)
    workflow.add_node("EduTutor", tutor_node)
    workflow.add_node("CampusAdvisor", university_node)
    workflow.add_node("AdminAutoResponder", admin_auto_reply_node)

    # Set entry point
    workflow.set_entry_point("Supervisor")

    # Dynamic conditional branching from Supervisor
    workflow.add_conditional_edges(
        "Supervisor",
        route_next_node,
        {
            "EduTutor": "EduTutor",
            "CampusAdvisor": "CampusAdvisor",
            "AdminAutoResponder": "AdminAutoResponder"
        }
    )

    # Worker agents finish cycle
    workflow.add_edge("EduTutor", END)
    workflow.add_edge("CampusAdvisor", END)
    workflow.add_edge("AdminAutoResponder", END)

    return workflow.compile()

# Pre-compiled application graph instance
agent_app = build_multi_agent_graph()
