# 📝 AI-Powered Task Manager & Analytics Dashboard

A comprehensive, production-ready Full-Stack Task Manager application. This application features a dynamic AI-based priority engine, an interactive Plotly analytics dashboard, local file-system persistence, CORS-secured REST APIs, and automated deadline tracking.

---

## 🚀 Live Demo Links
* **Live Frontend Application:** [View on Vercel](https://ai-powered-task-manager-cvdh-5lu22zqr1.vercel.app)
* **Live Backend API Gateway:** [View on Render](https://ai-powered-task-manager-hu65.onrender.com)
* *Local Development:* Frontend (`http://localhost:5173`) | Backend (`http://localhost:5000`)

---

## 🛠️ Tech Stack & Architecture Decisions

### Frontend Framework
* **React.js & Vite:** Chosen for rapid hot-reloading, ultra-fast bundle sizes, and building a reactive, component-driven user interface.
* **Plotly.js:** Integrated for rendering interactive, real-time graphical analytics on task completion and priority distributions.
* **Pure Modern CSS:** Custom fluid design tokens system built without heavy UI frameworks to demonstrate raw layout engineering capabilities.

### Backend Engine & AI Logic
* **Node.js & Express.js:** Event-driven RESTful API router structure equipped with CORS middleware and centralized error handling.
* **AI Parsing Engine (`aiPrioritizer.js`):** Rule-based utility that automatically analyzes task descriptions to auto-classify task priority levels and tags.
* **File System (`fs/promises`):** Implemented permanent storage inside a localized `tasks.json` container for reliable disk persistence without external database overhead.

---

## 💻 How to Run Locally

### Prerequisites
* Ensure you have **Node.js** (v16+) installed.

### 1. Setup Backend Server
```bash
cd server
npm install
npm run dev

### 2. Setup Frontend Client
cd client
npm install
npm run dev

PROJECT STRUCTURE
P-Task-Manager/
├── client/                     # Frontend Application (Vite + React)
│   ├── src/
│   │   ├── components/         # Modular Functional Components
│   │   │   ├── Dashboard.jsx   # Plotly Interactive Analytics & Visualizations
│   │   │   ├── TaskForm.jsx    # Input Validation & Task Creation Engine
│   │   │   ├── TaskItem.jsx    # Inline Editor & Badges (Priority & Tags)
│   │   │   └── TaskSummary.jsx # Status Metrics & Real-time Counters
│   │   ├── App.css             # Premium Core CSS Styling
│   │   ├── App.jsx             # Tab Routing & Central API Orchestrator
│   │   └── main.jsx
│   └── package.json
└── server/                     # Backend API Application (Node + Express)
    ├── data/
    │   └── tasks.json          # Hard-Drive State Storage Container
    ├── src/
    │   ├── controllers/
    │   │   └── taskController.js # Core Business Logic & Disk I/O Operations
    │   ├── routes/
    │   │   └── taskRoutes.js   # HTTP Request Verbs Mapping (REST Endpoints)
    │   ├── utils/
    │   │   └── aiPrioritizer.js # AI-Parsing Logic (Priority & Tag Extraction)
    │   ├── app.js              # Express Config, CORS, & Middleware Framework
    │   └── server.js           # Server Initialization Entry Point
    └── package.json
