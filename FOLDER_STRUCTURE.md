# Jadupath AI Shohopathi - Project Folder Structure

This document explains the organization of files and folders in this project.

---

## Root Directory Overview

```
Jadupath-Teacher-SaaS/
│
├── README.md                 # Start here! Project overview
├── FOLDER_STRUCTURE.md       # This file - explains the structure
├── LICENSE                   # MIT License
│
├── docs/                     # All documentation
├── src/                      # Source code (Next.js application)
├── content/                  # Educational content (curriculum)
├── public/                   # Static assets (icons, manifest)
├── scripts/                  # Database & utility scripts
├── supabase/                 # Database migrations
├── assets/                   # Brand assets (logos)
├── certificates/             # SSL certificates (development)
│
├── package.json              # Dependencies & npm scripts
├── next.config.ts            # Next.js configuration
├── tsconfig.json             # TypeScript configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── .env.example              # Environment variables template
├── vercel.json               # Vercel deployment config
│
└── .dev-notes/               # Development notes (internal)
```

---

## Detailed Folder Descriptions

### `/docs` - Documentation
All project documentation organized by category.

```
docs/
├── README.md                 # Documentation index
├── api/                      # API documentation
│   └── API_DOCUMENTATION.md  # Complete API reference
├── architecture/             # Technical architecture
│   ├── ARCHITECTURE.md       # System overview
│   └── AI_INTEGRATION.md     # AI features
├── guides/                   # Setup guides
│   ├── VERCEL_DEPLOYMENT.md
│   ├── SUPABASE_SETUP.md
│   ├── CHROMECAST_INTEGRATION.md
│   └── CONTRIBUTING.md
├── team/                     # Team documentation
│   ├── FRONTEND_TEAM_DOCUMENTATION.md
│   ├── BACKEND_TEAM_DOCUMENTATION.md
│   └── pdf/                  # PDF versions
├── features/                 # Feature docs
└── changelog/                # Version history
```

### `/src` - Source Code
The main Next.js application code.

```
src/
├── app/                      # Next.js App Router
│   ├── page.tsx              # Login page
│   ├── dashboard/            # Dashboard page
│   ├── teach/                # Teaching module
│   ├── training/             # Teacher training
│   ├── students/             # Student management
│   ├── reports/              # Reports & analytics
│   ├── ai/                   # AI tools
│   ├── community/            # Community features
│   └── api/                  # Backend API routes
│       ├── generate-quiz/
│       ├── generate-summary/
│       ├── ask/
│       ├── generate-lesson-plan/
│       ├── extract-khata-marks/
│       ├── extract-students/
│       ├── ocr-answer-sheet/
│       ├── portal-guide/
│       └── proxy/
│
├── components/               # Reusable UI components
│   ├── HLSVideoPlayer.tsx
│   ├── InteractiveQuiz.tsx
│   ├── Toast.tsx
│   └── ...
│
├── lib/                      # Utilities & business logic
│   ├── data.ts               # Curriculum data
│   ├── auth.ts               # Authentication
│   ├── supabase.ts           # Database client
│   ├── apiUtils.ts           # API helpers
│   └── ...
│
├── hooks/                    # Custom React hooks
├── contexts/                 # React Context providers
└── types/                    # TypeScript definitions
```

### `/content` - Educational Content
NCTB curriculum content for Classes 4-5 and teacher training.

```
content/
├── class-4/                  # Class 4 content
│   ├── bangla/
│   ├── english/
│   ├── math/
│   ├── science/
│   └── bangladesh/
│
├── class-5/                  # Class 5 content
│   └── (same structure)
│
└── training/                 # Teacher training modules
    ├── modules/              # Course definitions
    └── topic_segmented_output/  # Training content
```

### `/public` - Static Assets
Publicly accessible files served by the web server.

```
public/
├── jaadupath-logo.svg        # Main logo
├── jaadupath-logo-white.svg  # White version
├── jaadupath-logo-color.svg  # Colorful version
├── manifest.json             # PWA manifest
├── sw.js                     # Service worker
└── content -> ../content     # Symlink to content
```

### `/scripts` - Utility Scripts
Database setup, data migration, and maintenance scripts.

```
scripts/
├── setup-storage.js          # Supabase storage setup
├── setup-storage-buckets.sql # Storage SQL
├── upload-chapters.js        # Upload curriculum
├── upload-training-images.js # Upload training content
├── validate-data.js          # Data validation
├── generate-docs.js          # Generate documentation
└── ...
```

### `/supabase` - Database
Supabase configuration and migrations.

```
supabase/
└── migrations/
    └── 001_initial_schema.sql  # Database schema
```

### `/assets` - Brand Assets
Logo files and brand materials.

```
assets/
└── logos/
    ├── Jaadupath Logo_Final 1.svg
    ├── White Logo.svg
    └── colourful logo.svg
```

### `/certificates` - SSL Certificates
Development SSL certificates for HTTPS localhost.

```
certificates/
├── localhost.crt
└── localhost.key
```

### `/.dev-notes` - Development Notes
Internal development notes and logs (not for distribution).

```
.dev-notes/
├── AI_IMPROVEMENTS_SUMMARY.md
├── JAADUPATH_REBRANDING_SUMMARY.md
├── FIXES_APPLIED.md
├── FILES_SAVED.txt
└── UPDATES_LOG.txt
```

---

## Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | NPM dependencies and scripts |
| `package-lock.json` | Locked dependency versions |
| `next.config.ts` | Next.js configuration |
| `tsconfig.json` | TypeScript settings |
| `tailwind.config.js` | Tailwind CSS theme |
| `postcss.config.mjs` | PostCSS plugins |
| `eslint.config.mjs` | ESLint rules |
| `.env.example` | Environment variable template |
| `.env.local` | Local environment (DO NOT SHARE) |
| `vercel.json` | Vercel deployment settings |
| `.vercelignore` | Files to ignore on deploy |
| `.gitignore` | Git ignore rules |

---

## Getting Started

1. **Clone or download** this folder
2. **Copy** `.env.example` to `.env.local` and fill in values
3. **Install dependencies**: `npm install`
4. **Run development server**: `npm run dev`
5. **Read documentation**: Start with `docs/README.md`

---

## Key Files to Know

| If you want to... | Look at... |
|-------------------|------------|
| Understand the project | `README.md` |
| Set up database | `docs/guides/SUPABASE_SETUP.md` |
| Deploy to production | `docs/guides/VERCEL_DEPLOYMENT.md` |
| Use the API | `docs/api/API_DOCUMENTATION.md` |
| Understand architecture | `docs/architecture/ARCHITECTURE.md` |
| Work on frontend | `docs/team/FRONTEND_TEAM_DOCUMENTATION.md` |
| Work on backend | `docs/team/BACKEND_TEAM_DOCUMENTATION.md` |
| See curriculum data | `src/lib/data.ts` |
| See API routes | `src/app/api/` |

---

## Contact

For questions or support: support@jadupath.com
