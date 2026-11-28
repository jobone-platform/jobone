# 💼 JobOne — Enterprise Recruitment Marketplace & Applicant Tracking System

[![React](https://img.shields.io/badge/React-19.1-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.1-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.1-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-8.x-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![AWS S3](https://img.shields.io/badge/AWS_S3-Presigned_URLs-FF9900?style=flat&logo=amazon-s3&logoColor=white)](https://aws.amazon.com/s3/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-AI_SDK-4285F4?style=flat&logo=google&logoColor=white)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

**JobOne** is a production-grade, double-sided career marketplace and Applicant Tracking System (ATS) engineered to directly connect verified job seekers with corporate employers. It eliminates recruitment agency markups, provides real-time application telemetry, enforces corporate KYC auditing, and leverages AI for resume parsing, candidate scoring, and job requisition drafting.

Designed with a **Gold + Black + White design language**, JobOne features full support for Dark, Light, and System Default themes, as well as cross-platform native compilation via **Tauri 2.x**.

---

## 📑 Table of Contents

- [Core Value Proposition](#-core-value-proposition)
- [Key Features & Modules](#-key-features--modules)
  - [Candidate Module](#-candidate-module)
  - [Employer Module & ATS](#-employer-module--ats)
  - [Admin Governance Console](#-admin-governance-console)
  - [AI & Document Intelligence](#-ai--document-intelligence)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Project Presentation Deliverables](#-project-presentation-deliverables)
- [Project Directory Structure](#-project-directory-structure)
- [Setup & Installation](#-setup--installation)
  - [Prerequisites](#prerequisites)
  - [1. Backend Setup](#1-backend-setup)
  - [2. Frontend Setup](#2-frontend-setup)
- [Running the Application](#-running-the-application)
- [Security & Production Hardening](#-security--production-hardening)
- [Author & Credits](#-author--credits)

---

## 💎 Core Value Proposition

* **Zero Intermediary Commissions:** Eliminates traditional 15%–25% recruitment agency markups with direct corporate hiring channels.
* **Real-Time Application Telemetry:** Eliminates the "black hole" syndrome by providing candidates live tracking across every stage: `Applied` &rarr; `Under Review` &rarr; `Shortlisted` &rarr; `Interview Scheduled` &rarr; `Hired`.
* **Corporate KYC Verification:** Employers must submit verified business documentation (GST, Trade License, PAN, Certificate of Incorporation) before publishing requisitions.
* **Geospatial Discovery:** Location-aware radius search utilizing MongoDB native `2dsphere` indexes and interactive Leaflet GIS maps.
* **Decoupled Cloud File Architecture:** Zero server-memory overhead via AWS S3 direct pre-signed upload and download URLs for CVs, logos, and verification documents.

---

## 🚀 Key Features & Modules

### 🎓 Candidate Module
* **Flexible Authentication:** Secure registration via email OTP (powered by Brevo/Nodemailer) and one-click Google OAuth 2.0 (OIDC ID Token + Access Token support).
* **Job Discovery Engine:** Full-text keyword search, industry sector filters, salary brackets, and location radius search.
* **Application Tracker:** Live dashboard tracing status transitions, recruiter review signals, and formal interview dates.
* **Interactive Resume Builder:** Live ATS-ready CV generation with dynamic sections, direct PDF download, and AI keyword suggestions.
* **Cloud Document Vault:** Secure personal vault for storing identity proofs, academic credentials, and multiple resume versions.
* **Interview Reschedule Requests:** Request interview date adjustments with direct notification workflows back to the employer.

### 🏢 Employer Module & ATS
* **Corporate KYC Onboarding:** Multi-step corporate registration with mandatory document verification to earn the platform-verified badge.
* **AI Job Studio:** Multi-step requisition creation with Google Gemini AI automating summaries, core responsibilities, and screening criteria.
* **Visual Applicant Tracking Pipeline:** Manage candidates across hiring stages (`Applied`, `Reviewed`, `Shortlisted`, `Interviewing`, `Hired`, `Rejected`).
* **Candidate Sourcing by Skills & Location:** Query the talent pool by specific technology keywords and geographic proximity.
* **Hiring Analytics & Team Management:** Track requisition views, applicant velocities, and invite collaborative recruiters to company workspaces.

### 🛡️ Admin Governance Console
* **Executive Operations Console:** Platform-wide KPI telemetry: active users, verified employers, live job requisitions, and application funnels.
* **KYC Document Viewer:** Inspect employer business licenses and tax filings through time-limited, pre-signed AWS S3 view links.
* **Job Moderation Engine:** Review, approve, reject, or disregard public requisitions to prevent spam and duplicate postings.
* **Governance Controls:** Instantly freeze, suspend, or reactivate candidate or employer accounts to enforce platform integrity.
* **Excel Reporting Center:** Generate and export multi-sheet `.xlsx` reports of jobseekers, employers, and applications for offline compliance and reporting.

### 🤖 AI & Document Intelligence
* **Autonomous Resume Parser:** Upload resumes in PDF or DOCX format; Google Gemini AI extracts contact info, skills, experience, and education directly into candidate profiles.
* **Smart Job Recommender:** Suggests top-matching roles with compatibility scores (0–100%) and explanatory reasoning based on profile data.
* **Conversational Career Chatbot:** Live assistant helping candidates discover active jobs, answer portal queries, and filter opportunities.

---

## 🏛️ System Architecture

```
+----------------------------------------------------------------------------------------------------+
|                                         CLIENT LAYER                                               |
|  React 19 SPA (Vite 7) • Tailwind CSS v4 • Dark / Light / Gold Theme Tokens • Tauri 2.x (Desktop) |
+----------------------------------------------------------------------------------------------------+
                                                  │
                                                  ▼ HTTPS / RESTful JSON / Bearer JWT Authorization
+----------------------------------------------------------------------------------------------------+
|                                    SECURITY & INGRESS GATEWAY                                      |
|  Render Reverse Proxy (trust proxy: 1) • Helmet (COOP: same-origin-allow-popups) • Rate Limiter   |
+----------------------------------------------------------------------------------------------------+
                                                  │
                                                  ▼ Asynchronous Express 5 Dispatch
+----------------------------------------------------------------------------------------------------+
|                                     API SERVICE CONTROLLERS                                        |
|  /user (Auth, Profile, Vault)   •   /employer (ATS, Team, KYC)   •   /jobs (Geo, Taxonomies)       |
|  /applications (Lifecycle, ATS) •   /admin (Governance, Reports) •   /ai (Gemini Resume/Jobs)      |
+----------------------------------------------------------------------------------------------------+
                                                  │
                                                  ▼ Data Persistence & Cloud Integrations
+------------------------------------+------------------------------------+--------------------------+
|          MongoDB Atlas             |               AWS S3               |       External APIs      |
|  • Distributed NoSQL Database      |  • Pre-signed direct uploads       |  • Google OAuth 2.0/OIDC |
|  • 2dsphere Geospatial Indexing    |  • Secure time-limited KYC links   |  • Google Gemini AI SDK  |
|  • Compound Indexing & Pipelines   |  • Resumes, CVs, and Company Logos |  • Brevo Transactional   |
+------------------------------------+------------------------------------+--------------------------+
```

---

## 🛠️ Technology Stack

| Layer | Technologies & Packages | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19.1, Vite 7.3, Tailwind CSS v4, Framer Motion, React Router v7, Lucide Icons, Leaflet, Swiper, Axios | High-performance, code-split UI with responsive layout, dark/light theme switching, and interactive maps. |
| **Cross-Platform** | Tauri 2.11 (`@tauri-apps/api`, geolocation, http plugins) | Native desktop (Windows, macOS, Linux) and Android compilation capability. |
| **Backend** | Node.js (ES Modules), Express 5.1, express-async-handler, express-validator | Scalable asynchronous RESTful API architecture with centralized error handling. |
| **Security** | Helmet 8.3, express-rate-limit 8.7, CORS 2.8, Bcrypt 6.0, JWT 9.0 | IP flood protection, COOP popup configuration, stateless token sessions, and password encryption. |
| **Database** | MongoDB Atlas / MongoDB 8.x, Mongoose 8.18 | Flexible NoSQL document database with GeoJSON point queries and aggregation reporting. |
| **Storage** | AWS SDK v3 (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) | Zero-memory-overhead direct pre-signed URL uploads and downloads for media. |
| **AI Integration** | Google Generative AI (`@ai-sdk/google`, `@google/generative-ai`, `ai`) | Generative job descriptions, conversational chatbot, and NLP resume parsing. |
| **Communication** | Brevo (Sendinblue) API, Nodemailer 8.0 | Transactional email delivery for 6-digit cryptographic OTP registration codes. |
| **Documents** | `pdf-parse 2.4`, `mammoth 1.11`, `xlsx 0.18`, `multer 2.1` | In-memory resume text extraction, Word document parsing, and Excel report generation. |
| **Hosting** | Vercel (Frontend CDN), Render (Backend Container Cloud) | Production deployment with reverse proxy header alignment. |

---

## 📊 Project Presentation Deliverables

For presentations, project reviews, or technical discussions, complete presentation materials are included in the repository:

| File | Format | Description |
| :--- | :---: | :--- |
| **[JobOne_Simple_Presentation.pdf](JobOne_Simple_Presentation.pdf)** | PDF | **7-Slide Simplified Presentation** designed specifically for a **5–7 minute talk**. Features high-contrast cards, clean architecture flow, and zero clutter. |
| **[JobOne_Simple_Presentation.pptx](JobOne_Simple_Presentation.pptx)** | PPTX | Fully editable 16:9 widescreen PowerPoint version of the 7-slide simplified presentation. |
| **[JobOne_Project_Presentation.pdf](JobOne_Project_Presentation.pdf)** | PDF | **8-Slide Comprehensive Presentation** with in-depth technical breakdowns and system specifications. |
| **[JobOne_Project_Presentation.pptx](JobOne_Project_Presentation.pptx)** | PPTX | Fully editable 16:9 widescreen PowerPoint version of the comprehensive 8-slide deck. |
| **[documentation/simple_presentation.html](documentation/simple_presentation.html)** | HTML | Source responsive HTML/CSS slide deck with print-to-PDF formatting. |

---

## 📂 Project Directory Structure

```text
jobone/
├── backend/                       # Node.js + Express 5 Backend API
│   ├── src/
│   │   ├── configs/               # MongoDB connection (Mongoose)
│   │   ├── controllers/           # REST Controllers
│   │   │   ├── adminControllers.js        # Governance, KYC audit, Excel exports
│   │   │   ├── aiControllers.js           # Gemini AI resume parsing & job generator
│   │   │   ├── aiChatControllers.js       # Live AI career chatbot
│   │   │   ├── applicationControllers.js  # ATS pipeline & interview scheduler
│   │   │   ├── employerControllers.js     # Corporate registration & candidate search
│   │   │   ├── jobsControllers.js         # Geospatial job search & CRUD
│   │   │   └── userControllers.js         # Candidate auth, profile & document vault
│   │   ├── middleware/            # JWT authorization, rate limiters, error handlers
│   │   ├── models/                # Mongoose schemas (User, Employer, Job, Application)
│   │   ├── routes/                # Express endpoint routers
│   │   ├── utils/                 # Validators, Brevo email dispatcher, token helpers
│   │   └── index.js               # Express application entrypoint
│   └── package.json
│
├── frontend/                      # React 19 + Vite 7 Single Page Application
│   ├── src/
│   │   ├── assets/                # Brand illustrations, video assets
│   │   ├── components/            # Reusable UI components
│   │   │   ├── GoogleAuthButton.jsx       # Theme-matching Google OAuth button
│   │   │   ├── NavBar.jsx                 # Responsive navbar with theme switcher
│   │   │   ├── LocationPicker.jsx         # Leaflet interactive map picker
│   │   │   └── ...                        # Modals, guards, layout containers
│   │   ├── context/               # Protected action & state contexts
│   │   ├── pages/                 # Candidate, Employer & Admin views
│   │   ├── routes/                # Context providers (Theme, Auth, Router)
│   │   ├── App.jsx                # Code-split routing table
│   │   ├── main.jsx               # Client bootstrap & Axios interceptors
│   │   └── index.css              # Centralized Gold/Dark/Light design tokens
│   ├── src-tauri/                 # Tauri 2.x native desktop & Android configuration
│   ├── vite.config.js             # Vite build & proxy settings
│   └── package.json
│
├── documentation/                 # Technical documentation & presentation sources
│   ├── generate_simple_presentation.py    # Automated PDF/PPTX slide builder
│   ├── simple_presentation.html           # 7-slide simplified HTML deck
│   ├── JobOne_Simple_Presentation.pdf     # 7-slide presentation PDF
│   └── JobOne_Simple_Presentation.pptx    # 7-slide presentation PPTX
│
├── JobOne_Simple_Presentation.pdf # Root copy of 5-7 min presentation PDF
├── JobOne_Simple_Presentation.pptx# Root copy of 5-7 min presentation PPTX
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
* **Node.js** (v18.0.0 or higher)
* **MongoDB** instance (MongoDB Atlas cluster or local MongoDB instance)
* **AWS S3 Bucket** with CORS enabled for pre-signed PUT/GET requests
* **Google Cloud Console Project** with OAuth 2.0 Client ID configured
* **Google Gemini API Key** (Google AI Studio)
* **Brevo (Sendinblue) Account** for transactional emails

---

### 1. Backend Setup

1. Open a terminal and navigate to the `backend/` folder:
   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file in the `backend/` directory:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database Connection
   MONGO_URL=mongodb+srv://<username>:<password>@cluster0.mongodb.net/jobone?retryWrites=true&w=majority

   # Authentication & Security
   JWT_SECRET=your_super_secret_jwt_key_here
   GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

   # Generative AI (Google Gemini)
   GEMINI_API_KEY=your_gemini_api_key_here

   # Cloud Storage (AWS S3)
   AWS_BUCKET_NAME=your_s3_bucket_name
   AWS_BUCKET_REGION=your_s3_bucket_region
   AWS_ACCESS_KEY_ID=your_aws_access_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret_key

   # Email Service (Brevo API)
   BREVO_API_KEY=your_brevo_api_key
   EMAIL_USERNAME=your_verified_sender_email@domain.com

   # URLs & CORS
   PUBLIC_BACKEND_URL=http://localhost:5000
   FRONTEND_URL=http://localhost:5173
   ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
   ```

---

### 2. Frontend Setup

1. In a new terminal, navigate to the `frontend/` folder:
   ```bash
   cd frontend
   npm install
   ```

2. Create a `.env` file in the `frontend/` directory:
   ```env
   VITE_BACKEND_URL=http://localhost:5000
   VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
   ```

3. Ensure Google Cloud Console **Authorized JavaScript origins** includes:
   * `http://localhost:5173`
   * `https://your-production-domain.vercel.app`

---

## 🏃 Running the Application

### Start Backend Development Server
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000 with auto-restart on changes
```

### Start Frontend Development Server
```bash
cd frontend
npm run dev
# Client runs on http://localhost:5173
```

### Build for Production
* **Frontend:** `npm --prefix frontend run build` (outputs optimized bundle to `frontend/dist`)
* **Backend:** `npm --prefix backend start` (runs production server with Node.js)

---

## 🔒 Security & Production Hardening

* **Reverse Proxy Trust:** Configured `app.set("trust proxy", 1)` immediately following Express initialization so `express-rate-limit` accurately detects client IPs through Render/AWS load balancers.
* **Popup-Enabled Cross-Origin Opener Policy (COOP):** Configured Helmet with `crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" }` to allow Google OAuth popup communication without browser blocking.
* **Dual-Flow Google OAuth Verification:** Backend validates both 3-part OIDC ID Token JWTs via `OAuth2Client.verifyIdToken()` and OAuth2 access tokens via Google's `userinfo` service, rejecting unverified emails (`email_verified === false`).
* **Cross-Role Collision Prevention:** Strict validation prevents an email registered as a Candidate from creating an Employer account, and vice-versa.
* **Pre-signed AWS S3 URL Architecture:** Heavy files (resumes, KYC documents, brand assets) are uploaded directly from the browser to S3 via temporary pre-signed PUT URLs, eliminating memory exhaustion on the application server.
* **Database Sanitization & Indexing:** MongoDB queries use field-level projection (`select("-password")`) on public and private endpoints; geographic searches use indexed `2dsphere` queries.

---

## 👤 Author & Credits

* **Developer:** **Adarsh Sharma**
* **Project:** JobOne Full-Stack Architecture
* **Repository:** [jobone-platform/jobone](https://github.com/jobone-platform/jobone)
* **License:** [ISC License](LICENSE)

---
*For a quick walkthrough of the project, refer to the [JobOne Simple Presentation (PDF)](JobOne_Simple_Presentation.pdf) or the editable [PowerPoint Presentation (PPTX)](JobOne_Simple_Presentation.pptx).*
