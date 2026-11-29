# JobOne Architecture & Data Flow Documentation
## Comprehensive Technical Guide to ERD & Data Flow Diagrams (DFD Levels 0, 1 & 2)

**Author:** Adarsh Sharma  
**Platform:** JobOne Recruitment Marketplace & Applicant Tracking System (ATS)  
**Deliverable Directory:** [`JobOne_Diagrams/`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams)  
**Generated Diagrams:**
1. [`JobOne_ER_Diagram.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_ER_Diagram.png) (7770 × 5070 px, ~8K 300 DPI)
2. [`JobOne_DFD_Level_0.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Level_0.png) (7170 × 4770 px, ~7K 300 DPI)
3. [`JobOne_DFD_Level_1.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Level_1.png) (7770 × 5070 px, ~8K 300 DPI)
4. [`JobOne_DFD_Level_2.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Level_2.png) (7770 × 5070 px, ~8K 300 DPI)
5. [`JobOne_DFD_Authentication_Workflow.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Authentication_Workflow.png) (7170 × 4470 px, ~7K 300 DPI)
6. [`JobOne_DFD_Job_Application_Workflow.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Job_Application_Workflow.png) (7170 × 4470 px, ~7K 300 DPI)
7. [`JobOne_DFD_Job_Posting_Workflow.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Job_Posting_Workflow.png) (7170 × 4470 px, ~7K 300 DPI)

---

## 1. Entity-Relationship Diagram (ERD) Specification

The Entity-Relationship Diagram represents the actual MongoDB schemas defined using the **Mongoose ODM** in the `backend/src/models/` directory.

### 1.1 Database Collections & Entities

| Entity / Collection | Primary Key | Key Indexes | Purpose & Implemented Attributes |
| :--- | :--- | :--- | :--- |
| **`User`** (`users`) | `_id` (`ObjectId`) | `email: 1` (Unique)<br>`phone: 1` (Sparse)<br>`skills: 1`<br>`createdAt: -1` | Represents candidate jobseekers. Contains core credentials, profile arrays (`portfolioLinks`, `experience`, `projects`, `education`, `certifications`, `volunteering`), AI-parsed resume data (`resumeData`), S3 object key (`resumeFileKey`), KYC credential documents (10th/12th/UG marksheets, Aadhar, PAN, salary slips), `savedJobs` array, `appliedJobs` array, `employeeratings`, and moderation flags (`isVerified`, `isFrozen`, `isProfileComplete`). |
| **`Employer`** (`employers`) | `_id` (`ObjectId`) | `email: 1` (Unique)<br>`phone: 1` (Sparse)<br>`isApproved: 1, isFrozen: 1`<br>`createdAt: -1` | Represents corporate companies and individual recruiters. Contains business registration details (`natureOfBusiness`, `companyName`, `companyWebsite`), office location GeoJSON Point (`officeLocation`), S3 KYC document keys (`aadharCard`, `panCard`, `gstForm`, `tradeLicense`), approval state (`isApproved`: `pending`/`approved`/`rejected`), `createdJobs` array, and candidate feedback (`ratingsReceived`). |
| **`Job`** (`jobs`) | `_id` (`ObjectId`) | `location: "2dsphere"`<br>`status: 1, postedAt: -1`<br>`postedBy: 1, status: 1`<br>`industry: 1, status: 1` | Represents job requisitions. Structured under 24 standardized industry taxonomies (`industry`, `department`, `subdomain`), flexible compensation (`salaryMin`, `salaryMax`, `salaryCurrency`, `salaryFrequency`), shift definitions (`shifts`), work mode (`Work from home`, `Work from office`, `Work from field`), screening questions (`screeningQuestions`), requested document tags, and life-cycle state (`status`: `pending_approval`/`active`/`inactive`/`closed`/`rejected`). |
| **`Application`** (`applications`) | `_id` (`ObjectId`) | `{ job_id: 1, appliedBy: 1 }` (Unique Compound)<br>`job_id: 1, appliedAt: -1`<br>`appliedBy: 1, appliedAt: -1`<br>`jobHost: 1, appliedAt: -1` | Manages candidate applications in the ATS pipeline. Enforces strict zero-duplicate submission at database level. Tracks applicant screening answers, ATS stage (`status`: `applied`, `shortlisted`, `Interview Scheduled`, `Interview Conducted`, `Assignment Scheduled`, `hired`, `NCTT`), candidate read state (`applicantHasSeen`), virtual meeting links, employer feedback messages, and interview rescheduling protocols (`rescheduleRequest`). |
| **`Admin`** (`admins`) | `_id` (`ObjectId`) | `email: 1` (Unique) | Internal platform operations team with strict database-level Role-Based Access Control (`role`: `superAdmin`, `employerAdmin`, `jobseekerAdmin`). Pre-hashes passwords with bcrypt before saving. |
| **`PendingRegistration`** (`pendingregistrations`) | `_id` (`ObjectId`) | `{ email: 1, role: 1 }`<br>`createdAt: 1` (TTL 600s) | Pre-verification staging collection. Temporarily holds unverified candidate and employer registrations. Contains pre-hashed password and bcrypt-hashed 6-digit OTP. Automatically self-destructs after 10 minutes via MongoDB TTL index. |
| **`UserOTP`** (`userotps`) | `_id` (`ObjectId`) | `userId: 1`<br>`createdAt: 1` (TTL 600s) | Candidate OTP tokens for password reset and email verification workflows. Enforces 10-minute automatic expiration. |
| **`OTP`** (`otps`) | `_id` (`ObjectId`) | `employerId: 1`<br>`createdAt: 1` (TTL 600s) | Employer OTP tokens for corporate verification and password recovery. Enforces 10-minute automatic expiration. |
| **`Activity`** (`activities`) | `_id` (`ObjectId`) | `userId: 1`<br>`timestamp: 1` | Audit log telemetry tracking user actions (`apply`, `message`, `viewProfile`, `login`) against target resources for security analytics and platform telemetry. |
| **`Contact`** (`contacts`) | `_id` (`ObjectId`) | `createdAt: -1`<br>`isRead: 1` | Public and user inquiries, feedback, bug complaints, and suggestions routed to the Admin security console. |

---

### 1.2 Entity Relationships & Cardinalities

1. **`Employer` $\to$ `Job` ($1 : N$):**
   - An employer publishes one or more job openings.
   - Reflected via `Job.postedBy` referencing `Employer._id` and cross-referenced in `Employer.createdJobs` array.
2. **`Job` $\to$ `Application` ($1 : N$):**
   - A job requisition receives zero or many candidate applications.
   - Reflected via `Application.job_id` referencing `Job._id`.
3. **`User` (Candidate) $\to$ `Application` ($1 : N$):**
   - A candidate applies to multiple distinct job positions.
   - Reflected via `Application.appliedBy` referencing `User._id`.
   - Prevented from applying twice to the same job by compound unique index `{ job_id: 1, appliedBy: 1 }`.
4. **`Employer` $\to$ `Application` ($1 : N$):**
   - An employer oversees all incoming candidate applications for their posted jobs.
   - Reflected via `Application.jobHost` referencing `Employer._id`.
5. **`User` $\leftrightarrow$ `Job` ($M : N$):**
   - Candidates bookmark many jobs (`User.savedJobs`) and apply to many jobs (`User.appliedJobs`).
   - Jobs store applicant references (`Job.applicants`).
6. **`User` $\to$ `UserOTP` ($1 : N$) & `Employer` $\to$ `OTP` ($1 : N$):**
   - Temporary one-time password verification tokens linked to the user or employer during password recovery.
7. **`User` $\to$ `Activity` ($1 : N$):**
   - User actions generate audit telemetry events referenced via `Activity.userId`.
8. **`User` $\to$ `Contact` ($0..1 : N$):**
   - Registered candidates or anonymous public visitors submit feedback or inquiries referenced via optional `Contact.userId`.
9. **`Admin` Moderation Overlay:**
   - Platform governance administrators manage and moderate `User` accounts (freeze/unfreeze), `Employer` accounts (KYC review & approval), and `Job` postings (quality check & activation).

---

## 2. Data Flow Diagrams (DFD) Specification

The Data Flow Diagrams document how information flows between human users, external cloud services, server processes, and database stores.

### 2.1 DFD Level 0 — Context Diagram
* File: [`JobOne_DFD_Level_0.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Level_0.png)

* **Central System Process:** `0.0: JobOne Recruitment Platform & ATS Ecosystem`
* **External Entities:**
  1. **Candidate (Jobseeker):** Sends registration information, OTP codes, resume profiles, job search parameters, job applications, screening answers, and reschedule requests. Receives JWT auth tokens, search results, application status updates, employer messages, and interview meeting links.
  2. **Employer (Corporate Recruiter):** Sends company KYC trade credentials, job requisitions, ATS status decisions (`shortlisted`, `Interview Scheduled`, `hired`), meeting links, and reschedule responses. Receives candidate applications, presigned resume URLs, and hiring analytics.
  3. **Platform Administrator:** Sends KYC verification decisions, job moderation approvals/rejections, account freeze orders, and Excel export requests. Receives platform metrics, pending moderation queues, and consolidated Excel datasets.
  4. **Google OAuth 2.0 / OpenID Connect:** Exchanges ID tokens (JWT) and access tokens for identity verification and auto-provisioning.
  5. **Email / OTP Service (Nodemailer / SMTP):** Receives 6-digit verification code dispatch triggers and interview notifications; returns delivery telemetry.
  6. **AWS S3 Cloud Storage:** Receives presigned URL generation requests; stores encrypted resumes, KYC certificates, and avatars; provides secure, time-limited direct upload and download links.
  7. **Google Gemini AI Engine:** Receives raw PDF text from uploaded resumes, job requisition requirements, and candidate skill vectors; returns parsed structured JSON, generated job summaries, and recommendation match scores.

---

### 2.2 DFD Level 1 — Main System Processes
* File: [`JobOne_DFD_Level_1.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Level_1.png)

Process 0.0 is partitioned into 8 logical backend processes interacting with 9 database stores:

* **`Process 1.0: Authentication & Identity Management`**
  - Manages onboarding, password hashing with bcrypt, staging in `D1: PendingRegistration`, OTP dispatch via Nodemailer, dual-token Google OAuth verification, and signed JWT issuance.
  - Data Stores: `D1: PendingRegistrations`, `D2: Users`, `D3: Employers`, `D4: UserOTPs / OTPs`.
* **`Process 2.0: Candidate Profile & Resume Management`**
  - Handles profile details, education/experience arrays, portfolio links, AWS S3 resume upload presigned URLs, and Gemini AI parsing (`POST /ai/parse-resume`).
  - Data Store: `D2: Users`.
* **`Process 3.0: Job Discovery & Geospatial Search`**
  - Implements public browsing, keyword searches, filtering across 24 industry taxonomies, and high-performance MongoDB `$nearSphere` geospatial queries against 2dsphere indexes.
  - Data Store: `D5: Jobs`.
* **`Process 4.0: Employer KYC & Company Verification`**
  - Facilitates company profile setup, distinction between company and individual recruiters, office coordinates capture, and KYC document uploads (GST, PAN, Trade License).
  - Data Store: `D3: Employers`.
* **`Process 5.0: Job Posting & Lifecycle Requisition`**
  - Enables recruiters to post new vacancies, define shift hours, set salary ranges, attach screening questions, use Gemini AI job description assistance, and track job statuses.
  - Data Store: `D5: Jobs`.
* **`Process 6.0: Job Application & ATS Pipeline Management`**
  - Validates candidate eligibility, verifies profile completion, checks duplicate compound indexes, stores candidate screening answers, and allows recruiters to move candidates across ATS hiring stages.
  - Data Stores: `D6: Applications`, `D2: Users`, `D5: Jobs`.
* **`Process 7.0: Admin Governance, Moderation & Analytics`**
  - Provides SuperAdmin, EmployerAdmin, and JobseekerAdmin RBAC controls, employer KYC approval, job audit queues, account freezing, and automated Excel export generation (`xlsx`).
  - Data Stores: `D7: Admins`, `D2: Users`, `D3: Employers`, `D5: Jobs`, `D6: Applications`.
* **`Process 8.0: Communication, Telemetry & Inquiries`**
  - Collects public feedback, suggestions, and complaints, logs user activity events (`Activity` collection) for audit telemetry, and exposes inquiries to the Admin console.
  - Data Stores: `D8: Activities`, `D9: Contacts`.

---

### 2.3 DFD Level 2 — Detailed Workflows

#### Workflow A: Authentication, Registration & Onboarding
* Master: [`JobOne_DFD_Level_2.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Level_2.png) (Top Pane)
* Dedicated High-Res: [`JobOne_DFD_Authentication_Workflow.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Authentication_Workflow.png)
1. **Submission (`1.1`):** Candidate or employer submits registration data through the frontend form. Request is rate-limited via `express-rate-limit` (`authLimiter`).
2. **Pre-Hashing & Staging (`1.2`):** Password is hashed with `bcrypt.hash(password, 10)`. A 6-digit cryptographically random OTP is generated and hashed with bcrypt. Data is staged in `PendingRegistration` (`D1`) with a 600-second TTL index.
3. **Email Dispatch:** Nodemailer transmits the plain-text 6-digit OTP code to the recipient's email address.
4. **Verification (`1.3`):** User submits code. Backend checks attempts ($\le 5$). Code is verified against the bcrypt hash via `bcrypt.compare`.
5. **Account Activation (`1.4`):** Once verified, record is permanently created in `User` (`D2`) or `Employer` (`D3`). Staged record in `PendingRegistration` is removed.
6. **Token Minting (`1.6`):** JSON Web Token (JWT) is signed with `id`, `email`, and `role`, granting 30-day session access.

#### Workflow B: Job Application & ATS Recruitment Pipeline
* Master: [`JobOne_DFD_Level_2.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Level_2.png) (Middle Pane)
* Dedicated High-Res: [`JobOne_DFD_Job_Application_Workflow.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Job_Application_Workflow.png)
1. **Discovery (`6.1`):** Candidate queries `/jobs/nearby` passing longitude, latitude, and max distance radius. MongoDB executes `$nearSphere` on `Job.location`.
2. **Pre-Flight Validation (`6.2`):** System ensures candidate has a completed profile, is not frozen (`isFrozen: false`), and that the target job is `active`.
3. **Persistence & Guard (`6.3`):** Application document is created in `Applications` (`D6`). Compound unique index `{ job_id: 1, appliedBy: 1 }` prevents duplicates. Job applicant array is updated.
4. **ATS Pipeline Review (`6.4`):** Employer views incoming applicants. Resumes are retrieved securely from AWS S3 (`6.5`) via time-limited presigned GET URLs.
5. **Interview & Rescheduling (`6.6`):** Employer advances status to `"Interview Scheduled"` attaching a video meeting link. Candidate can accept or submit a reschedule request with proposed alternative slots.

#### Workflow C: Job Creation, AI Assist & Admin Moderation
* Master: [`JobOne_DFD_Level_2.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Level_2.png) (Bottom Pane)
* Dedicated High-Res: [`JobOne_DFD_Job_Posting_Workflow.png`](file:///c:/Users/HARSH%20SHARMA/Desktop/My_GitHub_Repos/Project_By_Simtrak_Adore/jobone/JobOne_Diagrams/JobOne_DFD_Job_Posting_Workflow.png)
1. **KYC Gate (`5.1`):** Recruiter account verified (`isApproved === "approved"`). Non-verified recruiters cannot post vacancies.
2. **AI Co-Pilot (`5.2`):** Recruiter optionally triggers Google Gemini AI (`POST /ai/generate-job-details`) to draft responsibilities, features, and qualifications.
3. **Taxonomy & Geo-Encoding (`5.3`, `5.4`):** Backend validates industry against the 24 taxonomy enums and packages address and coordinates into a GeoJSON Point.
4. **Moderation Queue (`5.5`):** Staged under `status: "pending_approval"`. SuperAdmin and EmployerAdmin review job compliance.
5. **Activation (`5.6`):** Admin approves requisition (`status: "active"`). Job immediately becomes searchable in candidate discovery and AI recommendation feeds.

---

## 3. Assumptions and Architecture Notes

1. **Database Consistency:** MongoDB Atlas acts as the single primary datastore. All entity schemas leverage Mongoose ODM validation, middleware hooks (`pre("save")`), and database-level indexing.
2. **Stateless Authentication:** REST APIs use Bearer JWT tokens in HTTP Authorization headers. Session states are not stored in memory, allowing horizontal backend scaling.
3. **Direct-to-Cloud Uploads:** File binaries (PDF resumes, image KYC documents) never transit through application server memory. The server issues presigned S3 URLs, enabling direct client-to-AWS S3 transfer for optimal performance and security.
4. **Resilience & Rate Limiting:** All authentication and OTP routes are protected by dedicated `express-rate-limit` rate limiters to mitigate brute-force attacks.
5. **Design System Integration:** All visual diagrams strictly follow the JobOne design system, pairing Gold (`#D4AF37`) with Deep Slate/Black (`#0B0F19`) on high-contrast crisp white paper backgrounds.
