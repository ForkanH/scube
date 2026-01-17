# SCube ERP

A premium ERP system for construction management built with Next.js 14.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + Glassmorphism
- **Database**: Prisma + SQLite (dev) / PostgreSQL (prod)
- **Auth**: Custom JWT (jose + bcrypt)
- **PDF**: jspdf + jspdf-autotable (coming soon)

## Getting Started

### Prerequisites

- Node.js 18+ (LTS)
- npm or yarn

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Initialize database
npx prisma migrate dev --name init

# 3. Seed database with demo data
npm run db:seed

# 4. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Accounts

| Role        | Email                | Password     |
|-------------|----------------------|--------------|
| Super Admin | superadmin@scube.com | password123  |
| Director    | director@scube.com   | password123  |
| Admin       | admin@scube.com      | password123  |
| Employee    | employee@scube.com   | password123  |
| Client      | client@scube.com     | password123  |

## Project Structure

```
scube-erp/
├── app/                    # Next.js App Router
│   ├── api/                # API Routes
│   ├── dashboard/          # Protected Dashboard Pages
│   ├── login/              # Login Page
│   └── page.tsx            # Landing Page
├── components/             # React Components
├── lib/                    # Utilities (prisma, auth, utils)
├── prisma/                 # Database Schema & Migrations
├── Logo/                   # Brand Assets
└── data/                   # CSV Data Files
```

## Features

- ✅ Role-based Authentication (5 roles)
- ✅ Glassmorphism UI Design
- ✅ Requisition Management (Create, List, Filter, Search)
- ✅ Revenue Registration (Create, List, Filter, Search)
- ✅ Admin Approval Actions (Batch Approve/Pay/Reject)
- ✅ PDF Voucher/Receipt Generation
- ✅ Reporting Dashboard (Charts, Analytics, Export)


## Brand Colors

| Name      | Hex       | Usage              |
|-----------|-----------|---------------------|
| Primary   | #1E3A5F   | Deep Navy Blue      |
| Secondary | #3B82F6   | Vibrant Blue        |
| Accent    | #F59E0B   | Golden Yellow       |
| Dark      | #0F172A   | Backgrounds         |
| Surface   | #1E293B   | Cards/Panels        |

---

Built with ❤️ for SCube Development
