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
- [Architectural Diagrams (ER & DFD)](#-architectural-diagrams-er--dfd)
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

## 📐 Architectural Diagrams (ER & DFD)

The complete enterprise system architecture, database relationships, and multi-tier data flow workflows are fully documented and available in high-resolution (**300 DPI, up to ~8K canvas**) in the [`JobOne_Diagrams/`](JobOne_Diagrams/) folder:

| Diagram File | Resolution | Description |
| :--- | :--- | :--- |
| **[`JobOne_ER_Diagram.png`](JobOne_Diagrams/JobOne_ER_Diagram.png)** | 7770 × 5070 px | Complete MongoDB Mongoose ERD: All 10 collections, PKs, FKs, field types, 2dsphere geo-indexes, compound unique constraints, and cardinalities ($1:1$, $1:N$, $M:N$). |
| **[`JobOne_DFD_Level_0.png`](JobOne_Diagrams/JobOne_DFD_Level_0.png)** | 7170 × 4770 px | DFD Level 0 Context Diagram: System boundary, Candidate, Employer, Admin, Google OAuth 2.0, Brevo/Nodemailer, AWS S3, and Gemini AI interactions. |
| **[`JobOne_DFD_Level_1.png`](JobOne_Diagrams/JobOne_DFD_Level_1.png)** | 7770 × 5070 px | DFD Level 1 System Process Diagram: 8 decomposed core processes (`1.0`–`8.0`), 9 MongoDB data stores (`D1`–`D9`), and internal information pipelines. |
| **[`JobOne_DFD_Level_2.png`](JobOne_Diagrams/JobOne_DFD_Level_2.png)** | 7770 × 5070 px | DFD Level 2 Master Workflow: Comprehensive overview integrating Auth Staging, ATS Application Pipeline, and Job Requisition Moderation. |
| **[`JobOne_DFD_Authentication_Workflow.png`](JobOne_Diagrams/JobOne_DFD_Authentication_Workflow.png)** | 7170 × 4470 px | DFD Level 2 Detailed Workflow A: Staged pre-registration (`PendingRegistration` TTL index), bcrypt-hashed OTP delivery, dual-token Google OAuth, and JWT issuance. |
| **[`JobOne_DFD_Job_Application_Workflow.png`](JobOne_Diagrams/JobOne_DFD_Job_Application_Workflow.png)** | 7170 × 4470 px | DFD Level 2 Detailed Workflow B: Geospatial discovery, duplicate application guard, recruiter ATS pipeline review, S3 presigned resume access, and reschedule requests. |
| **[`JobOne_DFD_Job_Posting_Workflow.png`](JobOne_Diagrams/JobOne_DFD_Job_Posting_Workflow.png)** | 7170 × 4470 px | DFD Level 2 Detailed Workflow C: Corporate KYC gating, Gemini AI job specification generator, 24 industry taxonomy validation, GeoJSON Point encoding, and Admin audit queues. |
| **[`JobOne_Diagram_Notes.md`](JobOne_Diagrams/JobOne_Diagram_Notes.md)** | Technical Spec | In-depth architectural companion guide detailing entity models, attributes, relationships, DFD processes, and security protocols. |

---

## 📂 Project Directory Structure

```text
jobone/
├── JobOne_Diagrams/                       # High-resolution architectural ER & DFD diagrams (300 DPI)
│   ├── JobOne_DFD_Authentication_Workflow.png # Level 2 DFD: Staged pre-registration & OTP auth workflow
│   ├── JobOne_DFD_Job_Application_Workflow.png# Level 2 DFD: Geospatial discovery & ATS candidate pipeline
│   ├── JobOne_DFD_Job_Posting_Workflow.png    # Level 2 DFD: KYC gating, AI job drafting & admin audit
│   ├── JobOne_DFD_Level_0.png             # Level 0 Context Diagram: System boundary & external cloud entities
│   ├── JobOne_DFD_Level_1.png             # Level 1 System Process Diagram: 8 core processes & 9 data stores
│   ├── JobOne_DFD_Level_2.png             # Level 2 Master Workflow: 3-tier combined workflow dashboard
│   ├── JobOne_Diagram_Notes.md            # Comprehensive architectural documentation & schema specification
│   └── JobOne_ER_Diagram.png              # Complete Entity-Relationship Diagram: All 10 MongoDB collections
│
├── backend/                               # Node.js + Express 5 Backend REST API
│   ├── .env                               # Local environment variables
│   ├── .env.example                       # Environment variable templates
│   ├── .gitignore                         # Backend git ignore rules
│   ├── BackendReadme.md                   # Backend architecture documentation
│   ├── package.json                       # Backend scripts & dependency manifests (Express 5, Mongoose 8)
│   ├── package-lock.json
│   └── src/
│       ├── check_user.js                  # Database diagnostic & user verification utility
│       ├── index.js                       # Express app entrypoint, reverse proxy trust & Helmet COOP config
│       ├── migrate_taxonomy.js            # Automated migration script for 24 industry taxonomies
│       ├── seed.js                        # Database seeder for industries, categories & initial data
│       ├── unfreeze_user.js               # Administrative utility to unfreeze accounts
│       ├── configs/
│       │   └── db.js                      # MongoDB Atlas Mongoose connection pool
│       ├── constants/
│       │   └── taxonomy.js                # Official 24-industry taxonomy & sector classification constants
│       ├── controllers/                   # RESTful API business logic controllers
│       │   ├── adminControllers.js        # Governance, KYC document review, account freeze & Excel export
│       │   ├── aiChatControllers.js       # Real-time Gemini AI career assistant & chat handler
│       │   ├── aiControllers.js           # Gemini AI resume parsing, job description generation & match scoring
│       │   ├── applicationControllers.js  # ATS pipeline, status transitions & interview reschedule handler
│       │   ├── contactControllers.js      # Public feedback, inquiry collection & admin resolution
│       │   ├── employerControllers.js     # Recruiter onboarding, corporate profile & candidate skill search
│       │   ├── imageControllers.js        # File and media asset stream controller
│       │   ├── jobsControllers.js         # Geospatial $nearSphere radius queries, job CRUD & applicant metrics
│       │   └── userControllers.js         # Candidate auth, dual-flow Google OAuth, profile & S3 document vault
│       ├── middleware/                    # HTTP middleware & security interceptors
│       │   ├── auditlogger.js             # User action telemetry & audit trail logger
│       │   ├── authorization.js           # JWT Bearer token authentication & candidate/admin role validation
│       │   ├── constants.js               # Middleware constants & status codes
│       │   ├── employercheck.js           # Employer authentication, KYC verification & freeze guards
│       │   ├── errorhandler.js            # Centralized asynchronous error handler & HTTP status mapper
│       │   └── rateLimiter.js             # express-rate-limit definitions (auth, OTP resend/verify, AI chat)
│       ├── models/                        # Mongoose schemas & MongoDB database collections
│       │   ├── activity.js                # User telemetry & audit event schema (Activity)
│       │   ├── admin.js                   # Platform governance RBAC schema (Admin: superAdmin, employerAdmin, jobseekerAdmin)
│       │   ├── applications.js            # ATS job application schema with unique compound index (Application)
│       │   ├── contacted.js               # Inquiries, feedback & bug report schema (Contact)
│       │   ├── employer.js                # Corporate & individual recruiter KYC profile schema (Employer)
│       │   ├── jobs.js                    # Job requisition schema with 2dsphere location index (Job)
│       │   ├── pendingRegistration.js     # Pre-verification staging schema with 600s TTL index (PendingRegistration)
│       │   ├── userVerification.js        # Candidate OTP verification & password reset tokens (UserOTP)
│       │   ├── users.js                   # Candidate profile, skills, education, experience & S3 document vault (User)
│       │   └── verification.js            # Employer OTP verification & password reset tokens (OTP)
│       ├── routes/                        # Express route routers
│       │   ├── adminRoutes.js             # /admin - Moderation, KYC review, user freeze & Excel data exports
│       │   ├── aiRoutes.js                # /ai - Resume parser, job generator, recommendation & chatbot
│       │   ├── applicationRoutes.js       # /applications - Application submission, ATS status & rescheduling
│       │   ├── contactRoutes.js           # /contact - Inquiries and feedback submission endpoints
│       │   ├── employerRoutes.js          # /employer - Recruiter auth, corporate profile, KYC & candidate search
│       │   ├── imageRoutes.js             # /image - Media streaming and delivery endpoints
│       │   ├── jobsRoutes.js              # /jobs - Geospatial search, taxonomy counts, CRUD & applicant lists
│       │   └── userRoutes.js              # /user - Candidate auth, OTP verification, profile & S3 presigned URLs
│       └── utils/                         # Helper utilities & background dispatchers
│           ├── activitytrigger.js         # Async activity logger trigger
│           ├── emailVerification.js       # HTML email generator for 6-digit cryptographic OTPs
│           ├── sendEmail.js               # Brevo (Sendinblue) API & SMTP email transmission utility
│           └── validators.js              # express-validator request rules & validation chains
│
├── frontend/                              # React 19 + Vite 7 Single Page Application & Tauri Client
│   ├── .env                               # Local frontend environment variables
│   ├── .env.example                       # Frontend environment template
│   ├── .gitignore                         # Frontend git ignore rules
│   ├── eslint.config.js                   # ESLint configuration
│   ├── FrontendReadme.md                  # Frontend development documentation
│   ├── index.html                         # HTML5 root template with preconnect Google font hints
│   ├── jobone-release.keystore            # Android release signing keystore
│   ├── package.json                       # Frontend dependencies (React 19, Tailwind v4, Framer Motion)
│   ├── package-lock.json
│   ├── README.md                          # Frontend component overview
│   ├── vercel.json                        # Vercel deployment & SPA routing rewrites
│   ├── vite.config.js                     # Vite 7 build configuration, proxy rules & Tailwind plugin
│   ├── public/                            # Static web assets
│   │   ├── JobOneLogo.png                 # Official brand logo
│   │   ├── robots.txt                     # Search engine crawler policies
│   │   ├── video.mp4                      # Hero background presentation video
│   │   └── vite.svg
│   ├── src/                               # Application source code
│   │   ├── App.css                        # Global layout overrides & typography rules
│   │   ├── App.jsx                        # Code-split routing table & protected route wrappers
│   │   ├── index.css                      # Centralized design tokens (Gold, Dark & Light theme CSS variables)
│   │   ├── main.jsx                       # Client bootstrap, Axios interceptors & GoogleOAuthProvider
│   │   ├── assets/                        # Illustrations, videos & visual media
│   │   │   ├── backgroundImage.png
│   │   │   ├── herovideo.mp4
│   │   │   ├── jobs-png-image.jpg
│   │   │   ├── login.jpg
│   │   │   ├── register.jpg
│   │   │   └── skyscrapers.jpg
│   │   ├── components/                    # Modular, reusable UI components
│   │   │   ├── admin/                     # Enterprise Admin Console components
│   │   │   │   ├── AdminActivityFeed.jsx          # Live administrative telemetry stream
│   │   │   │   ├── AdminActivityWorkspace.jsx     # Full audit workspace & activity inspector
│   │   │   │   ├── AdminAnalyticsView.jsx         # System-wide metrics, growth rates & KPI trends
│   │   │   │   ├── AdminAuditDetailDrawer.jsx     # Side drawer for deep audit record inspection
│   │   │   │   ├── AdminAuditLogsView.jsx         # Searchable, filterable security audit log
│   │   │   │   ├── AdminChartPanel.jsx            # Interactive charts for registration & jobs analytics
│   │   │   │   ├── AdminCommandPalette.jsx        # Quick-access command palette (Ctrl+K)
│   │   │   │   ├── AdminConfirmDialog.jsx         # Modal for destructive actions (freeze/reject)
│   │   │   │   ├── AdminDataTable.jsx             # High-density data table with sorting & pagination
│   │   │   │   ├── AdminEmployerDetailDrawer.jsx  # Side drawer for employer KYC document audit
│   │   │   │   ├── AdminExportCentre.jsx          # Multi-collection Excel (.xlsx) export center
│   │   │   │   ├── AdminJobDetailDrawer.jsx       # Side drawer for job moderation & approval
│   │   │   │   ├── AdminKPISection.jsx            # Executive overview KPI summary grid
│   │   │   │   ├── AdminLayout.jsx                # Responsive admin frame (sidebar + topbar + outlet)
│   │   │   │   ├── AdminLogoutModal.jsx           # Secure administrative session termination modal
│   │   │   │   ├── AdminNotificationsModal.jsx    # Real-time admin system alerts modal
│   │   │   │   ├── AdminNotificationsView.jsx     # Full notifications history & resolution panel
│   │   │   │   ├── AdminSettingsModal.jsx         # Quick-launch platform preferences modal
│   │   │   │   ├── AdminSettingsView.jsx          # Platform configuration & RBAC role manager
│   │   │   │   ├── AdminSidebar.jsx               # Dark/Gold enterprise navigation sidebar
│   │   │   │   ├── AdminStatCard.jsx              # Micro-metric stat card with trend indicator
│   │   │   │   ├── AdminTopbar.jsx                # Global search, profile badge & quick actions
│   │   │   │   ├── AdminUserDetailDrawer.jsx      # Candidate profile & credential document inspector
│   │   │   │   ├── KPIWidgetCard.jsx              # Expandable executive KPI card
│   │   │   │   ├── KPIWidgetExpandedModal.jsx     # Modal displaying detailed metric charts
│   │   │   │   └── KPIWidgetSparkline.jsx         # SVG sparkline component for real-time rates
│   │   │   ├── candidate/                 # Candidate Portal components
│   │   │   │   ├── CandidateLayout.jsx            # Candidate workspace layout wrapper
│   │   │   │   ├── CandidateLogoutModal.jsx       # Candidate logout confirmation modal
│   │   │   │   ├── CandidateSidebar.jsx           # Candidate portal navigation menu
│   │   │   │   ├── CandidateTopbar.jsx            # Candidate header bar with notifications
│   │   │   │   ├── SavedJobsDrawer.jsx            # Slide-out drawer for bookmarked jobs
│   │   │   │   └── resume/                        # Advanced Interactive Resume Builder suite
│   │   │   │       ├── ResumeATSAnalyzerModal.jsx     # Gemini AI-powered ATS resume score inspector
│   │   │   │       ├── ResumeConstants.js             # Initial state, section types & sample presets
│   │   │   │       ├── ResumeEditorPanel.jsx          # Multi-section dynamic form editor panel
│   │   │   │       ├── ResumeJobMatcherModal.jsx      # Match analysis comparing CV against target job
│   │   │   │       ├── ResumePreviewEngine.jsx        # Real-time multi-template resume preview engine
│   │   │   │       ├── ResumeSyncModal.jsx            # Auto-fill profile from parsed resume data
│   │   │   │       ├── ResumeTemplates.jsx            # Professional, Modern & Creative CV layout templates
│   │   │   │       └── ResumeWorkspaceToolbar.jsx     # Resume export, zoom & action controls
│   │   │   ├── employer/                  # Employer ATS Portal components
│   │   │   │   ├── EmployerLayout.jsx             # Recruiter workspace layout with navigation
│   │   │   │   ├── EmployerLogoutModal.jsx        # Employer logout confirmation modal
│   │   │   │   ├── EmployerSidebar.jsx            # Corporate ATS portal sidebar
│   │   │   │   └── EmployerTopbar.jsx             # Recruiter header bar with quick job creation
│   │   │   ├── employer-home/             # Employer public marketing sections
│   │   │   │   ├── EmployerBenefits.jsx           # Zero-commission & direct hiring value propositions
│   │   │   │   ├── EmployerCTA.jsx                # Employer call-to-action banner
│   │   │   │   ├── EmployerFeatures.jsx           # ATS, candidate search & automated screening features
│   │   │   │   ├── EmployerHero.jsx               # Recruiter landing hero with metric counters
│   │   │   │   └── EmployerWorkflow.jsx           # Step-by-step employer hiring process guide
│   │   │   ├── home/                      # Public Candidate marketing sections
│   │   │   │   ├── BrowseByLocation.jsx           # Top cities & regional employment hub links
│   │   │   │   ├── CandidateBenefits.jsx          # Verified employers & zero-fee guarantees
│   │   │   │   ├── CandidateCTA.jsx               # Candidate registration banner
│   │   │   │   ├── CandidateHero.jsx              # Public candidate hero with search bar
│   │   │   │   ├── CandidatePlatformTools.jsx     # Resume builder & salary insights tool highlights
│   │   │   │   ├── HeroStatusPanel.jsx            # Live dynamic platform counter panel
│   │   │   │   ├── UniversalCTA.jsx               # Dual-persona candidate/employer CTA
│   │   │   │   ├── UniversalHero.jsx              # Universal adaptive landing hero
│   │   │   │   ├── UniversalPlatformTools.jsx     # Interactive platform feature cards
│   │   │   │   └── VerifiedEmployersShowcase.jsx  # Verified enterprise corporate logo showcase
│   │   │   ├── shared/                    # Cross-cutting landing & layout sections
│   │   │   │   ├── AudienceStatsBar.jsx           # Real-time talent & job posting metric bar
│   │   │   │   ├── FeatureGrid.jsx                # Grid highlight of platform capabilities
│   │   │   │   ├── HeroBackgroundVideo.jsx        # Full-bleed responsive video player with fallback
│   │   │   │   └── SectionHeader.jsx              # Standardized gold-accented section headers
│   │   │   ├── ui/                        # Reusable foundational design system atoms
│   │   │   │   ├── ConfirmDialog.jsx              # Confirmation modal with danger & gold accents
│   │   │   │   ├── Container.jsx                  # Standard responsive page container
│   │   │   │   ├── Drawer.jsx                     # Animated slide-in side drawer
│   │   │   │   ├── IconButton.jsx                 # Accessible icon button with tooltips
│   │   │   │   ├── index.js                       # UI component barrel exports
│   │   │   │   ├── Modal.jsx                      # Accessible modal dialog with backdrop blur
│   │   │   │   ├── Pagination.jsx                 # Accessible pagination controls
│   │   │   │   ├── SearchField.jsx                # Styled search input with debouncing & icons
│   │   │   │   ├── SectionHeading.jsx             # Typography component for section titles
│   │   │   │   ├── Skeleton.jsx                   # Shimmer loading skeleton placeholders
│   │   │   │   └── Tabs.jsx                       # Tab switcher with active gold indicators
│   │   │   ├── AdminProtectedRoute.jsx    # Route guard enforcing active admin authentication
│   │   │   ├── ApplicationDetailsModal.jsx# Recruiter modal inspecting full applicant resume & answers
│   │   │   ├── ApplyModal.jsx             # Quick-apply modal with screening questions
│   │   │   ├── AuthLayout.jsx             # Split-screen responsive layout for login/signup pages
│   │   │   ├── BackgroundJoin.jsx         # Decorative background mesh
│   │   │   ├── ChatWidgets.jsx            # Floating Gemini AI conversational assistant widget
│   │   │   ├── CompanyCard.jsx            # Public employer card with hiring status & job count
│   │   │   ├── CompanyDisplay.jsx         # Grid display of top hiring companies
│   │   │   ├── CourseSuggestionsDropdown.jsx # Predictive course & degree selector
│   │   │   ├── CTA.jsx                    # Standard call-to-action block
│   │   │   ├── ElasticTitleDropdown.jsx   # Dynamic autocomplete for job titles & roles
│   │   │   ├── EmployerProtectedRoute.jsx # Route guard enforcing active employer JWT session
│   │   │   ├── FeaturedJobs.jsx           # Curated list of high-priority job openings
│   │   │   ├── Footer.jsx                 # Global multi-column responsive footer
│   │   │   ├── GlobalNotificationPopup.jsx# Toast notification system
│   │   │   ├── GoogleAuthButton.jsx       # Theme-matching Google OAuth button (Dark/Light/Default)
│   │   │   ├── Hero.jsx                   # Core landing hero
│   │   │   ├── JobCategories.jsx          # Grid of 24 industry categories with live job counts
│   │   │   ├── JobConfirmModal.jsx        # Confirmation modal before job publishing
│   │   │   ├── JobDetailsModal.jsx        # Quick-preview modal for job details
│   │   │   ├── JobPreviewCard.jsx         # Modern card for job cards across search & feeds
│   │   │   ├── JobsAroundMe.jsx           # Location-aware job recommendations within radius
│   │   │   ├── LanguageSuggestionsDropdown.jsx# Autocomplete dropdown for spoken/written languages
│   │   │   ├── LiveTicker.jsx             # Rolling ticker displaying live platform hires
│   │   │   ├── LocationPicker.jsx         # Interactive Leaflet map with reverse geocoding
│   │   │   ├── LogoJobOne.jsx             # Scalable vector logo component
│   │   │   ├── MobileBottomNav.jsx        # Mobile bottom navigation bar with active highlights
│   │   │   ├── MobileHeroBg.jsx           # Optimized background rendering for mobile devices
│   │   │   ├── NavBar.jsx                 # Global responsive navbar with theme toggle & auth state
│   │   │   ├── NetworkBackground.jsx      # Canvas animated particle background
│   │   │   ├── ProcessBento.jsx           # Bento-grid visual guide of JobOne workflow
│   │   │   ├── ProtectedActionToast.jsx   # Warning toast when unauthenticated users click actions
│   │   │   ├── ProtectedAuthModal.jsx     # Modal prompting unauthenticated users to Sign In
│   │   │   ├── ProtectedRoute.jsx         # Route guard for candidate-only pages
│   │   │   ├── RecommendedJobs.jsx        # Gemini AI-matched recommendations based on skills
│   │   │   ├── RoleMismatchModal.jsx      # Guard modal when user attempts cross-role action
│   │   │   ├── SkillSuggestionsDropdown.jsx# Predictive autocomplete for technical & soft skills
│   │   │   ├── Testimonials.jsx           # User reviews and hiring partner testimonials
│   │   │   └── VideoSection.jsx           # Video player section showcasing platform highlights
│   │   ├── config/
│   │   │   └── api.js                     # Centralized Axios base URL configuration & endpoints
│   │   ├── constants/
│   │   │   └── taxonomy.js                # Frontend mirror of 24 official industry taxonomies
│   │   ├── context/
│   │   │   └── ProtectedActionContext.jsx # Interceptor context enforcing auth for protected actions
│   │   ├── data/
│   │   │   └── skillsByTitle.js           # Comprehensive dictionary mapping job titles to skills
│   │   ├── pages/                         # Application route view components
│   │   │   ├── candidate/                 # Candidate-specific views
│   │   │   │   ├── CandidateCompanies.jsx     # Directory of hiring companies for logged-in users
│   │   │   │   └── CandidateJobs.jsx          # Job search & filtering workspace for candidates
│   │   │   ├── About.jsx                  # About JobOne, mission, leadership & vision
│   │   │   ├── AdminDashboard.jsx         # Unified Admin console (Executive overview & tabs)
│   │   │   ├── AdminJobseekerView.jsx     # Admin detailed inspector for individual candidate
│   │   │   ├── AdminLogin.jsx             # Secure administrative login portal
│   │   │   ├── ApplicantDetails.jsx       # Recruiter deep-dive into applicant profile & answers
│   │   │   ├── Applicants.jsx             # Candidate list for a specific employer job
│   │   │   ├── ApplyPage.jsx              # Dedicated application submission page with screening
│   │   │   ├── CompanyProfile.jsx         # Public corporate profile with active job listings
│   │   │   ├── Contact.jsx                # Contact us form, bug reporting & customer inquiries
│   │   │   ├── CreateJob.jsx              # Multi-step job posting wizard with Gemini AI assistant
│   │   │   ├── EditJob1.jsx               # Job requisition edit & update form
│   │   │   ├── EditProfile.jsx            # Candidate profile editor (skills, bio, links)
│   │   │   ├── EditProfile2.jsx           # Candidate profile editor (work experience & projects)
│   │   │   ├── EmployerAdminView.jsx      # Admin detailed inspector for employer KYC & jobs
│   │   │   ├── EmployerAnalytics.jsx      # Recruiter analytics (views, applications, hiring funnel)
│   │   │   ├── EmployerCandidateSearch.jsx# Recruiter talent discovery tool with skill filtering
│   │   │   ├── EmployerDashboard.jsx      # Recruiter command center with ATS status counters
│   │   │   ├── EmployerDOC.css            # Styles for employer KYC document uploads
│   │   │   ├── EmployerDOC.jsx            # Employer KYC document manager (GST, PAN, Trade License)
│   │   │   ├── EmployerEditProfile.jsx    # Corporate profile editor (branding, overview, website)
│   │   │   ├── EmployerEditProfile2.jsx   # Corporate address, office coordinates & map picker
│   │   │   ├── EmployerInterviews.jsx     # Recruiter interview calendar & rescheduling manager
│   │   │   ├── EmployerJobDetails.jsx     # Recruiter view of posted job details & metrics
│   │   │   ├── EmployerMyCandidates.jsx   # Recruiter unified talent pipeline & candidate CRM
│   │   │   ├── EmployerOTP.jsx            # Employer 6-digit email OTP verification page
│   │   │   ├── EmployerProfile.jsx        # Recruiter preview of own public corporate profile
│   │   │   ├── EmployerRegister.jsx       # Employer corporate registration form
│   │   │   ├── EmployerRegisterOption.jsx # Selection between Company and Individual Recruiter
│   │   │   ├── EmployerTeam.jsx           # Recruiter team members & collaborator management
│   │   │   ├── EmployersHome.jsx          # Public landing page tailored for employers
│   │   │   ├── ExploreCompanies.jsx       # Public directory of verified hiring companies
│   │   │   ├── ForgotPassword.jsx         # Multi-role password reset request page
│   │   │   ├── Home.jsx                   # Main public landing page (Candidate & Employer tabs)
│   │   │   ├── JobAdminView.jsx           # Admin detailed inspection & moderation view of job
│   │   │   ├── JobApplicants.jsx          # Recruiter applicant tracking view for a specific job
│   │   │   ├── Jobs.jsx                   # Public job search & discovery page
│   │   │   ├── JobseekerDOC.jsx           # Candidate credential & document vault (S3 uploads)
│   │   │   ├── Login.jsx                  # Unified login portal (Candidate & Employer tabs)
│   │   │   ├── MyApplications.jsx         # Candidate live application tracking telemetry dashboard
│   │   │   ├── NotFound.jsx               # 404 error page with navigation shortcuts
│   │   │   ├── Profile.jsx                # Candidate comprehensive profile preview
│   │   │   ├── PublicProfile.jsx          # Shareable public profile link for candidate
│   │   │   ├── RecommendedJobs.jsx        # Candidate AI-recommended jobs feed
│   │   │   ├── Register.jsx               # Registration portal chooser
│   │   │   ├── ResumeBuilder.jsx          # Full-screen interactive resume builder & ATS previewer
│   │   │   ├── Services.jsx               # Platform services & premium recruitment features
│   │   │   ├── TestLocation.jsx           # Development harness for geolocation testing
│   │   │   ├── UserDashboard.jsx          # Candidate command center with stats & saved jobs
│   │   │   ├── UserOTP.jsx                # Candidate 6-digit email OTP verification page
│   │   │   └── UserRegister.jsx           # Candidate registration form
│   │   ├── routes/                        # State management & authentication context providers
│   │   │   ├── AuthContext.jsx            # User authentication state & token persistence
│   │   │   ├── AuthHome.jsx               # Authenticated home routing resolver
│   │   │   └── Context.jsx                # Global AppContext (Theme switcher, Auth state & tokens)
│   │   ├── userdashboard/                 # Candidate dashboard sub-components
│   │   │   ├── FeaturedJobs.jsx           # Dashboard featured jobs slider
│   │   │   ├── Hero.jsx                   # Dashboard personalized greeting hero
│   │   │   ├── HeroRain.scss              # Visual styling for dashboard particle animations
│   │   │   └── JobCategories.jsx          # Quick-filter category carousel
│   │   └── utils/                         # Client utility libraries
│   │       ├── apiCache.js                # In-memory and session storage API response caching
│   │       └── pendingActionHandler.js    # Resumes interrupted actions post-authentication
│   └── src-tauri/                         # Tauri 2.x cross-platform native compilation harness
│       ├── .gitignore
│       ├── 2                              # Tauri build flag
│       ├── build.rs                       # Rust build script
│       ├── Cargo.lock
│       ├── Cargo.toml                     # Rust package manifest & Tauri v2 dependencies
│       ├── tauri.conf.json                # App window, bundle identifier & permission config
│       ├── capabilities/
│       │   └── default.json               # Tauri v2 security capabilities (network, geolocation)
│       ├── icons/                         # Multi-resolution icons for Windows, macOS, Linux, Android
│       ├── src/
│       │   ├── lib.rs                     # Tauri plugin initialization & entry handler
│       │   └── main.rs                    # Native binary entrypoint
│       └── gen/android/                   # Android Studio native harness (Gradle, Kotlin, Manifest)
│
├── environmentDetails.md                  # Comprehensive environment & credentials audit documentation
└── README.md                              # Primary project documentation & architecture guide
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
*For detailed architectural specifications, database schemas, and data flow models, refer to the high-resolution diagrams and technical companion in the [`JobOne_Diagrams/`](JobOne_Diagrams/) directory.*
