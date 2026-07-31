# SignalForge AI

> **Enterprise Decision Intelligence Platform** — Transform unstructured business documents into grounded insights, risk signals, growth opportunities, and executive-ready decision briefs.

SignalForge AI is a full-stack AI-powered decision intelligence platform designed to help organizations extract actionable intelligence from enterprise documents. Users can upload and index documents, query their private knowledge base, identify strategic risks and opportunities, generate executive decision briefs, and monitor intelligence activity through a centralized analytics dashboard.

---

## ✨ Key Features

### 📁 Intelligence Vault

* Upload and manage enterprise documents
* Support for PDF, Word, Excel, and CSV workflows
* Document text extraction and cleaning
* Semantic chunking and indexing
* Document status tracking
* Re-index existing documents
* Document-level analysis and management

### 💬 Knowledge Intelligence Chat

* Ask natural-language questions about uploaded documents
* Retrieval-Augmented Generation (RAG) workflow
* Context-aware responses grounded in indexed content
* Source and citation support
* Conversation history management
* Confidence-aware intelligence responses

### ⚠️ Risk Radar

* AI-assisted enterprise risk identification
* Risk categories including:

  * Financial
  * Operational
  * Market
  * Customer
  * Product
  * Compliance
  * Security
  * Strategic
* Severity classification:

  * Critical
  * High
  * Medium
  * Low
* Evidence, impact, confidence, and mitigation recommendations

### 🚀 Opportunity Engine

* Identify potential growth and optimization opportunities
* Opportunity categories including:

  * Revenue
  * Efficiency
  * Market Expansion
  * Product Innovation
  * Customer Acquisition
* AI-generated evidence and business relevance
* Suggested strategic actions
* Impact and confidence indicators

### 📊 Executive Decision Briefs

Generate structured, evidence-backed decision briefs containing:

* Executive summary
* Strategic objective
* Situation analysis
* Key evidence
* Key findings
* Risk considerations
* Opportunity signals
* Strategic options
* Recommended action
* Assumptions
* Limitations
* Source references

Export decision briefs to:

* PDF
* Microsoft Word (`.docx`)

### 📈 Intelligence Analytics

* Executive dashboard metrics
* Document and knowledge activity
* Risk and opportunity visibility
* Recent intelligence activity
* Centralized decision-support overview

### 🔐 Authentication and User Management

* User registration
* Secure login and logout
* JWT-based authentication
* HTTP-only authentication cookies
* Password hashing with bcrypt
* Protected API routes
* User-specific documents, conversations, risks, opportunities, and briefs

### ⚙️ User Settings

* AI provider configuration
* AI model selection
* Temperature controls
* High-contrast interface option

---

## 🖥️ Platform Modules

| Module                 | Purpose                                         |
| ---------------------- | ----------------------------------------------- |
| **Dashboard**          | Central overview of enterprise intelligence     |
| **Intelligence Vault** | Upload, index, manage, and analyze documents    |
| **Knowledge Chat**     | Ask grounded questions across indexed knowledge |
| **Risk Radar**         | Detect and evaluate enterprise risks            |
| **Opportunity Engine** | Discover strategic growth opportunities         |
| **Decision Briefs**    | Generate executive-ready recommendations        |
| **Analytics**          | Monitor intelligence metrics and activity       |
| **Activity Center**    | Review important platform events                |
| **Settings**           | Configure AI and platform preferences           |

---

## 🏗️ Architecture

```text
┌──────────────────────────────────────────────────────┐
│                    Next.js Frontend                  │
│   Dashboard • Vault • Chat • Risks • Opportunities   │
│             Decision Briefs • Analytics              │
└──────────────────────────┬───────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────┐
│                  Next.js API Layer                   │
│ Auth • Documents • Chat • Risks • Opportunities      │
│ Briefs • Analytics • Conversations • Settings        │
└──────────────────────────┬───────────────────────────┘
                           │
          ┌────────────────┴────────────────┐
          ▼                                 ▼
┌──────────────────────┐       ┌──────────────────────┐
│    AI / RAG Layer    │       │    Prisma ORM        │
│                      │       │                      │
│ Text Cleaning        │       │ Users                │
│ Document Chunking    │       │ Documents            │
│ Embeddings           │       │ Document Chunks      │
│ Vector Retrieval     │       │ Conversations        │
│ Grounded Generation  │       │ Risks                │
└──────────────────────┘       │ Opportunities        │
                               │ Decision Briefs      │
                               │ Activity Logs        │
                               └──────────┬───────────┘
                                          ▼
                               ┌──────────────────────┐
                               │   SQLite Database    │
                               └──────────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* Lucide React

### Backend

* Next.js Route Handlers
* TypeScript
* REST-style API architecture

### Database

* Prisma ORM
* SQLite

### AI and RAG

* Google Gemini API
* OpenAI API support
* Local AI fallback logic
* Text embeddings
* Semantic chunking
* Vector similarity search
* Retrieval-Augmented Generation

### Authentication and Security

* JSON Web Tokens (JWT)
* bcrypt password hashing
* HTTP-only cookies
* Protected API routes
* User-level data isolation

### Document Processing

* PDF document workflows
* Microsoft Word document workflows
* Excel and CSV data workflows
* Document text cleaning
* Semantic chunk generation

### Export and Testing

* PDF decision-brief export
* DOCX decision-brief export
* Vitest

### Development and Deployment

* Node.js
* npm
* Docker Compose

---

## 📂 Project Structure

```text
SignalForge-AI/
│
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   │
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── vault/
│   │   ├── chat/
│   │   ├── risk-radar/
│   │   ├── opportunity-engine/
│   │   ├── decision-briefs/
│   │   ├── analytics/
│   │   ├── activity/
│   │   ├── settings/
│   │   └── studio/
│   │
│   ├── api/
│   │   ├── auth/
│   │   ├── documents/
│   │   ├── chat/
│   │   ├── conversations/
│   │   ├── risks/
│   │   ├── opportunities/
│   │   ├── briefs/
│   │   ├── analytics/
│   │   ├── settings/
│   │   └── seed/
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── layout/
│   ├── providers/
│   └── ui/
│
├── lib/
│   ├── ai/
│   ├── auth/
│   ├── db/
│   ├── rag/
│   └── services/
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── tests/
│   └── rag.test.ts
│
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vitest.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

Install:

* Node.js 18 or newer
* npm
* Git

Optional:

* Google Gemini API key
* OpenAI API key
* Docker Desktop

---

## 1. Clone the Repository

```bash
git clone https://github.com/atulforage/SignalForge-AI.git
cd SignalForge-AI
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Configure Environment Variables

Create a local environment file:

```bash
copy .env.example .env
```

On macOS or Linux:

```bash
cp .env.example .env
```

Update `.env`:

```env
DATABASE_URL="file:./dev.db"

GEMINI_API_KEY=""
OPENAI_API_KEY=""

AI_PROVIDER="gemini"
AI_MODEL="gemini-1.5-flash"
EMBEDDING_MODEL="text-embedding-004"

JWT_SECRET="replace-with-a-long-random-secret"
NEXTAUTH_SECRET="replace-with-another-long-random-secret"

APP_URL="http://localhost:3000"
MAX_UPLOAD_SIZE=20971520
```

> Keep `.env` private. Never commit API keys, database credentials, or production secrets to GitHub.

---

## 4. Generate the Prisma Client

```bash
npx prisma generate
```

---

## 5. Create the Database

```bash
npx prisma db push
```

---

## 6. Seed Demo Data

```bash
npm run db:seed
```

The seed script creates demo enterprise data for local testing.

Example demo credentials:

```text
Email: demo@signalforge.ai
Password: signalforge2026
```

> Demo credentials are intended only for local development. Replace or remove them before production deployment.

---

## 7. Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🧪 Run Tests

Run the test suite:

```bash
npm run test
```

Run TypeScript validation:

```bash
npx tsc --noEmit
```

---

## 🐳 Docker

The project includes Docker Compose configuration.

Start the application with:

```bash
docker compose up --build
```

Stop the containers with:

```bash
docker compose down
```

Review `docker-compose.yml` before production deployment and update environment variables and persistence settings as required.

---

## 🔌 API Overview

| API Area        | Base Route           |
| --------------- | -------------------- |
| Authentication  | `/api/auth`          |
| Documents       | `/api/documents`     |
| Knowledge Chat  | `/api/chat`          |
| Conversations   | `/api/conversations` |
| Risks           | `/api/risks`         |
| Opportunities   | `/api/opportunities` |
| Decision Briefs | `/api/briefs`        |
| Analytics       | `/api/analytics`     |
| Settings        | `/api/settings`      |
| Demo Seed       | `/api/seed`          |

Most application APIs require an authenticated user.

---

## 🔐 Security Notes

SignalForge AI includes:

* Password hashing with bcrypt
* JWT authentication
* HTTP-only authentication cookies
* Protected API endpoints
* User-scoped database queries
* Environment-based secret configuration
* `.env` exclusion through `.gitignore`

Before deploying to production:

* Generate strong, unique JWT secrets
* Add real API keys through the deployment platform
* Use a production database instead of local SQLite where appropriate
* Enable HTTPS
* Configure secure cookies
* Add rate limiting
* Add file validation and malware scanning
* Add production logging and monitoring

---

## 🗺️ Roadmap

* [x] User authentication
* [x] Enterprise document vault
* [x] Document indexing pipeline
* [x] RAG-based knowledge chat
* [x] Risk intelligence
* [x] Opportunity intelligence
* [x] Executive decision briefs
* [x] PDF and DOCX exports
* [x] Analytics dashboard
* [x] Activity tracking
* [x] User settings
* [ ] Production vector database integration
* [ ] Multi-user team workspaces
* [ ] Role-based access control
* [ ] Real-time collaboration
* [ ] Advanced document citation viewer
* [ ] Cloud object storage
* [ ] Production observability
* [ ] Enterprise SSO
* [ ] Automated intelligence alerts

---

## ⚠️ Disclaimer

SignalForge AI is a decision-support platform. AI-generated outputs may contain incomplete or inaccurate information and should be reviewed by qualified human decision-makers before being used for financial, legal, regulatory, operational, or strategic decisions.

---

## 👤 Author

**Atul Sharma**

* GitHub: [@atulforage](https://github.com/atulforage)
* Repository: [SignalForge-AI](https://github.com/atulforage/SignalForge-AI)

---

## 📄 License

This project is currently provided without an explicit open-source license.

If you want others to use, modify, and distribute the project, add an appropriate license such as MIT, Apache-2.0, or GPL-3.0.
