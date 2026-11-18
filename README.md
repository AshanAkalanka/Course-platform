# EduFlow — Online Learning Platform (LMS)

EduFlow is a modern, full-stack Learning Management System (LMS) built with React (Vite), Node.js (Express), and MySQL. It empowers students to enroll in interactive courses, track their learning progress in real-time, take persistent cloud notes, and earn verifiable completion certificates, while providing instructors and administrators with comprehensive course and curriculum management tools.

---

## 🌟 Key Features

- **Course Catalog & Search:** Filter by category, difficulty level, and search keywords.
- **Curriculum & Lesson Player:** Stream video lessons, read rich lesson content, and track completion progress.
- **Persistent Cloud Notes:** Student notes automatically synchronize with the database across browsers and sessions.
- **Ratings & Reviews:** Authenticated, enrolled students can submit star ratings and detailed reviews.
- **Verifiable Certificates:** Real-time completion detection generates authentic certificates with unique IDs (`EDF-XXX-YYYY-ZZZZ`) and a public verification registry (`/verify/:certificateId`).
- **Instructor & Admin Management Portal:**
  - Create and manage courses, curriculum lessons, and downloadable course materials.
  - Approve or reject student enrollment requests.
  - Review messages from the contact portal.
  - Broadcast notifications to enrolled students.
  - Role-based access control with self-demotion protection for administrators.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 8, React Router 7, React Icons, Custom Modular Components
- **Backend:** Node.js, Express 5, JWT authentication, Bcrypt password hashing, Helmet, Rate Limiting, Multer
- **Database:** MySQL 8.0 with automated startup schema verification and connection pooling (`mysql2`)
- **DevOps:** Docker, Docker Compose

---

## 🚀 Quick Start (Local Setup)

### 1. Prerequisites
- **Node.js** (v18+ or v20+)
- **MySQL** (v8.0+)
- **npm** or **yarn**

### 2. Configure Environment Variables
Copy `.env.example` in both `server/` and `client/`:

```bash
# Server configuration
cp server/.env.example server/.env

# Client configuration
cp client/.env.example client/.env
```

Ensure your `server/.env` credentials match your local MySQL server:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=course_platform
JWT_SECRET=your_secure_jwt_secret_key
CLIENT_URL=http://localhost:5173
```

### 3. Initialize Database
You can import `server/schema.sql` into MySQL, or simply start the backend server—EduFlow automatically verifies and creates all required tables and default categories on launch:

```bash
# Optional manual import:
mysql -u root -p < server/schema.sql
```

### 4. Start the Application

In terminal 1 (Backend):
```bash
cd server
npm install
npm run dev
```

In terminal 2 (Frontend):
```bash
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🐳 Running with Docker Compose

To spin up the MySQL database, backend server, and frontend client with a single command:

```bash
docker-compose up --build
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000](http://localhost:5000)
- **MySQL Database:** `localhost:3306` (Database: `course_platform`, Password: `rootpassword123`)

---

## 📡 Core API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new student account |
| `POST` | `/api/auth/login` | Public | User authentication & JWT issuance |
| `GET` | `/api/auth/me` | Authenticated | Retrieve authenticated user profile |
| `GET` | `/api/courses` | Public | List courses with filters & search |
| `GET` | `/api/courses/:id` | Public | Course details with lesson syllabus |
| `POST` | `/api/enrollments` | Authenticated | Submit course enrollment request |
| `GET` | `/api/progress/my-courses` | Authenticated | View enrolled courses & % progress |
| `POST` | `/api/progress/complete` | Authenticated | Mark lesson completed |
| `GET` | `/api/progress/certificate/:courseId` | Authenticated | Generate certificate if course 100% complete |
| `GET` | `/api/progress/certificate/verify/:id` | Public | Public credential verification registry |
| `GET` | `/api/notes/:courseId/:lessonId` | Authenticated | Retrieve user cloud note |
| `PUT` | `/api/notes/:courseId/:lessonId` | Authenticated | Save/update user cloud note |
| `POST` | `/api/reviews/course/:courseId` | Enrolled | Submit star rating and review |
| `GET` | `/api/materials/download/:id` | Enrolled | Securely download course material |
| `GET` | `/api/admin/stats` | Admin/Instructor | Management overview statistics |
