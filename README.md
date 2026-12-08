# EduFlow — Industry-Grade AI-Powered Learning & Academic Platform

EduFlow is an enterprise-ready, full-stack Learning Management & Academic System integrated with a **LangGraph & Google Gemini Multi-Agent Swarm**. Built with React 19 (Vite), Node.js (Express), Socket.IO, MySQL 8, and a dedicated Python FastAPI Multi-Agent microservice, EduFlow delivers pedagogical tutoring, university degree syllabus management, real-time messaging, and automated administrative operations.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React 19 + Vite 8)"]
        UI["Web Interface (/courses, /my-learning)"]
        ChatUI["Real-time Chat & Lounge (/messages)"]
        AiTutorUI["AI Tutor Workspace (/ai-tutor)"]
        UniUI["University Degree Portal (/university-modules)"]
    end

    subgraph Backend["Express Backend (Node.js 24 + Socket.IO)"]
        REST["REST API Controllers (Auth, Courses, Admin)"]
        SocketServer["Socket.IO Real-time Engine"]
        Uploads["Multer Media Storage (/uploads)"]
        WebhookClient["Agent Webhook Dispatcher"]
    end

    subgraph AgentService["Multi-Agent Service (Python 3.13 + FastAPI)"]
        Supervisor["Supervisor Router (Heuristic + Gemini)"]
        EduTutor["EduTutor Agent (Pedagogical Coding Mentor)"]
        CampusAdvisor["CampusAdvisor Agent (University Syllabus & Weeks)"]
        AdminAgent["AdminAutoResponder Agent (Auto-reply & Escalation)"]
        AgentDB["PyMySQL Tool Connectors"]
    end

    subgraph Database["Relational Storage (MySQL 8)"]
        MySQL[("course_platform DB
- users & roles
- courses & lessons
- university_modules & weeks
- conversations & chat_messages
- contact_messages & notifications")]
    end

    UI -->|HTTP / REST| REST
    ChatUI <-->|WebSocket Events| SocketServer
    AiTutorUI -->|POST /api/agent/chat| AgentService
    REST --> MySQL
    SocketServer --> MySQL
    REST -->|Async Trigger| WebhookClient
    WebhookClient -->|POST /api/agent/auto-reply| AgentService

    Supervisor --> EduTutor
    Supervisor --> CampusAdvisor
    Supervisor --> AdminAgent
    EduTutor --> AgentDB
    CampusAdvisor --> AgentDB
    AdminAgent --> AgentDB
    AgentDB --> MySQL
```

---

## 🤖 Hierarchical LangGraph Multi-Agent Architecture

The multi-agent system located in `agent/` utilizes **LangGraph** to coordinate specialized autonomous agents powered by **Google Gemini 2.0 Flash**.

```mermaid
flowchart LR
    Start([User Query / Message]) --> Supervisor["Supervisor Node
Router"]

    Supervisor -->|Code, Debugging, Concepts| Tutor["EduTutor Agent
- Socratic mentoring
- Production code & debug
- Catalog integration"]

    Supervisor -->|Degree Syllabus, Weeks, PDFs| Advisor["CampusAdvisor Agent
- Enrolled university modules
- Week-by-week pacing
- Lecture materials"]

    Supervisor -->|Inquiry to Admin, Billing, Certificates| Admin["AdminAutoResponder Agent
- Student context lookup
- Automated admin reply
- Human escalation trigger"]

    Tutor --> End([Structured Response with Markdown & Code])
    Advisor --> End
    Admin --> End
```

### Specialized Agents:
1. **Supervisor Router (`app/agents/supervisor.py`)**:
   - Analyzes incoming queries via fast heuristics and Gemini classification.
   - Routes queries dynamically to `learning_tutor`, `university_advisor`, or `admin_auto_reply`.
2. **EduTutor (`app/agents/tutor_agent.py`)**:
   - Pedagogical mentor designed to build deep conceptual understanding.
   - Provides runnable code in JavaScript, Python, React, SQL, KaTeX formulas, and debugging tips.
   - Grounded in EduFlow's course catalog via live MySQL search tools.
3. **CampusAdvisor (`app/agents/university_agent.py`)**:
   - Academic adviser tailored for Sri Lankan university computing curricula (e.g., SLIIT, Moratuwa, Colombo).
   - Retrieves enrolled modules, credit weighting, and week-by-week lecture and tutorial PDF schedules.
4. **AdminAutoResponder (`app/agents/admin_auto_reply.py`)**:
   - Autonomously responds to inquiries submitted through the Contact portal and direct messages sent to platform administrators.
   - Looks up the student's enrollment record and certificate status to provide accurate administrative guidance.
   - Detects sensitive disputes (refunds, grading, harassment) and flags them as `[Escalated to Human Administration]` for priority staff review.

---

## 🌟 Key Platform Features

### 1. Multi-Agent AI Tutor & Floating Widget
- Dedicated interactive workspace at `/ai-tutor` with real-time streaming, conversation history, and prompt chips.
- Custom zero-dependency code block renderer with syntax card and one-click "Copy Code".
- Floating AI Tutor action pill available across student views for quick assistance.

### 2. University Degree Management Hub (`/university-modules`)
- Administrative provisioning of academic degree modules with official codes (`IT3012`, `SE2040`).
- Strict admin-enrolled model: modules cannot be self-enrolled, mirroring university accreditation.
- Week-by-week lecture breakdown, tutorial worksheets, and PDF file downloads.
- Star/pin favorite modules with instant local and server-side state persistence.

### 3. WhatsApp-Inspired Real-Time Messaging (`/messages`)
- 1-on-1 direct conversations and community group lounges.
- Full photo and image attachments with server-side Multer storage and thumbnail preview.
- Emoji picker popover with quick cursor insertion.
- Dark canvas (`#0a0c10`) with EduFlow Blue accents (`#2563eb`), message read receipts, and timestamps.
- Role-based group creation: administrators and instructors can create global groups; students can create student study groups.

### 4. Admin Auto-Reply Webhook Integration
- When students send messages to an administrator or submit inquiries through the contact page, the Express backend calls the Multi-Agent service.
- The AdminAutoResponder prepares an immediate response, records it into MySQL, and broadcasts it over Socket.IO with an in-app notification.

### 5. Verified Credentials & Certificates (`/verify/:id`)
- Automated detection of 100% course lesson completion.
- Generation of verifiable certificates featuring tamper-evident certificate IDs (`EDF-XXX-YYYY-ZZZZ`).
- Public verification portal allowing employers and institutions to authenticate certificate validity.

### 6. Modern Global Design Language
- Fully rounded button geometry (`border-radius: 9999px !important`) across all views.
- Fixed floating pill-style navbar with seamless top clearance (`115px`) preventing content overlap.
- High-resolution hero imagery and modern typography.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, React Router 7, React Icons (`react-icons/fi`), Axios |
| **Backend** | Node.js 24, Express 5, Socket.IO 4, JWT, Bcrypt, Multer |
| **Agent Microservice** | Python 3.13, FastAPI, LangGraph, LangChain, Google Gemini (`gemini-2.0-flash`), PyMySQL, Uvicorn |
| **Database** | MySQL 8.0 with automated startup schema migrations |
| **DevOps** | Docker, Docker Compose |

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18.0 or v20+)
- **Python** (v3.10+ or v3.13+)
- **MySQL** (v8.0+)
- **Google Gemini API Key** (from Google AI Studio)

---

### 2. Database Configuration
1. Create a MySQL database:
   ```sql
   CREATE DATABASE course_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. EduFlow automatically creates and verifies all tables upon launching the backend.

---

### 3. Express Backend Setup
1. Navigate to `server/`:
   ```bash
   cd server
   npm install
   ```
2. Configure `server/.env`:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=course_platform
   JWT_SECRET=your_jwt_secret_key_here
   CLIENT_URL=http://localhost:5173
   ```
3. Start the Express server:
   ```bash
   npm run dev
   ```
   *Express runs on [http://localhost:5000](http://localhost:5000)*

---

### 4. Python Multi-Agent Microservice Setup
1. Navigate to `agent/`:
   ```bash
   cd agent
   ```
2. Create and activate a virtual environment:
   ```bash
   # Windows:
   python -m venv venv
   .\venv\Scripts\activate

   # macOS / Linux:
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure `agent/.env`:
   ```env
   GOOGLE_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.0-flash
   AGENT_PORT=8000
   AGENT_HOST=127.0.0.1
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=course_platform
   ```
5. Start the FastAPI agent server:
   ```bash
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   *Agent microservice runs on [http://localhost:8000](http://localhost:8000)*
   *Swagger API docs available at [http://localhost:8000/docs](http://localhost:8000/docs)*

---

### 5. Frontend Client Setup
1. Navigate to `client/`:
   ```bash
   cd client
   npm install
   ```
2. Configure `client/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   *Client application runs on [http://localhost:5173](http://localhost:5173)*

---

## 📡 Key Microservice & API Endpoints

### Multi-Agent Microservice (Port 8000)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/agent/health` | Health status, LangGraph state, and Gemini connectivity |
| `POST` | `/api/agent/chat` | Main multi-agent chat interface with history & student context |
| `POST` | `/api/agent/auto-reply` | Webhook triggered by Express for administrative messages |

### Express Backend (Port 5000)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new account |
| `POST` | `/api/auth/login` | Public | JWT authentication & login |
| `GET` | `/api/university-modules` | Student/Admin | Fetch enrolled university degree modules |
| `POST` | `/api/university-modules/:id/star` | Student | Star/unstar module |
| `GET` | `/api/messages/conversations` | Enrolled | Fetch direct chats & group discussions |
| `POST` | `/api/messages/upload` | Enrolled | Upload chat attachment (Multer) |
| `POST` | `/api/messages/conversations/:id/messages` | Enrolled | Send message (triggers Auto-Reply if admin) |
| `POST` | `/api/contact` | Public | Submit contact inquiry (triggers Agent Auto-Responder) |
| `GET` | `/api/progress/certificate/verify/:id` | Public | Public certificate verification registry |

---

## 🐳 Running with Docker

To spin up the MySQL database, Express server, and Vite client with Docker Compose:

```bash
docker-compose up --build
```

---

