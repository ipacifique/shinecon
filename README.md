<div align="center">

# ✨ SM Connect

### Shining Ministries Digital Platform

*“Byuka, urabagirane, kuko umucyo wawe waje.”*

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)

A world-class, premium Digital Ministry Management Platform.

</div>

---

## 💎 The Liquid Glass Design System

SM Connect features a bespoke **Liquid Glass Design System** built for a premium user experience:

- **Glassmorphism** — Frosted glass cards with backdrop blur for depth and elegance.
- **Gold Accent System** — A luxury gold (`#D4A843`) serves as the primary brand color, conveying royalty and reverence.
- **Deep Dark Mode** — Native dark theme support tailored for low-light environments and a modern aesthetic.
- **Micro-Animations** — Over 15 keyframe animations with staggered reveals to make the interface feel alive.
- **Typography** — A sophisticated blend of **Inter** and **Outfit** from Google Fonts.

---

## 🚀 Quick Start (Docker - Recommended)

The easiest and most reliable way to run SM Connect is via our containerized setup.

1. Ensure [Docker](https://www.docker.com/) and Docker Compose are installed.
2. Configure your `.env` file (see the [Configuration](#-configuration) section).
3. Spin up the entire stack:

```bash
docker-compose up --build -d
```

Your app will be live at `http://localhost:3000` with the PostgreSQL database securely running in the background.

---

## 💻 Local Development Setup

If you prefer to run the application directly on your host machine for development:

### Prerequisites
- **Node.js** 18+ (20+ recommended)
- **PostgreSQL** 15+

### Installation & Initialization

```bash
# 1. Install dependencies
npm install

# 2. Push the Prisma schema to your database
npx prisma db push

# 3. Seed initial admin data
npx prisma db seed

# 4. Start the development server
npm run dev
```

---

## ⚙️ Configuration

Create a `.env` file in the root directory. Below is the required configuration template:

```env
# Database configuration
DATABASE_URL="postgresql://postgres:admin@localhost:5432/smconnect"

# Authentication Security (Change in production!)
JWT_SECRET="fallback-super-secret-key-change-in-prod"

# Gmail SMTP Configuration for Notifications
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# AI Integration
GEMINI_API_KEY="your-gemini-api-key"
```

---

## 🏗 System Architecture

SM Connect is designed with a secure, highly scalable three-tier architecture:

```mermaid
flowchart TB
    subgraph ClientLayer["Client Layer (Frontend)"]
        direction LR
        MemberApp["📱 Member PWA"]
        AdminDash["💻 Admin Dashboard"]
    end

    subgraph BackendLayer["Backend Layer (Next.js Edge)"]
        Middleware["Security Middleware"]
        APIRoutes["Serverless API Routes"]
        Prisma["Prisma ORM"]
        
        Middleware --> APIRoutes
    end

    subgraph DataLayer["Data & Services"]
        direction LR
        Postgres[("PostgreSQL")]
        SMTP["✉️ SMTP (Gmail)"]
        Gemini["🧠 Gemini AI"]
    end

    %% Connections
    MemberApp -->|JWT / HTTPS| Middleware
    AdminDash -->|JWT / HTTPS| Middleware
    
    APIRoutes -->|Prisma Client| Prisma
    Prisma <-->|TCP/5432| Postgres
    
    APIRoutes -->|Nodemailer| SMTP
    APIRoutes -->|REST| Gemini

    %% Styling
    style ClientLayer fill:#111,stroke:#d4a843,stroke-width:2px,color:#fff,stroke-dasharray: 5 5
    style BackendLayer fill:#111,stroke:#d4a843,stroke-width:2px,color:#fff,stroke-dasharray: 5 5
    style DataLayer fill:#111,stroke:#d4a843,stroke-width:2px,color:#fff,stroke-dasharray: 5 5
    
    style MemberApp fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style AdminDash fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style Middleware fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style APIRoutes fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style Prisma fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style Postgres fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style SMTP fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style Gemini fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
```

---

## 🌟 Core Features

- **🔐 Enterprise-Grade Security:** HttpOnly cookies, Edge-compatible JWT verification via `jose`, and `bcrypt` password hashing.
- **👥 Member Management:** Comprehensive member profiles, registration, login, and secure email workflows.
- **💰 Financial System:** Track tithes, offerings, campaigns, and pledges.
- **📈 Admin Analytics:** Powerful dashboard displaying trends, demographics, financial health, and actionable ministry insights.
- **🤖 AI Spiritual Assistant:** Integrated Google Gemini AI providing a conversational interface for spiritual guidance.
- **📢 Communications:** Global broadcast messages, targeted SMS/email functionality, and real-time alerts.

---

<div align="center">
  <p>© 2026 Shining Ministries. All rights reserved.</p>
  <p><i>Built with faith.</i></p>
</div>
