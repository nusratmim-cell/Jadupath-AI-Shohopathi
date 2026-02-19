# Jadupath Admin Portal Specification v2.0
## Based on Complete Codebase Analysis

---

# PART 1: EXECUTIVE SUMMARY (For CEO)

## What Jadupath Has Built

**Jadupath AI Shohopathi** is a comprehensive AI-powered Teacher SaaS platform with:

| Feature | Status | Details |
|---------|--------|---------|
| Teacher Training | Complete | 6 courses, 70+ topics, quiz-gated progression |
| Classroom Management | Complete | 4-phase flow: attendance → content → quiz → summary |
| Student Management | Complete | CRUD, bulk OCR import, Excel import |
| Marks System | Complete | Quiz marks (5/10/20 scale), written marks, report cards |
| Attendance Tracking | Complete | Daily tracking, term-based reports |
| AI Tools | Complete | Quiz generator, lesson planner, summary, Q&A (4 tools) |
| Chromecast | Complete | Cast quizzes, PDFs, slides to TV |
| Video Streaming | Complete | HLS proxy with content protection |

**The product is feature-complete for teachers. But it CANNOT scale to production.**

---

## The Critical Problem: Why We Cannot Go Live

| Problem | Current State | What It Means |
|---------|---------------|---------------|
| **Browser Storage** | All data in localStorage | Data lost if browser cleared. Cannot sync across devices. |
| **Open Registration** | Anyone can sign up | No vetting, security risk, fake teachers |
| **No Admin Access** | Zero admin capabilities | Cannot manage 1000+ schools |
| **No School Structure** | Schools are just text fields | Cannot isolate data by school |
| **No Audit Trail** | No logging | Cannot meet compliance requirements |
| **Hardcoded Content** | 53KB data.ts file | Need developer for any content change |

---

## What We Lose Without Admin Portal

| Stakeholder | Impact |
|-------------|--------|
| **Government (MoE)** | Cannot partner - they require oversight, approval workflows, audit logs |
| **NGOs** | Cannot demonstrate impact - no analytics dashboard |
| **Schools** | Cannot manage at scale - no delegation possible |
| **Teachers** | Data at risk - browser storage can be lost anytime |
| **Jadupath** | Cannot monetize - no way to control access or track usage |

---

## What Admin Portal Enables

| Capability | Business Value |
|------------|----------------|
| Secure server-side auth | Eliminate data loss risk, enable cross-device |
| School-based organization | Manage 1000+ schools with delegation |
| Teacher approval workflow | Control who accesses platform |
| Analytics dashboard | Demonstrate ROI to funders |
| Content CMS | Update curriculum without developers |
| Audit logging | Meet government compliance |

---

## Investment Summary

| Phase | Duration | Delivers |
|-------|----------|----------|
| MVP (Phases 1-3) | 2 months | Auth migration, school management, teacher approval, audit |
| Operations (Phase 4) | 1 month | Bulk import, metrics, reports |
| CMS (Phases 5-6) | 2 months | Content management, analytics |

**Total: 5 months to fully operational Admin Portal**

---

# PART 2: TECHNICAL ANALYSIS (For Tech Team)

## Current Architecture

### Tech Stack
| Layer | Technology |
|-------|------------|
| Framework | Next.js 16.1.4 (App Router, Turbopack) |
| Frontend | React 19.2.3, TypeScript 5.0, Tailwind CSS |
| Database | Supabase (PostgreSQL) - partially used |
| AI | Google Gemini 2.0 Flash (Vision) |
| Video | HLS.js with custom proxy |
| OCR | Tesseract.js + Gemini Vision |
| PDF | jsPDF + jsPDF-autotable |

### File Structure
```
src/
├── app/                    # 15+ page routes
│   ├── api/                # 9 API routes
│   ├── dashboard/          # Teacher home
│   ├── classroom/[classId] # Main teaching interface
│   ├── training/           # Professional development
│   ├── students/           # Student management
│   ├── reports/            # Marks & attendance reports
│   └── ...
├── lib/                    # 19 library files (195KB)
│   ├── auth.ts             # Authentication (16KB)
│   ├── data.ts             # Data CRUD (53KB) ⚠️ Hardcoded content
│   ├── content.ts          # Supabase content fetching
│   ├── apiUtils.ts         # Rate limiting, validation
│   └── ...
├── components/             # 21 React components
├── hooks/                  # 4 custom hooks
└── contexts/               # 1 context (Chromecast)
```

### Data Storage Analysis

**Currently in localStorage (Must Migrate):**

| Key | Data | Size Estimate |
|-----|------|---------------|
| `shikho_teachers_users` | User accounts with hashed passwords | Variable |
| `shikho_teacher_profiles` | Teacher metadata (school, classes, subjects) | ~2KB per teacher |
| `shikho_class_students` | All students with guardian info | ~500B per student |
| `shikho_student_marks` | Marks per student/subject/term | ~200B per record |
| `shikho_attendance` | Daily attendance records | ~100B per day |
| `shikho_quiz_sessions` | Quiz results with responses | ~1KB per session |
| `shikho_training_progress` | Training completion status | ~100B per topic |
| `shikho_lesson_plans` | Saved lesson plans | ~2KB per plan |
| `shikho_activity_dates` | Activity streak (365 days) | ~1KB |
| `shikho_ai_usage` | AI tool usage counts | ~100B |

**At scale (1000 schools, 10 teachers/school, 30 students/teacher):**
- 10,000 teachers × 2KB = 20MB profiles
- 300,000 students × 500B = 150MB student data
- This exceeds localStorage limits (~5-10MB per domain)

**Currently in Supabase:**

| Table | Purpose | Status |
|-------|---------|--------|
| `subjects` | 5 core subjects | Seeded |
| `chapters` | Chapters per class/subject | Seeded |
| `topics` | Topics with page ranges, videos | Seeded |
| `training_courses` | 6 training courses | Seeded |
| `training_chapters` | Training modules | Seeded |
| `training_topics` | Training content with quizzes | Seeded |
| `users` | User accounts | Schema exists, not used |
| `teacher_profiles` | Teacher metadata | Schema exists, not used |
| `students` | Student records | Schema exists, not used |
| `attendance` | Attendance records | Schema exists, not used |
| `student_marks` | Marks records | Schema exists, not used |
| `quiz_sessions` | Quiz results | Schema exists, not used |
| `teacher_training_progress` | Training progress | Schema exists, not used |

**Key Insight:** Database schema exists but app uses localStorage. Migration path is clear.

### Hardcoded Content (Must Move to CMS)

**File: `src/lib/data.ts` (53KB)**

```typescript
// Lines 187-228: SUBJECTS constant
export const SUBJECTS: Subject[] = [
  { id: "bangla", name: "বাংলা", icon: "📖", color: "#..." },
  { id: "english", name: "English", icon: "🔤", color: "#..." },
  // ... 5 subjects total
]

// Lines 267-686: CHAPTERS_DATA
export const CHAPTERS_DATA = {
  "class-4": {
    "bangla": [
      { id: "c4-b-1", name: "সুখী মানুষ", topics: [...] },
      // ... all chapters with topics, page ranges, video URLs
    ],
    // ... all subjects
  },
  "class-5": { ... }
}

// Lines 1678-1686: Grade scale
const GRADE_SCALE = {
  'A+': { min: 80, max: 100, gpa: 5.0 },
  'A': { min: 70, max: 79, gpa: 4.0 },
  // ...
}
```

**Training Content: `src/lib/training-content.ts` + `content/training/`**
- 6 courses × ~20 topics = 120+ topics
- Each topic has PDF pages, video URLs, quiz questions

---

## API Routes Analysis

### AI-Powered Routes

| Route | Purpose | Rate Limit | Model |
|-------|---------|------------|-------|
| `/api/generate-quiz` | Generate MCQs from textbook | 10/60s | Gemini 2.0 Flash Vision |
| `/api/generate-summary` | Topic summaries | 15/60s | Gemini 2.0 Flash Vision |
| `/api/generate-lesson-plan` | Structured lesson plans | 10/60s | Gemini 2.0 Flash Vision |
| `/api/ask` | Q&A assistant | 20/60s | Gemini 2.0 Flash |
| `/api/extract-khata-marks` | OCR marks from notebooks | 10/60s | Gemini 2.0 Flash Vision |
| `/api/extract-students` | OCR student lists | No limit | Gemini 2.0 Flash Vision |
| `/api/ocr-answer-sheet` | Scan answer sheets | 5/60s | Gemini 2.0 Flash Vision |
| `/api/portal-guide` | Help chatbot | No limit | Mock responses + Gemini |
| `/api/proxy` | HLS video streaming | No limit | Proxy only |

### Rate Limiting Implementation
```typescript
// src/lib/apiUtils.ts
const rateLimitStore = new Map<string, RateLimitEntry>()
// In-memory, resets on server restart
// Max 10,000 entries with LRU eviction
```

**Admin Portal Needs:**
- Persistent rate limit tracking
- Per-teacher usage limits
- Usage analytics dashboard
- Cost monitoring (Gemini API calls)

---

## Authentication Analysis

**File: `src/lib/auth.ts` (16KB)**

### Current Implementation
```typescript
// Password hashing with PBKDF2
async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]),
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt"]
  )
  return `${base64(salt)}:${base64(exportedKey)}`
}

// Session storage
function setCurrentUser(user: SessionUser | null) {
  if (user) {
    localStorage.setItem("shikho_current_user", JSON.stringify(user))
  } else {
    localStorage.removeItem("shikho_current_user")
  }
}
```

### Migration Path to Supabase Auth
1. Supabase Auth already configured (`src/lib/supabase.ts`)
2. Database tables exist for users
3. Need to:
   - Replace localStorage calls with Supabase Auth
   - Migrate existing user passwords (or force reset)
   - Add organization_id to users table
   - Add status field (pending/active/suspended)

---

# PART 3: FEATURE REQUIREMENTS

## MVP Features (23 total - 2 months)

### Category 1: Authentication Migration

| # | Feature | Current State | Required Change |
|---|---------|---------------|-----------------|
| 1.1 | Supabase Auth | localStorage | Replace auth.ts functions |
| 1.2 | Admin Login | None | Create admin_users table, login page |
| 1.3 | Role-Based Access | None | Add role checking middleware |
| 1.4 | Session Management | localStorage | JWT with Supabase |

**Files to Modify:**
- `src/lib/auth.ts` - Replace all localStorage with Supabase
- `src/middleware.ts` - Add role-based route protection
- `src/app/page.tsx` - Update login/register flow

### Category 2: School Management

| # | Feature | Current State | Required Change |
|---|---------|---------------|-----------------|
| 2.1 | School List | None | Create organizations table, list UI |
| 2.2 | Add School | None | Form with EIIN, name, location |
| 2.3 | Edit School | None | Edit form |
| 2.4 | School Status | None | Activate/suspend functionality |
| 2.5 | Access Code | None | Generate unique codes for registration |

**New Database Tables:**
```sql
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_bn TEXT,
  eiin TEXT UNIQUE,
  type TEXT CHECK (type IN ('government','private','ngo')),
  division TEXT,
  district TEXT,
  upazila TEXT,
  status TEXT DEFAULT 'active',
  access_code TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Category 3: Teacher Management

| # | Feature | Current State | Required Change |
|---|---------|---------------|-----------------|
| 3.1 | Teacher List | None | List with search, filter, pagination |
| 3.2 | Approval Queue | None | Pending teachers view |
| 3.3 | Approve/Reject | None | Status update with notification |
| 3.4 | Teacher Status | None | Suspend/activate functionality |
| 3.5 | Teacher Profile | localStorage | View teacher details |

**Database Changes:**
```sql
ALTER TABLE users ADD COLUMN organization_id UUID REFERENCES organizations(id);
ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'pending_approval';
ALTER TABLE users ADD COLUMN approved_by UUID;
ALTER TABLE users ADD COLUMN approved_at TIMESTAMPTZ;
```

### Category 4: School Admin Role

| # | Feature | Current State | Required Change |
|---|---------|---------------|-----------------|
| 4.1 | School Admin Invitation | None | Email invitation system |
| 4.2 | School Admin List | None | List of school admins |
| 4.3 | Scoped Access | None | RLS policies for data isolation |

**New Tables:**
```sql
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT CHECK (role IN ('super_admin', 'school_admin')),
  organization_id UUID REFERENCES organizations(id),
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  organization_id UUID REFERENCES organizations(id),
  role TEXT CHECK (role IN ('school_admin', 'teacher')),
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Category 5: Registration Control

| # | Feature | Current State | Required Change |
|---|---------|---------------|-----------------|
| 5.1 | Registration Mode | Open | Settings: open/approval/invitation/code |
| 5.2 | Default Approval | None | Teacher status = pending_approval |

### Category 6: Audit & Compliance

| # | Feature | Current State | Required Change |
|---|---------|---------------|-----------------|
| 6.1 | Audit Logging | None | Log all admin actions |
| 6.2 | Audit Viewer | None | Search and filter logs |

**New Table:**
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID,
  actor_type TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  organization_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Category 7: Dashboard

| # | Feature | Current State | Required Change |
|---|---------|---------------|-----------------|
| 7.1 | Basic Dashboard | None | Counts: schools, teachers, students |
| 7.2 | Pending Badges | None | Show pending approval count |

---

## Future Features (31 total - Month 3+)

### Phase 4: Operations (Month 3)

| # | Feature | Why Needed |
|---|---------|------------|
| 4.1 | Bulk Teacher Import | Onboard 100s of teachers via CSV |
| 4.2 | Teacher Activity Metrics | Track who's active vs inactive |
| 4.3 | Training Progress Overview | Monitor compliance across teachers |
| 4.4 | Reports Export | Share data with stakeholders (PDF/Excel) |
| 4.5 | System Announcements | Communicate with all teachers |
| 4.6 | Feature Flags | Enable/disable features without code |
| 4.7 | Bulk School Import | Import from government database |

### Phase 5: Analytics (Month 4)

| # | Feature | Why Needed |
|---|---------|------------|
| 5.1 | Advanced Analytics | Detailed charts and trends |
| 5.2 | AI Usage Analytics | Track usage, estimate costs |
| 5.3 | Geographic Dashboard | Map view of schools |
| 5.4 | School Comparison | Compare performance |
| 5.5 | Training Compliance | Track completion rates |
| 5.6 | Student Aggregates | School/district level stats |

### Phase 6: Content CMS (Month 5)

| # | Feature | Why Needed |
|---|---------|------------|
| 6.1 | Subject Management | Add/edit subjects |
| 6.2 | Chapter Management | Manage chapters per subject |
| 6.3 | Topic Management | Manage topics with page ranges |
| 6.4 | Textbook Upload | Upload PDF textbooks |
| 6.5 | Video Management | Add/edit video URLs |
| 6.6 | Training Course CMS | Manage training courses |
| 6.7 | Training Module CMS | Manage modules |
| 6.8 | Training Topic CMS | Manage training content |
| 6.9 | Quiz Question Bank | Manage training quiz questions |
| 6.10 | Media Library | Central asset management |

### Phase 7: Advanced (Month 6+)

| # | Feature | Why Needed |
|---|---------|------------|
| 7.1 | MFA for Admins | Extra security |
| 7.2 | Teacher Impersonation | Debug issues |
| 7.3 | Community Moderation | Review posts |
| 7.4 | Support Tickets | Handle teacher requests |
| 7.5 | Email Templates | Customize notifications |
| 7.6 | Custom Reports | Build ad-hoc reports |
| 7.7 | API Keys | External integrations |
| 7.8 | Scheduled Reports | Auto-send reports |

---

# PART 4: TWO-ROLE SYSTEM

## Role Definitions

### Super Admin (3-5 users)
- **Scope:** All schools, all data
- **Created by:** Database seed
- **Purpose:** Platform management

### School Admin (1-2 per school)
- **Scope:** Only their school
- **Created by:** Super Admin invitation
- **Purpose:** School-level management

## Permission Matrix

| Action | Super Admin | School Admin |
|--------|-------------|--------------|
| **Schools** | | |
| View all schools | Yes | Only their school |
| Create school | Yes | No |
| Edit school | All | Only their school |
| **Teachers** | | |
| View teachers | All | Their school only |
| Approve teachers | All | Their school only |
| Suspend teachers | All | Their school only |
| Delete teachers | Yes | No |
| **Content** | | |
| Manage curriculum | Yes | No |
| Manage training | Yes | No |
| **Analytics** | | |
| Platform analytics | Yes | No |
| School analytics | All | Their school only |
| **System** | | |
| Settings | Yes | No |
| Feature flags | Yes | No |
| Audit logs | All | Their school only |

---

# PART 5: DATA MIGRATION PLAN

## Phase 1: Schema Creation
1. Create new tables (organizations, admin_users, invitations, audit_logs)
2. Add columns to existing tables (organization_id, status, approved_by)
3. Create indexes for performance
4. Enable Row Level Security

## Phase 2: Auth Migration
1. Integrate Supabase Auth
2. Create migration script for existing users:
   - Export from localStorage
   - Import to Supabase Auth
   - Migrate passwords (may need reset)
3. Update all auth.ts functions

## Phase 3: Data Migration
1. Create migration scripts for each localStorage key
2. Run migrations per school/teacher
3. Validate data integrity
4. Switch app to use Supabase

## Phase 4: Cutover
1. Deploy admin portal
2. Disable localStorage writes
3. Monitor for issues
4. Full transition complete

---

# PART 6: IMPLEMENTATION PHASES

## Phase 1: Foundation (Weeks 1-3)

**Deliverables:**
- [ ] Database migration script (new tables)
- [ ] Supabase Auth integration
- [ ] Admin authentication
- [ ] Basic dashboard shell
- [ ] Bilingual UI setup

**Key Files:**
- `supabase/migrations/002_admin_portal.sql`
- `src/lib/auth.ts` (rewrite)
- `src/app/admin/` (new)

## Phase 2: Core Management (Weeks 4-6)

**Deliverables:**
- [ ] School CRUD
- [ ] Teacher list with search
- [ ] Teacher approval workflow
- [ ] Teacher status management

## Phase 3: Roles & Audit (Weeks 7-8)

**Deliverables:**
- [ ] School Admin role
- [ ] School Admin invitation
- [ ] Audit logging
- [ ] Settings page

---

# PART 7: SUCCESS METRICS

## MVP Criteria

| Metric | Target |
|--------|--------|
| Auth security | 0 localStorage for auth |
| Admin actions | Via Supabase Auth JWT |
| School CRUD | Working |
| Teacher approval | Working |
| Data isolation | School Admin sees only their data |
| Audit coverage | 100% admin actions logged |

## Scale Readiness

| Metric | Target |
|--------|--------|
| Schools | 1000+ manageable |
| Teachers | 10,000+ manageable |
| Response time | <2s for lists |
| Availability | 99.9% uptime |

---

# SUMMARY

## What Exists Today
- Complete teacher-facing app with 15+ pages
- 9 AI-powered API routes
- Training system (6 courses, 70+ topics)
- Classroom management
- All data in localStorage (not scalable)

## What Admin Portal Adds
- Server-side authentication
- Multi-school architecture
- Teacher approval workflow
- Role-based access control
- Audit logging
- Analytics dashboard
- Content management (future)

## Timeline
- **MVP:** 2 months (23 features)
- **Operations:** 1 month (7 features)
- **CMS:** 2 months (10 features)
- **Total:** 5 months to full Admin Portal

---

## Next Steps

1. **CEO:** Approve scope and timeline
2. **Tech Team:** Review technical analysis, confirm estimates
3. **Design:** Create wireframes for admin UI
4. **Development:** Start Phase 1 - Authentication migration
