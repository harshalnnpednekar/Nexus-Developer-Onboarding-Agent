
# Autonomous Developer Onboarding Agent

<div align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Gemini_2.5-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Gemini" />
  <img src="https://img.shields.io/badge/ChromaDB-black?style=for-the-badge&logo=chroma&logoColor=white" alt="ChromaDB" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
</div>

<br />

<div align="center">
  <h1>🌌 Project Nexus: The Delivery Onboarding Ecosystem</h1>
  <p><i>"Redefining Employee Integration through Emotional Intelligence & Autonomous Orchestration."</i></p>
  
  <p>
    <a href="#-overview">Overview</a> •
    <a href="#-problem-statement">Problem Statement</a> •
    <a href="#-our-solution">Solution</a> •
    <a href="#-features">Features</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-project-structure">Project Structure</a> •
    <a href="#-ai--ml-architecture">AI Logic</a> •
    <a href="#-installation">Installation</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-api-documentation">API Docs</a> •
    <a href="#️-security--reliability">Security</a>
  </p>
</div>

<br />

---

## 📋 Overview
**Project Nexus** is a frontier-grade Autonomous Onboarding Platform designed to eliminate "Day 1 Friction." Traditional onboarding is a passive, linear manual chore; **Nexus is an active, intelligence-driven agentic layer** that bridges the gap between organizational knowledge and human potential.

By unifying **Large Language Models (LLMs)**, **Vector Databases (RAG)**, **Emotional Intelligence (EQ)**, and **Predictive Analytics** into a single glassmorphic interface, Nexus ensures every engineer is guided, supported, and accelerated from their very first hour.

---

## 🎯 Problem Statement
Organizations face critical challenges during engineering onboarding:
- **Operational Opacity**: HR lacks real-time visibility into new hire sentiment and friction.
- **Knowledge Fragmentation**: Documentation is scattered across PDFs, Markdowns, and tribal logs.
- **Manual Overhead**: Managers spend valuable hours on repetitive tool provisioning and architectural baseline explainers.
- **Cognitive Overload**: New hires are overwhelmed without a logical, intelligent guide.

---

## 💡 Our Solution
Nexus provides an end-to-end autonomous ecosystem:
- **Sentient Calibration Engine**: A frontier-grade Hybrid Routing system that identifies employee personas with dual-path reasoning (Pattern Matching + Gemini 2.5 Flash).
- **Hybrid Intelligence Paths**: Bespoke, logic-gated checklists for **Backend**, **Frontend**, and **DevOps** using curated blueprints.
- **Autonomous Provisioning**: Mocked integrations for **Slack**, **GitHub**, and **Jira** triggered by conversational intent.
- **Real-time XP Ledger**: A dynamic progression system that sums task rewards in real-time for 100% accurate level-up thresholds.
- **Predictive Analytics**: Early detection systems for **Flight Risk** and **Time to Productivity**.
- **Full Intel Reports**: One-click **PDF Intelligence Summaries** for every candidate, delivering deep technical and emotional telemetry.

---

## 🎁 Bonus Objectives Implemented

Project Nexus successfully implements **Bonus Objectives**, elevating the platform into the highest tier of technical evaluation:

### **1. Automated Tool Provisioning**
- **Slack**: Real-time mock-provisioning of welcome messages via **Block Kit** JSON payloads.
- **GitHub**: Autonomous organization invitations and team assignments based on the hire's tech stack and role.
- **Jira**: Automatic generation of "First Day" environment and hardware setup tickets (`NEX-101`).

### **2. Cognitive Self-Learning Knowledge Base**
- **Tribal Knowledge Extraction**: Nexus identifies recurring queries in onboarding chats that lack documentation.
- **Autonomous FAQ Generation**: Uses Gemini to synthesize professional Q&A pairs from conversational context.
- **Live Vector Injection**: Automatically updates the ChromaDB Knowledge Base for all future employees.

### **3. Multi-Format Knowledge Retrieval (PDF RAG)**
- **Beyond Markdown**: Full binary support for **PDF Engineering Handbooks** and official HR Policy docs.
- **Zero-Config Ingestion**: Seamlessly processes legacy corporate assets into high-dimensional vector space.

### **4. MCP Architectural Excellence**
- **Modular Design**: Implements a Model Context Protocol (MCP) inspired architecture for tool and context decoupling.
- **Service Isolation**: Clean separation between reasoning, retrieval, and action-dispatch layers.

---

## ✨ Features

### 🌊 Adaptive EQ Engine
- **Emotional Arc Analysis**: Tracks user sentiment history to adapt response persona.
- **Sentiment Sparklines**: Visualizes emotional trends in the HR Command Center.
- **Proactive Intervention**: Flags frustrated users for immediate HR check-ins.

### 🌱 Gamified Growth
- **Quest-Based Checklist**: Onboarding tasks are transformed into missions with **XP rewards**.
- **Leveling System**: New hires progress from **Newcomer** to **Champion**.
- **Digital ID Badge**: A premium, CSS-glassmorphic artifact representing official organizational entry.

### 📄 Intelligence Export
- **Full Intel PDF**: Generates comprehensive multi-page dossiers on new hires including sentiment, skill matrices, and integration telemetry.
- **Real-time Theming**: High-fidelity charts (Radar/Line) that automatically adapt to light and dark modes with premium contrast.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
| :--- | :--- |
| **React 18** | UI Framework |
| **Vite** | Build Tool & Dev Server |
| **Tailwind CSS** | Premium "Nex-Cyan" Styling |
| **Framer Motion** | Micro-animations & Terminal Simulation |
| **Recharts** | Data Visualization (Radars & Sparklines) |
| **Zustand** | Global State Management |

### Backend
| Technology | Purpose |
| :--- | :--- |
| **Node.js (Express)** | Scalable REST API |
| **Sequelize ORM** | Type-safe SQL Orchestration |
| **SQLite** | High-performance Persistence |
| **ChromaDB** | High-dimensional Vector VectorDB |
| **Xenova** | Local Feature Extraction |

### AI & Systems
| Technology | Purpose |
| :--- | :--- |
| **Gemini 2.5 Flash** | Core Agentic Intelligence |
| **Resend API** | Intelligence Report Delivery |
| **pdf-parse** | Binary PDF Ingestion |

---

## 📁 Project Structure
```text
Nexus/
├── backend/                    # Node.js Express Backend
│   ├── config/                # DB & Middleware Config
│   ├── data/                  # Persistent store (Learned FAQs, SQLite)
│   ├── knowledge_base/        # Curated Organizational Policies & Guides
│   ├── middleware/            # Auth, Rate Limiting, Error Handling
│   ├── models/                # Sequelize Database Models
│   ├── routes/                # API (Auth, HR, Agent, Integrations)
│   ├── services/              # Logic (RAG, Learning, EQ, Scoring)
│   ├── vectordb/              # ChromaDB Ingestion Scripts
│   └── server.js              # Application Entry Point
├── frontend/                   # React Frontend
│   ├── src/
│   │   ├── components/        # HRDashboard, Onboarding UI
│   │   ├── lib/              # Zustand Store & API wrapper
│   │   └── pages/             # Auth, HR Command Center, Onboarding
│   └── package.json
└── README.md
```

---

## 🤖 AI & ML Architecture

### Model Overview
| Component | Algorithm/Model | Purpose |
| :--- | :--- | :--- |
| **Reasoning** | Gemini 2.5 Flash | Zero-shot Persona Extraction & Intent Logic |
| **Embeddings** | Xenova/all-MiniLM | Multi-format Document Vectorization |
| **Sentiment** | Valence Heuristics | Real-time emotional arc tracking (-1.0 to 1.0) |
| **Skill DNA** | Technical Mapping | Frequency-based competency extraction |
| **Risk Model** | Sentiment Variance | Attrition/Flight Risk prediction (0-100%) |

### Action-Intent Workflow
Nexus utilizes a **Reactive Action Loop**:
1. **Perception**: Gemini analyzes user message for technical progress.
2. **Retrieval**: ChromaDB provides grounded context from internal PDFs.
3. **Reasoning**: The agent determines if a checklist item is "Proven."
4. **Action**: Emissions of `[COMPLETE:id]` trigger database updates & tool provisioning.

---

## 🚀 Installation

### 1. Preparation
Ensure you have Node.js 18+ and a local ChromaDB instance running. (If using Docker, run `docker run -p 8000:8000 chromadb/chroma`).

### 2. Environment Configuration
Create a `.env` file in the `backend/` directory with the following required keys:
```env
# AI & Email Services
GEMINI_API_KEY=your_gemini_api_key
RESEND_API_KEY=your_resend_api_key
HR_EMAIL=hr_team@yourcompany.com

# Security & CORS
JWT_SECRET=your_secure_jwt_secret
CORS_ORIGIN=http://localhost:5173
```

### 3. Customization (Generic Knowledge Base)
Nexus is built as a highly adaptable organizational template. Navigate to `backend/knowledge_base/` and update the markdown files to securely inject your own company name, policies, and GitHub credentials where placeholders exist (e.g., `[Company Name]`, `[HR Manager Name]`).

### 4. Quick Install & Start
```bash
# Install dependencies for both frontend and backend tiers
npm run install-all

# Ingest your custom Knowledge Base (PDFs/MDs) into ChromaDB
cd backend && npm run ingest

# Start the backend API server
cd backend && npm run dev

# In a new terminal, start the frontend UI
cd frontend && npm run dev
```

---

## 🚀 Getting Started

Nexus is designed for a seamless, self-service experience. To begin your journey:

1.  **Join Nexus**: Click on **Join Nexus** on the landing page to create your personal account.
2.  **Choose Your Path**: Select your role as either an **Employee** (to experience the autonomous onboarding journey) or an **HR Manager** (to access the predictive analytics and intelligence command center).
3.  **Authentication**: Once registered, use your email and password to log in and unlock the full power of the Nexus ecosystem.

---

## 📚 API Documentation

### Agent Service
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/agent/chat` | Main interaction with Nexus |
| GET | `/api/agent/sessions` | Retrieve session telemetry |

### HR Intelligence
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/api/hr/sessions` | List all employee intakes |
| POST | `/api/hr/report` | Manually trigger HR Intel Report |

---

## 🛡️ Security & Reliability
- **DDoS & Rate Protection**: Implements robust, IP-based `express-rate-limit` middlewares targeting authentication and global API routes to prevent spam and quota draining.
- **Intelligent API Quota Handling**: Nexus actively monitors Gemini API HTTP 429 exhaustions. It gracefully applies exponential backoff for temporary RPM limits and instantly halts on billing quota exhaustion, providing immediate API feedback instead of infinite loops.
- **CORS Restricted Origin**: Strict whitelisting (configured via `CORS_ORIGIN`) prevents unauthorized cross-origin data access.
- **Hardened Middleware**: Full `helmet.js` HTTP header integration.
- **Auth Integrity**: Bcrypt password hashing & robust JWT session management.
- **Persistence Safety**: Parameterized SQL queries via Sequelize strictly preventing injection attacks.

---

<br />

<div align="center">
  <img src="https://img.shields.io/badge/Designed%20For-Excellence-black?style=for-the-badge" alt="Design" />
  <br />
  <br />
  <h3>Built with ❤️ by Harshal Pednekar</h3>
  <p><i>The Nexus of Innovation and Agentic Intelligence.</i></p>
</div>

---
