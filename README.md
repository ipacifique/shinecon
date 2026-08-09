# SM Connect
<div align="center">

###  Shining Ministries 

**"Byuka, urabagirane, kuko umucyo wawe waje."**
*Arise, shine, for your light has come. — Isaiah 60:1.*

---

A world-class Digital Ministry Management Platform built with
**Next.js 15** • **React 19** • **PostgreSQL** • **Prisma**

</div>

---

## Quick Start

### Prerequisites
- **Node.js** 18+ (recommended: 20+)
- **npm** or **yarn**

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit **http://localhost:3000** to see the splash screen.



## Design System

SM Connect uses a custom **Liquid Glass Design System** featuring:

- **Glassmorphism** — Frosted glass cards with backdrop blur
- **Gold Accent System** — Luxury gold (#D4A843) as primary brand color
- **Dark Mode** — Complete dark theme support
- **Responsive** — Mobile-first, works on all devices
- **Animations** — 15+ keyframe animations with staggered reveals
- **Typography** — Inter + Outfit from Google Fonts

---

## System Architecture & Features

```mermaid
flowchart TB
    subgraph ClientLayer["Client Layer (Frontend)"]
        direction LR
        MemberApp["📱 Member App"]
        AdminDash["💻 Admin Dashboard"]
    end

    subgraph BackendLayer["Backend Layer (Next.js)"]
        APIRoutes["⚡ API Routes"]
        Prisma["🛠️ Prisma ORM"]
    end

    subgraph DataLayer["Data & External Services"]
        direction LR
        Postgres[("🐘 PostgreSQL")]
        SMTP["📧 SMTP (Gmail)"]
        Gemini["🤖 Gemini AI API"]
    end

    %% Connections
    MemberApp -->|HTTPS| APIRoutes
    AdminDash -->|HTTPS| APIRoutes
    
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
    style APIRoutes fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style Prisma fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style Postgres fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style SMTP fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
    style Gemini fill:#222,stroke:#d4a843,stroke-width:1px,color:#fff
```

### Core Features
- **Member Management**: Comprehensive member profiles, registration, login, and secure email verification workflows.
- **Financial & Contribution System**: Track tithes, offerings, campaigns, and pledges. Admins can verify, approve, and report on all financial activities.
- **Campaigns & Pledges**: Launch fundraising campaigns and allow members to make pledges with progress tracking.
- **Attendance Tracking**: Monitor service attendance and spiritual growth metrics.
- **Announcements & Communications**: Global broadcast messages, targeted SMS/email functionality, and real-time alerts.
- **AI Spiritual Assistant**: Integrated Google Gemini AI providing a conversational interface for spiritual guidance and biblical inquiries.
- **Admin Analytics**: Powerful dashboard displaying trends, demographics, financial health, and actionable ministry insights.

---

## Project Structure

```
shine/
├── prisma/
│   └── schema.prisma        # Full database schema (25+ models)
├── src/
│   ├── app/
│   │   ├── globals.css       # Liquid Glass Design System
│   │   ├── layout.js         # Root layout
│   │   ├── page.js           # Splash screen
│   │   ├── login/            # Authentication
│   │   ├── register/         # Registration
│   │   ├── member/           # Member PWA pages
│   │   │   ├── dashboard/
│   │   │   ├── contributions/
│   │   │   ├── campaigns/
│   │   │   ├── attendance/
│   │   │   ├── announcements/
│   │   │   ├── ai/
│   │   │   └── profile/
│   │   └── admin/            # Admin dashboard pages
│   │       ├── dashboard/
│   │       ├── members/
│   │       ├── contributions/
│   │       ├── campaigns/
│   │       ├── attendance/
│   │       ├── events/
│   │       ├── announcements/
│   │       ├── messages/
│   │       ├── analytics/
│   │       ├── reports/
│   │       └── settings/
│   ├── context/
│   │   └── app-context.js    # Global state management
│   └── lib/
│       └── utils.js          # Shared utility functions
└── package.json
```

---

## Database Setup Guide

This project uses **PostgreSQL** with **Prisma ORM**. Before proceeding, ensure that you have Node.js and PostgreSQL installed.

### 1. Environment Configuration

In the root folder of your project (where `package.json` is located), create a `.env` file and define your database connection string:

```env
DATABASE_URL="postgresql://postgres:admin@localhost:5432/smconnect"

# Gmail SMTP Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# AI Integration
GEMINI_API_KEY="your-gemini-api-key"
```
*(If your local PostgreSQL user/password differs, adjust the URL accordingly. Get your Gemini API key from [Google AI Studio](https://aistudio.google.com/)).*

### 2. Creating and Migrating the Database

Prisma will automatically create the `smconnect` database if it doesn't exist, and apply the required tables based on `prisma/schema.prisma`.

```bash
# Run database migrations
npx prisma migrate dev --name init
```

### 3. Seeding Initial Data

To populate the system with the initial setup (Super Admin account and default configuration), run the seed script:

```bash
npx prisma db seed
```

### 4. Visualizing the Data

Prisma comes with a built-in visual database editor. To view your tables in a web browser, run:

```bash
npx prisma studio
```
This will launch a GUI at `http://localhost:5555`.

---

## Docker Deployment

```bash
docker-compose up -d
```

---

## License

© 2026 Shining Ministries. All rights reserved.

Built with faith.
