# 📝 Full-Stack Task Manager (Studio Graphene Assessment)

A comprehensive, production-ready Full-Stack Task Manager application built as part of the Studio Graphene technical assessment challenge. This application implements local file-system persistence, an interactive component-driven dashboard, real-time input validations, search mechanisms, and automatic deadline/overdue tracking.

---

## 🚀 Live Demo Links
* **Frontend Application:** `http://localhost:5173` (Local Live Server via Vite)
* **Backend API Gateway:** `http://localhost:5000` (Local Live API Engine via Express)
* *Note: Deployment configurations are ready for Vercel/Render integration.*

---

## 🛠️ Tech Stack & Architecture Decisions

### Frontend Framework
* **React.js & Vite:** Chosen for rapid hot-reloading, ultra-fast bundle sizes, and building a reactive, component-driven user interface.
* **Pure Modern CSS:** Used a custom, fluid design tokens system without relying on third-party design frameworks (like Tailwind/Bootstrap) to demonstrate raw UI/UX layout engineering capabilities.

### Backend Engine
* **Node.js & Express.js:** Utilized to build a lightweight, event-driven RESTful API router structure with built-in centralized error-handling middlewares.
* **File System (`fs/promises`):** Implemented permanent storage inside a localized `tasks.json` container. This ensures state persistence across server reboots without the overhead of external database engines, fulfilling the strict operational criteria.

---

## 💻 How to Run Locally

Follow these exact commands to get the application up and running on your local machine.

### Prerequisites
* Ensure you have **Node.js** (v16+) installed.

### 1. Run Project Locally
```bash
cd P-Task-Manager
2. Setup Backend ServerOpen your terminal and run:Bashcd server
npm install
npm run dev
The API server will automatically initialize and start listening on http://localhost:5000.3. 

3. Setup Frontend ClientOpen a second terminal window/tab and run:Bashcd client
npm install
npm run dev
The Vite development server will spin up and expose the interface on http://localhost:5173.


# Project StructurePlaintextP-Task-Manager/
├── client/                     # Frontend Application (Vite + React)
│   ├── src/
│   │   ├── components/         # Modular Functional Layout Components
│   │   │   ├── TaskForm.jsx    # Input Validation & Form Submission Engine
│   │   │   ├── TaskItem.jsx    # Dynamic Overdue Calculation & Inline Editor
│   │   │   └── TaskSummary.jsx # Status Metrics & Responsive Counters
│   │   ├── App.css             # Premium Core CSS Layout & Styling
│   │   ├── App.jsx             # State Orchestrator & Central API Bridge
│   │   └── main.jsx
│   └── package.json
└── server/                     # Backend API Application (Node + Express)
    ├── data/
    │   └── tasks.json          # Hard-Drive State Storage Layer (Auto-created)
    ├── src/
    │   ├── controllers/
    │   │   └── taskController.js # Core Business Logic & Disk I/O Operations
    │   ├── routes/
    │   │   └── taskRoutes.js   # HTTP Request Verbs Mapping (REST Endpoints)
    │   ├── app.js              # Express Config, CORS, & Middleware Framework
    │   └── server.js           # Server Initialization Entry Point
    └── package.json


# API Documentation
Base URL: http://localhost:5000/api/tasks

Method	Path	Description	Request Body Shape	Response Status & Shape
GET	/	Fetch all elements sorted by newest first	None	200 OK[ { "id": "uuid", "title": "...", "completed": false }, ... ]
POST	/	Add a new validated task	{ "title": "String", "description": "String", "dueDate": "YYYY-MM-DD" }	201 Created{ "id": "uuid", "title": "...", "completed": false }
PATCH	/:id	Dynamic partial update or status toggle	{ "title": "String", "completed": Boolean }	200 OK{ "id": "uuid", "title": "Updated", "completed": true }
DELETE	/:id	Purge a task by ID	None	200 OK{ "message": "Task deleted successfully", "id": "uuid" }