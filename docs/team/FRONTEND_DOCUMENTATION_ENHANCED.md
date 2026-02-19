# Jadupath AI Shohopathi: Enhanced Frontend Documentation

**Executive Summary**: Complete technical documentation for frontend developers with code snippets, flowcharts, and detailed explanations.

**Live Demo**: https://jadupath-ai-shohopathi.vercel.app/

---

## TABLE OF CONTENTS

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Data Storage Systems](#2-data-storage-systems)
3. [Authentication Flow & Logic](#3-authentication-flow--logic)
4. [API Reference & Response Formats](#4-api-reference--response-formats)
5. [Data Models & Type Definitions](#5-data-models--type-definitions)
6. [Feature Logic & Business Rules](#6-feature-logic--business-rules)
7. [Page-by-Page Data Connections](#7-page-by-page-data-connections)
8. [User Journey Flows](#8-user-journey-flows)
9. [State Management Patterns](#9-state-management-patterns)

---

## 1. SYSTEM ARCHITECTURE OVERVIEW

### 1.1 Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 16.1.4 (App Router) | React framework with SSR |
| Styling | Tailwind CSS 4.x | Utility-first CSS |
| Language | TypeScript | Type safety |
| Backend APIs | Next.js API Routes | Serverless functions |
| AI | Google Gemini Pro Vision | Quiz generation, Q&A, OCR |
| Database | Supabase (PostgreSQL) | Chapters, topics, training content |
| Client Storage | localStorage | User data, marks, progress |
| Deployment | Vercel | Serverless hosting |

### 1.2 Architecture Flowchart

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          JADUPATH ARCHITECTURE                          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────┐     ┌─────────────────┐     ┌─────────────────────────────┐
│   Browser   │────▶│   Next.js App   │────▶│   API Routes (Serverless)  │
│   (Client)  │◀────│   (React SSR)   │◀────│   /api/*                    │
└──────┬──────┘     └────────┬────────┘     └─────────────┬───────────────┘
       │                     │                            │
       │                     │                            │
       ▼                     ▼                            ▼
┌─────────────┐     ┌─────────────────┐     ┌─────────────────────────────┐
│ localStorage│     │    Supabase     │     │     Google Gemini AI        │
│ (User Data) │     │   (PostgreSQL)  │     │   (Quiz/Summary/Chat)       │
└─────────────┘     └─────────────────┘     └─────────────────────────────┘
       │                     │
       │                     │
       ▼                     ▼
┌─────────────┐     ┌─────────────────┐
│  - Users    │     │  - Chapters     │
│  - Session  │     │  - Topics       │
│  - Marks    │     │  - Training     │
│  - Progress │     │  - Images       │
└─────────────┘     └─────────────────┘
```

### 1.3 Directory Structure

**File**: Project root structure

```
src/
├── app/                      # PAGES (Next.js App Router)
│   ├── page.tsx              # Login page
│   ├── layout.tsx            # Root layout
│   ├── onboarding/           # First-time setup
│   ├── dashboard/            # Main dashboard
│   ├── students/             # Student management
│   ├── classroom/            # Classroom sessions
│   ├── teach/                # Content delivery
│   ├── training/             # Teacher training
│   ├── reports/              # Reports & analytics
│   ├── profile/              # Teacher profile
│   └── api/                  # API Routes
│       ├── generate-quiz/    # Quiz generation
│       ├── ask/              # AI Q&A
│       ├── generate-summary/ # Summary generation
│       ├── generate-lesson-plan/
│       ├── extract-students/ # OCR student list
│       ├── extract-khata-marks/
│       └── proxy/            # HLS video proxy
│
├── components/               # REUSABLE UI COMPONENTS
│   ├── BottomNav.tsx
│   ├── InteractiveQuiz.tsx
│   ├── HLSVideoPlayer.tsx
│   └── ...
│
├── lib/                      # BUSINESS LOGIC & DATA
│   ├── auth.ts               # Authentication
│   ├── data.ts               # Data models & storage
│   ├── crypto.ts             # Password hashing
│   ├── supabase.ts           # Database client
│   └── apiUtils.ts           # API utilities
│
├── hooks/                    # CUSTOM REACT HOOKS
│   ├── useAuth.ts
│   └── useSummary.ts
│
└── middleware.ts             # Security headers
```

---

## 2. DATA STORAGE SYSTEMS

### 2.1 localStorage Keys (Client-Side)

All user data persists in browser localStorage.

**File**: `src/lib/auth.ts` and `src/lib/data.ts`

| Key | Type | Purpose | Updated By |
|-----|------|---------|------------|
| `shikho_teachers_users` | `User[]` | All registered users with hashed passwords | Registration, Login migration |
| `shikho_current_user` | `SessionUser` | Current logged-in user (NO password) | Login, Logout |
| `shikho_teacher_profiles` | `TeacherProfile[]` | Teacher profile data | Onboarding, Profile edit |
| `shikho_class_students` | `ClassStudents[]` | Students organized by class | Student management |
| `shikho_student_marks` | `StudentMark[]` | Written exam + quiz marks per term | Quiz results, Mark entry |
| `shikho_attendance` | `AttendanceRecord[]` | Daily attendance records | Attendance taking |
| `shikho_quizzes` | `Quiz[]` | Generated quiz questions | Quiz generation |
| `shikho_quiz_sessions` | `QuizSession[]` | Quiz attempts with student responses | Quiz completion |
| `shikho_class_progress` | `ClassProgress[]` | Teaching progress per subject | Topic completion |
| `shikho_completed_topics` | `CompletedTopic[]` | Completed topic tracking | Topic completion |
| `shikho_training_progress` | `TeacherTrainingProgress[]` | Training module completion | Training quiz pass |
| `shikho_activity_dates` | `ActivityRecord[]` | Activity dates for streak calculation | Any activity |
| `shikho_ai_usage` | `AIUsageRecord[]` | AI tool usage tracking | AI tool use |
| `shikho_today_stats` | `TodayClassStats[]` | Daily class statistics | Attendance, Quiz |

### 2.2 localStorage Code Example

**File**: `src/lib/auth.ts:100-109`

```typescript
// Storage keys
const USERS_KEY = "shikho_teachers_users";
const CURRENT_USER_KEY = "shikho_current_user";
const PROFILES_KEY = "shikho_teacher_profiles";
const STUDENTS_KEY = "shikho_class_students";

// Get all users from localStorage
export const getUsers = (): User[] => {
  if (typeof window === "undefined") return [];
  const users = localStorage.getItem(USERS_KEY);
  return safeJSONParse<User[]>(users, []);
};

// Save users to localStorage
const saveUsers = (users: User[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};
```

### 2.3 Supabase (PostgreSQL) - Remote Database

**File**: `src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false, // We're handling our own session management
    autoRefreshToken: false,
  },
});

// Helper to get public URL for storage files
export const getStorageUrl = (bucket: string, path: string): string => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};
```

### 2.4 Supabase Tables

| Table | Columns | Purpose |
|-------|---------|---------|
| `subjects` | id, name, class_id | Subject definitions |
| `chapters` | id, name, class_id, subject_id, display_order | Chapter organization |
| `topics` | id, name, chapter_id, pdf_start_page, pdf_end_page, video_url, video_duration | Topic content |
| `training_courses` | id, name, description, icon, color | Training module definitions |
| `training_chapters` | id, name, course_id, display_order | Training chapter organization |
| `training_topics` | id, name, chapter_id, pdf_url, video_url, quiz_data | Training topic content with quizzes |

### 2.5 Supabase Storage Buckets

| Bucket | Content | URL Pattern |
|--------|---------|-------------|
| `textbook-pages` | NCTB textbook page images | `/{classId}/{subjectId}/{chapterId}/page-{XXX}.jpg` |
| `training-images` | Training module images | `/{courseId}/{chapterId}/{topicId}/page-{XXX}.jpg` |

### 2.6 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           DATA FLOW                                      │
└─────────────────────────────────────────────────────────────────────────┘

                    ┌──────────────────────┐
                    │      CLIENT          │
                    │   (React Browser)    │
                    └──────────┬───────────┘
                               │
           ┌───────────────────┼───────────────────┐
           │                   │                   │
           ▼                   ▼                   ▼
   ┌───────────────┐   ┌───────────────┐   ┌───────────────┐
   │  localStorage │   │   Supabase    │   │  API Routes   │
   │   (Client)    │   │  (PostgreSQL) │   │  (Serverless) │
   └───────┬───────┘   └───────┬───────┘   └───────┬───────┘
           │                   │                   │
           ▼                   ▼                   ▼
   ┌───────────────┐   ┌───────────────┐   ┌───────────────┐
   │ User Session  │   │ Educational   │   │ Gemini AI     │
   │ Marks/Grades  │   │ Content       │   │ (Quiz/Chat/   │
   │ Attendance    │   │ Textbook Imgs │   │  Summary)     │
   │ Quiz Results  │   │ Training Imgs │   │               │
   │ Progress      │   │               │   │               │
   └───────────────┘   └───────────────┘   └───────────────┘
```

---

## 3. AUTHENTICATION FLOW & LOGIC

**File**: `src/lib/auth.ts`

### 3.1 User Types

```typescript
// Full user (stored in shikho_teachers_users)
export interface User {
  id: string;                                    // UUID
  name: string;
  email: string;
  password: string;                              // PBKDF2 hash (salt:hash format)
  teachingType: "primary" | "secondary";
  createdAt: string;                             // ISO date
  onboardingCompleted: boolean;
  studentListingCompleted: boolean;
  isNewUser: boolean;
}

// Session user (stored in shikho_current_user) - NO PASSWORD
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  teachingType: "primary" | "secondary";
  onboardingCompleted: boolean;
  studentListingCompleted: boolean;
  isNewUser: boolean;
}

// Teacher Profile
export interface TeacherProfile {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  profilePicture?: string;                       // URL (not base64)
  schoolName: string;
  district?: string;
  classes: string[];                             // ["4", "5"]
  subjects: string[];                            // ["bangla", "math", ...]
  teachingExperience?: string;
  quizDisplayMax?: 5 | 10 | 20;                  // Quiz marks scale
  updatedAt: string;
}
```

### 3.2 Password Hashing (PBKDF2)

**File**: `src/lib/crypto.ts`

```typescript
/**
 * Secure password hashing using PBKDF2 with unique salt per user
 * Format: salt:hash
 */
export const hashPassword = async (password: string, providedSalt?: string): Promise<string> => {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  // Generate or use provided salt
  const salt = providedSalt || generateSalt();

  // Convert password and salt to buffers
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  const saltBuffer = encoder.encode(salt);

  // Import password as key
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  // Derive bits using PBKDF2
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 100000,     // 100k iterations for security
      hash: 'SHA-256'
    },
    keyMaterial,
    256                       // 256-bit key
  );

  // Convert to hex
  const hashArray = Array.from(new Uint8Array(derivedBits));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

  // Return salt:hash format
  return `${salt}:${hashHex}`;
};
```

### 3.3 Registration Flow

**Flowchart**:
```
┌─────────────────────────────────────────────────────────────────────────┐
│                      REGISTRATION FLOW                                   │
└─────────────────────────────────────────────────────────────────────────┘

    ┌─────────────────────┐
    │  User Enters Data   │
    │  (name, email,      │
    │   password, type)   │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Check Email Exists? │
    └──────────┬──────────┘
               │
       ┌───────┴───────┐
       │               │
    Yes│            No │
       ▼               ▼
    ┌─────────┐   ┌─────────────────────┐
    │ Error:  │   │ Hash Password       │
    │ Email   │   │ (PBKDF2 with salt)  │
    │ Exists  │   └──────────┬──────────┘
    └─────────┘              │
                             ▼
                  ┌─────────────────────┐
                  │ Create User Object  │
                  │ - id: generateId()  │
                  │ - onboarding: false │
                  │ - isNewUser: true   │
                  └──────────┬──────────┘
                             │
                             ▼
                  ┌─────────────────────┐
                  │ Save to localStorage│
                  │ (shikho_teachers_   │
                  │  users)             │
                  └──────────┬──────────┘
                             │
                             ▼
                  ┌─────────────────────┐
                  │ Set Current User    │
                  │ Session (NO password│
                  │ stored in session)  │
                  └──────────┬──────────┘
                             │
                             ▼
                  ┌─────────────────────┐
                  │ Redirect to         │
                  │ /onboarding         │
                  └─────────────────────┘
```

**Code**: `src/lib/auth.ts:113-152`

```typescript
export const registerUser = async (
  name: string,
  email: string,
  password: string,
  teachingType: "primary" | "secondary"
): Promise<{ success: boolean; message: string; user?: User }> => {
  const users = getUsers();

  // Check if email already exists
  const existingUser = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (existingUser) {
    return { success: false, message: "এই ইমেইল দিয়ে আগেই রেজিস্ট্রেশন করা হয়েছে" };
  }

  // Hash password before storing
  const hashedPassword = await hashPassword(password);

  // Create new user
  const newUser: User = {
    id: generateId(),
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    teachingType,
    createdAt: new Date().toISOString(),
    onboardingCompleted: false,
    studentListingCompleted: false,
    isNewUser: true,
  };

  users.push(newUser);
  saveUsers(users);

  // Set as current user
  setCurrentUser(newUser);

  return { success: true, message: "রেজিস্ট্রেশন সফল হয়েছে!", user: newUser };
};
```

### 3.4 Login Flow

**Flowchart**:
```
┌─────────────────────────────────────────────────────────────────────────┐
│                          LOGIN FLOW                                      │
└─────────────────────────────────────────────────────────────────────────┘

    ┌─────────────────────┐
    │  User Enters Email  │
    │  and Password       │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Find User by Email  │
    └──────────┬──────────┘
               │
       ┌───────┴───────┐
       │               │
   Not │            Found
  Found│               │
       ▼               ▼
    ┌─────────┐   ┌─────────────────────┐
    │ Error:  │   │ Verify Password     │
    │ Wrong   │   │ (check hash format) │
    │ Email   │   └──────────┬──────────┘
    └─────────┘              │
                     ┌───────┴───────┐
                     │               │
                 Invalid          Valid
                     │               │
                     ▼               ▼
              ┌─────────┐   ┌─────────────────────┐
              │ Error:  │   │ Check: Legacy Hash? │
              │ Wrong   │   └──────────┬──────────┘
              │Password │              │
              └─────────┘      ┌───────┴───────┐
                               │               │
                            Yes│            No │
                               ▼               │
                    ┌─────────────────┐        │
                    │ Migrate to      │        │
                    │ PBKDF2 format   │        │
                    └────────┬────────┘        │
                             │                 │
                             └────────┬────────┘
                                      │
                                      ▼
                           ┌─────────────────────┐
                           │ Set Session         │
                           │ (SessionUser - NO   │
                           │  password stored)   │
                           └──────────┬──────────┘
                                      │
                                      ▼
                           ┌─────────────────────┐
                           │ Return Success      │
                           │ + Redirect          │
                           └─────────────────────┘
```

**Code**: `src/lib/auth.ts:155-210`

```typescript
export const loginUser = async (
  email: string,
  password: string
): Promise<{ success: boolean; message: string; user?: User }> => {
  const users = getUsers();

  // Find user by email
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (!user) {
    return { success: false, message: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে" };
  }

  // Verify password and migrate legacy formats if needed
  let isPasswordValid = false;

  try {
    // Try to verify with new or legacy hash format
    isPasswordValid = await verifyPassword(password, user.password);

    // If valid and using legacy format, migrate to new format
    if (isPasswordValid && !user.password.includes(':')) {
      // Legacy format detected, migrate to new PBKDF2 format
      const hashedPassword = await hashPassword(password);
      const userIndex = users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex].password = hashedPassword;
        saveUsers(users);
        user.password = hashedPassword;
      }
    }
  } catch (error) {
    // If hashing fails, check plaintext as last resort
    isPasswordValid = user.password === password;

    // If plaintext matches, migrate to new hashed password
    if (isPasswordValid) {
      const hashedPassword = await hashPassword(password);
      const userIndex = users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex].password = hashedPassword;
        saveUsers(users);
        user.password = hashedPassword;
      }
    }
  }

  if (!isPasswordValid) {
    return { success: false, message: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে" };
  }

  setCurrentUser(user);
  return { success: true, message: "লগইন সফল হয়েছে!", user };
};
```

### 3.5 Session Management

**Code**: `src/lib/auth.ts:212-236`

```typescript
// Set current logged in user (WITHOUT password for security)
export const setCurrentUser = (user: User | null): void => {
  if (user) {
    // Store session without password hash
    const sessionUser: SessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      teachingType: user.teachingType,
      onboardingCompleted: user.onboardingCompleted,
      studentListingCompleted: user.studentListingCompleted,
      isNewUser: user.isNewUser,
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

// Get current logged in user (returns SessionUser, not full User with password)
export const getCurrentUser = (): SessionUser | null => {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem(CURRENT_USER_KEY);
  return safeJSONParse<SessionUser | null>(user, null);
};

// Logout user
export const logoutUser = (): void => {
  localStorage.removeItem(CURRENT_USER_KEY);
};
```

### 3.6 Session Check (Every Page Load)

**Pattern used in every protected page**:

```typescript
// Pattern used in every protected page
useEffect(() => {
  const user = getCurrentUser(); // From localStorage
  if (!user) {
    router.push("/");            // Redirect to login
    return;
  }
  if (!user.onboardingCompleted) {
    router.push("/onboarding");  // Redirect to onboarding
    return;
  }
  // Load profile
  const profile = getProfileByUserId(user.id);
  setProfile(profile);
}, [router]);
```

### 3.7 Navigation Flow After Login

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    POST-LOGIN NAVIGATION FLOW                            │
└─────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────┐
                    │  Login Successful   │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │ onboardingCompleted │
                    │       === false?    │
                    └──────────┬──────────┘
                               │
                  ┌────────────┴────────────┐
                  │                         │
               Yes│                      No │
                  ▼                         ▼
       ┌─────────────────┐       ┌─────────────────────┐
       │ /onboarding     │       │ isNewUser === true? │
       └─────────────────┘       └──────────┬──────────┘
                                            │
                               ┌────────────┴────────────┐
                               │                         │
                            Yes│                      No │
                               ▼                         ▼
                    ┌─────────────────┐       ┌─────────────────┐
                    │/students/setup  │       │   /dashboard    │
                    └─────────────────┘       └─────────────────┘
```

---

## 4. API REFERENCE & RESPONSE FORMATS

**Location**: `src/app/api/*/route.ts`

All AI APIs use **Google Gemini Pro Vision** (`gemini-2.0-flash` model).

### 4.1 Rate Limiting

**File**: `src/lib/apiUtils.ts:60-93`

```typescript
interface RateLimitOptions {
  maxRequests?: number;  // Default: 10
  windowMs?: number;     // Default: 60000 (1 minute)
}

export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): { allowed: boolean; remaining: number; resetTime: number } {
  const { maxRequests = 10, windowMs = 60000 } = options;
  const now = Date.now();

  const entry = rateLimitStore.get(identifier);

  if (!entry || now > entry.resetTime) {
    // New window or expired entry
    const resetTime = now + windowMs;
    rateLimitStore.set(identifier, { count: 1, resetTime, lastAccess: now });
    return { allowed: true, remaining: maxRequests - 1, resetTime };
  }

  if (entry.count >= maxRequests) {
    // Rate limit exceeded
    return { allowed: false, remaining: 0, resetTime: entry.resetTime };
  }

  // Increment count
  entry.count++;
  entry.lastAccess = now;
  rateLimitStore.set(identifier, entry);
  return { allowed: true, remaining: maxRequests - entry.count, resetTime: entry.resetTime };
}
```

### 4.2 POST /api/generate-quiz

**Purpose**: Generate MCQ questions from textbook pages

**File**: `src/app/api/generate-quiz/route.ts`

**Rate Limit**: 10 requests/minute per IP

**Request Body**:
```typescript
{
  topicId: string;           // Required
  topicName?: string;
  chapterName?: string;
  classId?: string;          // For fetching textbook images
  subjectId?: string;
  chapterId?: string;
  startPage?: number;        // PDF page range
  endPage?: number;
  questionCount?: number;    // 3-10 (default: 5)
  difficulty?: "easy" | "medium" | "hard";
  isTrainingQuiz?: boolean;  // For training module
  trainingImages?: string[]; // Training image paths
  courseName?: string;
}
```

**Response (Success)**:
```json
{
  "success": true,
  "topicId": "t-01-01",
  "topicName": "রূপময় বাংলাদেশ",
  "chapterName": "রূপময় বাংলাদেশ",
  "questionCount": 5,
  "difficulty": "medium",
  "questions": [
    {
      "id": "q1",
      "question": "বাংলাদেশের জাতীয় ফুল কোনটি?",
      "options": ["শাপলা", "গোলাপ", "জুঁই", "বেলি"],
      "correctAnswer": 0,
      "explanation": "শাপলা বাংলাদেশের জাতীয় ফুল।"
    }
  ]
}
```

**Quiz Generation Flowchart**:
```
┌─────────────────────────────────────────────────────────────────────────┐
│                      QUIZ GENERATION FLOW                                │
└─────────────────────────────────────────────────────────────────────────┘

    ┌─────────────────────┐
    │ Teacher Clicks      │
    │ "কুইজ তৈরি"         │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Open Config Modal   │
    │ - Question count    │
    │ - Difficulty level  │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ POST /api/          │
    │ generate-quiz       │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Rate Limit Check    │──────▶ 429 Error (if exceeded)
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Fetch Textbook      │
    │ Images from         │
    │ Supabase Storage    │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Send to Gemini AI   │
    │ with images + prompt│
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Parse JSON Response │
    │ - Extract questions │
    │ - Add unique IDs    │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Display Interactive │
    │ Quiz Component      │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ On Complete:        │
    │ - saveQuiz()        │
    │ - saveQuizSession() │
    │ - processQuizResults│
    └─────────────────────┘
```

**Core Code**:
```typescript
// System prompt for generating quiz questions
const QUIZ_SYSTEM_PROMPT = `তুমি একজন শিক্ষক সহায়ক যিনি পাঠ্যবইয়ের বিষয়বস্তু থেকে MCQ প্রশ্ন তৈরি করেন।

CRITICAL LANGUAGE INSTRUCTION:
- You MUST write ONLY in Bengali language (বাংলা ভাষা)
- DO NOT use Hindi or Devanagari script

নিয়ম:
- পাঠ্যবইয়ের ছবিতে যা দেখছো তার উপর ভিত্তি করে প্রশ্ন তৈরি করো
- শিশুদের জন্য সহজ ও বোধগম্য ভাষা ব্যবহার করো
- প্রতিটি প্রশ্নে ৪টি অপশন থাকবে
- সঠিক উত্তরের ইনডেক্স দাও (০-৩)

JSON ফরম্যাটে উত্তর দাও:
[
  {"question": "প্রশ্ন?", "options": ["অপশন ১", "অপশন ২", "অপশন ৩", "অপশন ৪"], "correctAnswer": 0, "explanation": "ব্যাখ্যা"}
]`;

export async function POST(request: NextRequest) {
  // Rate limiting
  const clientId = getClientIdentifier(request);
  const rateLimit = checkRateLimit(clientId, { maxRequests: 10, windowMs: 60000 });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন" },
      { status: 429 }
    );
  }

  // ... validation and processing ...

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "models/gemini-2.0-flash",
    systemInstruction: QUIZ_SYSTEM_PROMPT,
  });

  // Fetch textbook images
  const images = await getTextbookImages(classId, subjectId, chapterId, startPage, endPage);
  const imageParts = await getImagePartsForGemini(images.map(img => img.url));

  // Generate with images + text prompt
  const result = await model.generateContent([...imageParts, { text: prompt }]);
  const questions = extractJSONFromAIResponse(result.response.text());

  return NextResponse.json({ success: true, questions });
}
```

### 4.3 POST /api/ask

**Purpose**: AI Q&A chatbot (streaming response)

**File**: `src/app/api/ask/route.ts`

**Rate Limit**: 20 requests/minute per IP

**Request Body**:
```typescript
{
  question: string;          // Required, max 1000 chars
  topicName?: string;
  chapterName?: string;
  chatHistory?: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
  classId?: string;
  subjectId?: string;
  chapterId?: string;
  startPage?: number;
  endPage?: number;
}
```

**Response**: Streaming text (character-by-character)

**Frontend Usage**:
```typescript
const response = await fetch('/api/ask', {
  method: 'POST',
  body: JSON.stringify({ question, topicName, chatHistory })
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const chunk = decoder.decode(value);
  setResponseText(prev => prev + chunk); // Append to state
}
```

### 4.4 POST /api/generate-lesson-plan

**Purpose**: Generate structured lesson plan

**Request Body**:
```typescript
{
  className: string;      // "ক্লাস ৪"
  chapterName: string;
  topicName: string;
  duration: number;       // Minutes: 30, 40, 45, or 60
  classId?: string;
  subjectId?: string;
  chapterId?: string;
  startPage?: number;
  endPage?: number;
}
```

**Response (Success)**:
```json
{
  "success": true,
  "plan": {
    "title": "পাঠ শিরোনাম",
    "objectives": ["শিখনফল ১", "শিখনফল ২"],
    "materials": ["উপকরণ ১", "উপকরণ ২"],
    "activities": [
      {
        "name": "শুরু",
        "duration": "৫ মিনিট",
        "description": "ক্লাস শুরুর কার্যক্রম"
      }
    ],
    "assessment": "মূল্যায়ন পদ্ধতি",
    "homework": "বাড়ির কাজ"
  }
}
```

### 4.5 POST /api/extract-khata-marks

**Purpose**: Extract marks from answer sheet photos using OCR

**Request Body**:
```typescript
{
  images: string[];     // Base64 encoded images (max 5)
  classId: string;
  subjectId?: string;
  term?: 1 | 2 | 3;
  year?: number;
}
```

**Response (Success)**:
```json
{
  "success": true,
  "extractedMarks": [
    {
      "rollNumber": "01",
      "name": "শিক্ষার্থীর নাম",
      "totalMarks": 75,
      "confidence": 0.95
    }
  ],
  "processingNotes": "পর্যালোচনা নোট"
}
```

### 4.6 GET /api/proxy

**Purpose**: Proxy for HLS video streaming (CORS bypass)

**Query Params**: `?url=https://example.com/video.m3u8`

**Response**: Proxied content with CORS headers

---

## 5. DATA MODELS & TYPE DEFINITIONS

### 5.1 Educational Content Types

**File**: `src/lib/data.ts`

```typescript
export interface Topic {
  id: string;
  name: string;
  description?: string;
  pdfStartPage?: number;
  pdfEndPage?: number;
  nctbBook?: {
    title: string;
    pdfUrl: string;
    pages: number;
  };
  video?: {
    title: string;
    url: string;          // HLS stream URL
    duration: string;
    thumbnail?: string;
  };
}

export interface Chapter {
  id: string;
  name: string;
  topics: Topic[];
}

export interface Subject {
  id: string;              // "bangla", "english", "math", "science", "bangladesh"
  name: string;            // Bengali name
  icon: string;            // Emoji
  color: string;           // Tailwind gradient
  bgColor: string;
  textColor: string;
}
```

### 5.2 Student & Assessment Types

```typescript
export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  guardianName?: string;
  guardianPhone?: string;
  classId: string;
  teacherId: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentMark {
  studentId: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  term: 1 | 2 | 3;
  year: number;
  quizMarks: number;        // Average of all quiz marks
  quizCount: number;        // Number of quizzes taken
  classEngagement: number;  // Engagement points
  writtenMarks?: number;    // Written exam marks (max 80)
  practicalMarks?: number;
  totalMarks?: number;
  lastUpdated: string;
}

export interface QuizSession {
  id: string;
  quizId: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  date: string;
  responses: StudentQuizResponse[];
  totalQuestions: number;
  isOptional?: boolean;
  topicName?: string;
  chapterName?: string;
}

export interface StudentQuizResponse {
  studentId: string;
  questionId: string;
  selectedAnswer: number;
  isCorrect: boolean;
}
```

### 5.3 Training Types

**File**: `src/lib/training-types.ts`

```typescript
export interface TrainingTopic {
  id: string;
  name: string;
  duration: string;         // "১০ মিনিট"
  description?: string;
  images?: string[];        // Array of image paths
  pdfUrl?: string;
  videoUrl?: string | null; // YouTube embed URL
  video?: {
    url: string;
    duration: string;
  };
  quiz?: QuizQuestion[];    // Embedded quiz questions
}

export interface TrainingChapter {
  id: string;
  name: string;
  displayOrder?: number;
  topics: TrainingTopic[];
}

export interface TrainingCourse {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;            // Tailwind gradient
  chapters: TrainingChapter[];
}

export interface TeacherTrainingProgress {
  teacherId: string;
  courseId: string;
  chapterId: string;
  topicId: string;
  completed: boolean;
  quizScore?: number;
  completedAt?: string;
  attempts: number;
}
```

---

## 6. FEATURE LOGIC & BUSINESS RULES

### 6.1 Term Calculation

**File**: `src/lib/data.ts`

```typescript
// Term dates (Bangladesh academic year)
export const TERM_DATES: TermDates[] = [
  { termNumber: 1, name: "প্রথম সাময়িক", startMonth: 0, startDay: 1, endMonth: 3, endDay: 30 },  // Jan-Apr
  { termNumber: 2, name: "দ্বিতীয় সাময়িক", startMonth: 4, startDay: 1, endMonth: 7, endDay: 31 },  // May-Aug
  { termNumber: 3, name: "বার্ষিক", startMonth: 8, startDay: 1, endMonth: 11, endDay: 31 },       // Sep-Dec
];

export const getCurrentTerm = (): 1 | 2 | 3 => {
  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();

  for (const term of TERM_DATES) {
    const isAfterStart = month > term.startMonth ||
      (month === term.startMonth && day >= term.startDay);
    const isBeforeEnd = month < term.endMonth ||
      (month === term.endMonth && day <= term.endDay);

    if (isAfterStart && isBeforeEnd) {
      return term.termNumber;
    }
  }

  return 1; // Default to first term
};
```

### 6.2 Quiz Marks Processing

**File**: `src/lib/data.ts:1279-1325`

```typescript
/**
 * Process quiz results and update marks for all students
 *
 * @param quizSession - The completed quiz session with all student responses
 * @param questions - Array of quiz questions with correct answers
 * @param normalizeToMax - Normalize scores to this maximum (5, 10, or 20). Default: 10
 */
export const processQuizResults = (
  quizSession: QuizSession,
  questions: QuizQuestion[],
  normalizeToMax: 5 | 10 | 20 = 10
): void => {
  const { responses, classId, subjectId, teacherId } = quizSession;

  // Group responses by student
  const studentResponses = responses.reduce((acc, response) => {
    if (!acc[response.studentId]) {
      acc[response.studentId] = [];
    }
    acc[response.studentId].push(response);
    return acc;
  }, {} as Record<string, StudentQuizResponse[]>);

  // Process each student's responses
  for (const [studentId, studentAnswers] of Object.entries(studentResponses)) {
    let correctCount = 0;

    // Count correct answers
    for (const answer of studentAnswers) {
      if (answer.isCorrect) {
        correctCount++;
      }
    }

    // Calculate raw score
    const totalQuestions = questions.length;

    // Normalize to desired maximum (e.g., 4/5 correct → 8/10)
    const normalizedScore = (correctCount / totalQuestions) * normalizeToMax;

    // Round to 2 decimal places
    const finalScore = Math.round(normalizedScore * 100) / 100;

    // Update marks for this student
    updateQuizMarks(studentId, classId, subjectId, teacherId, finalScore);
  }
};
```

**Quiz Processing Flowchart**:
```
┌─────────────────────────────────────────────────────────────────────────┐
│                   QUIZ MARKS PROCESSING                                  │
└─────────────────────────────────────────────────────────────────────────┘

    ┌─────────────────────┐
    │ Quiz Completed      │
    │ (all students done) │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ processQuizResults()│
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Group responses     │
    │ by studentId        │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ For each student:   │
    │ - Count correct     │
    │ - Calculate score   │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Normalize score     │
    │ (e.g., 4/5 → 8/10)  │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ updateQuizMarks()   │
    │ - Get existing marks│
    │ - Calculate average │
    │ - Save to storage   │
    └─────────────────────┘
```

### 6.3 Grade Calculation

```typescript
export const calculateGrade = (marks: number): string => {
  if (marks >= 80) return "A+";
  if (marks >= 70) return "A";
  if (marks >= 60) return "A-";
  if (marks >= 50) return "B";
  if (marks >= 40) return "C";
  if (marks >= 33) return "D";
  return "F";
};
```

### 6.4 Activity Streak Calculation

**File**: `src/lib/data.ts:1045-1082`

```typescript
/**
 * Calculates the consecutive activity streak days for a teacher
 */
export const getActivityStreakDays = (teacherId: string): number => {
  if (typeof window === "undefined") return 0;

  const data = localStorage.getItem(ACTIVITY_DATES_KEY);
  const allRecords: ActivityRecord[] = data ? JSON.parse(data) : [];

  const record = allRecords.find(r => r.teacherId === teacherId);
  if (!record || record.dates.length === 0) return 0;

  // Sort dates in descending order (most recent first)
  const sortedDates = [...record.dates].sort((a, b) => b.localeCompare(a));

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // Check if user was active today or yesterday (streak continues)
  if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
    return 0; // Streak broken
  }

  let streak = 1;
  let currentDate = new Date(sortedDates[0]);

  for (let i = 1; i < sortedDates.length; i++) {
    const prevDate = new Date(currentDate);
    prevDate.setDate(prevDate.getDate() - 1);
    const prevDateStr = prevDate.toISOString().split('T')[0];

    if (sortedDates[i] === prevDateStr) {
      streak++;
      currentDate = prevDate;
    } else {
      break; // Gap found, streak ends
    }
  }

  return streak;
};
```

**Activity Recorded On**:
- Attendance taking
- Quiz completion
- Training topic completion
- AI tool usage

### 6.5 Training Progress & Unlock Logic

**File**: `src/lib/data.ts:1576-1600`

```typescript
export const isTopicUnlocked = (
  teacherId: string,
  courseId: string,
  chapterId: string,
  topicId: string
): boolean => {
  const course = TRAINING_COURSES.find(c => c.id === courseId);
  if (!course) return false;

  // Build flat list of all topics in order
  const allTopics: { courseId: string; chapterId: string; topicId: string }[] = [];
  course.chapters.forEach(chapter => {
    chapter.topics.forEach(topic => {
      allTopics.push({ courseId: course.id, chapterId: chapter.id, topicId: topic.id });
    });
  });

  const currentIndex = allTopics.findIndex(
    t => t.courseId === courseId && t.chapterId === chapterId && t.topicId === topicId
  );

  // First topic is always unlocked
  if (currentIndex === 0) return true;

  // Otherwise, previous topic must be completed
  const previousTopic = allTopics[currentIndex - 1];
  return isTrainingTopicCompleted(
    teacherId,
    previousTopic.courseId,
    previousTopic.chapterId,
    previousTopic.topicId
  );
};
```

**Training Unlock Flowchart**:
```
┌─────────────────────────────────────────────────────────────────────────┐
│                  TRAINING TOPIC UNLOCK LOGIC                             │
└─────────────────────────────────────────────────────────────────────────┘

    ┌─────────────────────┐
    │ User tries to       │
    │ access topic        │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ isTopicUnlocked()?  │
    └──────────┬──────────┘
               │
       ┌───────┴───────┐
       │               │
   First│           Not│ First
   Topic│              │
       ▼               ▼
    ┌─────────┐   ┌─────────────────────┐
    │ UNLOCKED│   │ Check: Previous     │
    │ (always)│   │ topic completed?    │
    └─────────┘   └──────────┬──────────┘
                             │
                  ┌──────────┴──────────┐
                  │                     │
               Yes│                  No │
                  ▼                     ▼
           ┌───────────┐         ┌───────────┐
           │ UNLOCKED  │         │  LOCKED   │
           └───────────┘         │ (show 🔒) │
                                 └───────────┘

    ┌─────────────────────────────────────────────────────────────────────┐
    │  COMPLETION REQUIREMENT: Quiz Score >= 80%                          │
    │                                                                      │
    │  Below 80% → recordFailedQuizAttempt() → Can retry                  │
    │  80%+ → completeTrainingTopic() → Next topic unlocked               │
    └─────────────────────────────────────────────────────────────────────┘
```

---

## 7. PAGE-BY-PAGE DATA CONNECTIONS

### 7.1 Login/Register Page (/)

**File**: `src/app/page.tsx`

| Data Source | Function | Purpose |
|------------|----------|---------|
| localStorage | `getCurrentUser()` | Check existing session |
| localStorage | `registerUser()` | Create new account |
| localStorage | `loginUser()` | Authenticate user |

**Navigation Logic**:
```
If logged in:
  └── onboardingCompleted === false → /onboarding
  └── isNewUser === true → /students/setup
  └── else → /dashboard
```

### 7.2 Dashboard Page (/dashboard)

**File**: `src/app/dashboard/page.tsx`

| Data Source | Function | Purpose |
|------------|----------|---------|
| localStorage | `getCurrentUser()` | User session |
| localStorage | `getProfileByUserId()` | Profile with classes |
| localStorage | `getNextTopicToLearn()` | Next training topic |
| localStorage | `getCourseCompletionStats()` | Training progress |
| localStorage | `getActivityStreakDays()` | Streak count |
| localStorage | `getAIToolUsageCount()` | AI usage count |

**Dashboard Data Flow**:
```
┌─────────────────────────────────────────────────────────────────────────┐
│                      DASHBOARD DATA FLOW                                 │
└─────────────────────────────────────────────────────────────────────────┘

    ┌─────────────────────┐
    │ Page Load           │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐     ┌───────────────────────────────┐
    │ getCurrentUser()    │────▶│ Session User (id, name, etc.) │
    └──────────┬──────────┘     └───────────────────────────────┘
               │
               ▼
    ┌─────────────────────┐     ┌───────────────────────────────┐
    │ getProfileByUserId()│────▶│ Classes: ["4", "5"]           │
    └──────────┬──────────┘     │ Subjects: ["bangla", "math"]  │
               │                └───────────────────────────────┘
               ▼
    ┌─────────────────────┐     ┌───────────────────────────────┐
    │ For each class:     │────▶│ Class Cards with:             │
    │ getStudentsForClass │     │ - Student count               │
    └──────────┬──────────┘     │ - Today's stats               │
               │                └───────────────────────────────┘
               ▼
    ┌─────────────────────┐     ┌───────────────────────────────┐
    │ Training Stats:     │────▶│ - Next topic to learn         │
    │ - getNextTopic      │     │ - Modules completed           │
    │ - getCourseStats    │     │ - Videos watched              │
    │ - getStreakDays     │     │ - Activity streak             │
    └─────────────────────┘     └───────────────────────────────┘
```

### 7.3 Teaching Page (/teach/[classId]/[subjectId]/[chapterId]/[topicId])

**File**: `src/app/teach/[classId]/[subjectId]/[chapterId]/[topicId]/page.tsx`

| Data Source | Function | Purpose |
|------------|----------|---------|
| Supabase | `getCachedChapters()` | Chapter & topic data |
| Supabase Storage | Textbook images | Displayed in viewer |
| API | `POST /api/generate-quiz` | Generate quiz |
| API | `POST /api/generate-summary` | Generate summary |
| API | `POST /api/generate-lesson-plan` | Generate lesson plan |
| API | `POST /api/ask` | AI Q&A chat |
| localStorage | `saveQuiz()` | Save generated quiz |
| localStorage | `saveQuizSession()` | Save quiz results |
| localStorage | `trackAIToolUsage()` | Track AI usage |

**Image Loading Logic**:
```typescript
// Textbook images from Supabase Storage
const imageUrl = `${SUPABASE_URL}/storage/v1/object/public/textbook-pages/${classId}/${subjectId}/${chapterId}/page-${pageNum.toString().padStart(3, '0')}.jpg`;
```

### 7.4 Training Topic Page (/training/[courseId]/[chapterId]/[topicId])

| Data Source | Function | Purpose |
|------------|----------|---------|
| Supabase | Training topic data | PDF, video, quiz |
| Supabase Storage | Training images | For quiz generation |
| API | `POST /api/generate-quiz` | Generate quiz (isTrainingQuiz: true) |
| localStorage | `isTopicUnlocked()` | Check if accessible |
| localStorage | `completeTrainingTopic()` | Mark complete if pass |
| localStorage | `recordFailedQuizAttempt()` | Track failed attempts |

**Quiz Pass Logic**:
- **80% or higher** → Topic completed, next unlocked
- **Below 80%** → Can retry immediately

### 7.5 Reports Page (/reports)

**File**: `src/app/reports/page.tsx`

| Data Source | Function | Purpose |
|------------|----------|---------|
| localStorage | `getStudentsForClass()` | Student list |
| localStorage | `getClassMarks()` | All marks for class |
| localStorage | `getAttendanceForClass()` | Attendance records |
| API | `POST /api/extract-khata-marks` | OCR marks extraction |

---

## 8. USER JOURNEY FLOWS

### 8.1 New User Complete Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     NEW USER COMPLETE FLOW                               │
└─────────────────────────────────────────────────────────────────────────┘

1. LANDING PAGE (/)
   ┌─────────────────────────────────────────────────────────────────────┐
   │ User sees login/register tabs                                        │
   │ → Clicks "নতুন অ্যাকাউন্ট"                                           │
   │ → Fills: Name, Teaching Type, Email, Password                        │
   │ → Clicks "অ্যাকাউন্ট তৈরি করুন"                                       │
   │   ├── registerUser() creates account                                 │
   │   ├── setCurrentUser() sets session                                  │
   │   └── Redirect to /onboarding                                        │
   └─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
2. ONBOARDING (/onboarding)
   ┌─────────────────────────────────────────────────────────────────────┐
   │ → Fills: School name, District, Phone                                │
   │ → Selects: Classes (৪, ৫), Subjects                                  │
   │ → Selects: Teaching experience                                       │
   │ → Clicks "সংরক্ষণ করুন"                                              │
   │   ├── saveTeacherProfile() saves data                                │
   │   ├── completeOnboarding() updates user                              │
   │   └── Redirect to /students/setup                                    │
   └─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
3. STUDENT SETUP (/students/setup)
   ┌─────────────────────────────────────────────────────────────────────┐
   │ Option A: Add manually                                               │
   │   → Click "নতুন শিক্ষার্থী যোগ করুন"                                  │
   │   → Fill name, roll number                                           │
   │   → addStudent() saves                                               │
   │                                                                      │
   │ Option B: OCR import                                                 │
   │   → Upload student list photo                                        │
   │   → /api/extract-students processes                                  │
   │   → Review & confirm                                                 │
   │   → addMultipleStudents() saves                                      │
   │                                                                      │
   │ Option C: Skip                                                       │
   │   → Click "পরে করব"                                                  │
   │   → skipStudentListing() updates user                                │
   │   → Redirect to /dashboard                                           │
   └─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
4. DASHBOARD (/dashboard)
   ┌─────────────────────────────────────────────────────────────────────┐
   │ User sees class cards, training stats                                │
   │ Ready to use all features                                            │
   └─────────────────────────────────────────────────────────────────────┘
```

### 8.2 Teaching a Lesson Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    TEACHING A LESSON FLOW                                │
└─────────────────────────────────────────────────────────────────────────┘

DASHBOARD
    │
    └──▶ Click class card (e.g., "চতুর্থ শ্রেণি")
         │
         ▼
CLASSROOM (/classroom/4)
    │
    └──▶ Take attendance (mark present/absent)
    │    └── saveTodayAttendance() saves to localStorage
    │    └── recordActivity() updates streak
    │
    └──▶ Click subject (e.g., "গণিত")
         │
         ▼
SUBJECT PAGE (/teach/4/math)
    │
    └──▶ See all chapters
    │
    └──▶ Click chapter → See topics
    │
    └──▶ Click topic
         │
         ▼
TEACHING MODULE (/teach/4/math/ch-01/t-01-01)
    │
    ├──▶ Tab 1: মূলবই (Textbook)
    │    └── Load images from Supabase Storage
    │    └── Display page navigation
    │
    ├──▶ Tab 2: ভিডিও (Video)
    │    └── HLS player using hls.js
    │    └── /api/proxy handles CORS
    │
    └──▶ Tab 3: জাদু সহায়ক (AI Chat)
         └── /api/ask with topic context
         └── Streaming response display

AI TOOLS (Bottom toolbar):
    │
    ├──▶ কুইজ তৈরি
    │    └── Open modal: count, difficulty
    │    └── POST /api/generate-quiz
    │    └── Display InteractiveQuiz component
    │    └── On complete: processQuizResults()
    │
    ├──▶ সারাংশ
    │    └── POST /api/generate-summary
    │    └── Display in modal
    │
    └──▶ পাঠ পরিকল্পনা
         └── POST /api/generate-lesson-plan
         └── Display structured plan
```

---

## 9. STATE MANAGEMENT PATTERNS

### 9.1 Page-Level State Pattern

Every page follows this pattern:

```typescript
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, getProfileByUserId } from "@/lib/auth";
import { LoadingSpinner } from "@/components";

export default function SomePage() {
  const router = useRouter();

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  // User/auth state
  const [user, setUser] = useState<SessionUser | null>(null);
  const [profile, setProfile] = useState<TeacherProfile | null>(null);

  // Page-specific state
  const [data, setData] = useState<DataType | null>(null);

  // Auth check on mount
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push("/");
      return;
    }
    if (!currentUser.onboardingCompleted) {
      router.push("/onboarding");
      return;
    }

    setUser(currentUser);
    const userProfile = getProfileByUserId(currentUser.id);
    setProfile(userProfile);
    setIsLoading(false);
  }, [router]);

  // Memoized computed values (performance optimization)
  const computedValue = useMemo(() => {
    if (!user) return null;
    return expensiveCalculation(user.id);
  }, [user]);

  // Loading state
  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      {/* Page content */}
    </div>
  );
}
```

### 9.2 Real-time Updates Pattern

Used for activity streak and AI usage tracking:

```typescript
// Activity streak and AI usage with real-time updates
const [streakDays, setStreakDays] = useState(0);
const [aiUsageCount, setAiUsageCount] = useState(0);

useEffect(() => {
  if (!user) return;

  // Initial fetch
  setStreakDays(getActivityStreakDays(user.id));
  setAiUsageCount(getAIToolUsageCount(user.id));

  // Listen for activity updates (custom events)
  const handleActivityUpdate = (event: CustomEvent) => {
    if (event.detail?.teacherId === user.id) {
      setStreakDays(getActivityStreakDays(user.id));
    }
  };

  const handleAIUsageUpdate = (event: CustomEvent) => {
    if (event.detail?.teacherId === user.id) {
      setAiUsageCount(getAIToolUsageCount(user.id));
      setStreakDays(getActivityStreakDays(user.id));
    }
  };

  window.addEventListener('activityUpdated', handleActivityUpdate as EventListener);
  window.addEventListener('aiUsageUpdated', handleAIUsageUpdate as EventListener);

  return () => {
    window.removeEventListener('activityUpdated', handleActivityUpdate as EventListener);
    window.removeEventListener('aiUsageUpdated', handleAIUsageUpdate as EventListener);
  };
}, [user]);
```

### 9.3 Custom Event Dispatch

When activity occurs, dispatch events for real-time updates:

```typescript
// In data.ts - recordActivity function
export const recordActivity = (teacherId: string): void => {
  // ... save activity ...

  // Dispatch custom event for real-time updates
  window.dispatchEvent(new CustomEvent('activityUpdated', {
    detail: { teacherId }
  }));
};

// In data.ts - trackAIToolUsage function
export const trackAIToolUsage = (teacherId: string, toolName: string): void => {
  // ... save usage ...

  // Dispatch custom event for real-time updates
  window.dispatchEvent(new CustomEvent('aiUsageUpdated', {
    detail: { teacherId, toolName }
  }));
};
```

---

## APPENDIX: KEY FILE REFERENCES

| Section | Source Files |
|---------|-------------|
| Authentication | `src/lib/auth.ts`, `src/lib/crypto.ts` |
| Data Models | `src/lib/data.ts`, `src/lib/training-types.ts` |
| Supabase | `src/lib/supabase.ts`, `src/lib/content.ts` |
| Quiz API | `src/app/api/generate-quiz/route.ts` |
| Ask API | `src/app/api/ask/route.ts` |
| Dashboard | `src/app/dashboard/page.tsx` |
| Teaching | `src/app/teach/[classId]/[subjectId]/[chapterId]/[topicId]/page.tsx` |
| Training | `src/app/training/[courseId]/[chapterId]/[topicId]/page.tsx` |
| Components | `src/components/InteractiveQuiz.tsx`, `src/components/HLSVideoPlayer.tsx` |
| API Utilities | `src/lib/apiUtils.ts` |

---

**Document Generated**: February 2025
**Codebase Version**: Jadupath AI Shohopathi
