from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import AGENT_HOST, AGENT_PORT, GEMINI_MODEL, GOOGLE_API_KEY
from .routers import chat, auto_reply

app = FastAPI(
    title="EduFlow Multi-Agent Learning & Auto-Reply Microservice",
    description="Industry-grade LangGraph and Google Gemini multi-agent system for personalized student tutoring, syllabus advisement, and administrative auto-reply.",
    version="1.0.0"
)

# Enable CORS for Vite frontend (http://localhost:5173) and Express backend (http://localhost:5000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers
app.include_router(chat.router)
app.include_router(auto_reply.router)

@app.get("/")
@app.get("/api/agent/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "EduFlow Multi-Agent System",
        "framework": "LangGraph + LangChain",
        "model": GEMINI_MODEL,
        "has_google_api_key": bool(GOOGLE_API_KEY)
    }

if __name__ == "__main__":
    import uvicorn
    print(f"Starting EduFlow Multi-Agent microservice on {AGENT_HOST}:{AGENT_PORT}...")
    uvicorn.run("app.main:app", host=AGENT_HOST, port=AGENT_PORT, reload=True)
