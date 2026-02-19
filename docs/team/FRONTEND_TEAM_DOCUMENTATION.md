# Jadupath AI Shohopathi: Frontend Team Documentation

> **For:** Frontend Developers
> **Last Updated:** February 2025
> **Version:** 2.0

---

## How to Use This Document

This documentation is specifically designed for **frontend developers** working on the Jadupath Teacher SaaS platform. It covers:

- Project structure and component architecture
- State management patterns
- How to consume backend APIs
- UI/UX guidelines
- Mermaid flowcharts (exportable to images)

### Exporting Mermaid Diagrams to Images

All flowcharts in this doc use Mermaid.js syntax. To export them:

1. **Online:** Visit [mermaid.live](https://mermaid.live), paste the code, download PNG/SVG
2. **CLI:** Install `npm install -g @mermaid-js/mermaid-cli`, then run `mmdc -i diagram.mmd -o diagram.png`
3. **VSCode:** Install "Markdown Preview Mermaid Support" extension

---

## Table of Contents

1. [Tech Stack Overview](#1-tech-stack-overview)
2. [Project Structure](#2-project-structure)
3. [Component Architecture](#3-component-architecture)
4. [Custom Hooks](#4-custom-hooks)
5. [State Management](#5-state-management)
6. [Page-by-Page Guide](#6-page-by-page-guide)
7. [API Consumption Patterns](#7-api-consumption-patterns)
8. [UI/UX Guidelines](#8-uiux-guidelines)
9. [Frontend-Backend Connection](#9-frontend-backend-connection)
10. [Flowcharts](#10-flowcharts)

---

## 1. Tech Stack Overview

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 16.1.4 | React framework with App Router & SSR |
| **TypeScript** | 5.x | Type safety |
| **Tailwind CSS** | 4.x | Utility-first styling |
| **Supabase Client** | Latest | Database queries & storage access |
| **HLS.js** | Latest | Video streaming |
| **React** | 19.x | UI library |

### Key Next.js Features Used

- **App Router** (`src/app/`) - File-based routing
- **Server Components** - Not used (all pages are `"use client"`)
- **API Routes** - Backend endpoints in `src/app/api/`
- **Dynamic Routes** - `[classId]`, `[subjectId]`, etc.

---

## 2. Project Structure

```
src/
├── app/                          # PAGES (Next.js App Router)
│   ├── page.tsx                  # Login/Register page (/)
│   ├── layout.tsx                # Root layout (wraps all pages)
│   ├── globals.css               # Global styles, animations
│   │
│   ├── onboarding/page.tsx       # Teacher profile setup
│   ├── dashboard/page.tsx        # Main dashboard
│   ├── students/                 # Student management
│   │   ├── page.tsx              # Student list
│   │   └── setup/page.tsx        # Initial student setup
│   ├── classroom/[classId]/      # Classroom session
│   ├── teach/                    # Teaching module
│   │   └── [classId]/[subjectId]/[chapterId]/[topicId]/page.tsx
│   ├── training/                 # Teacher training
│   │   └── [courseId]/[chapterId]/[topicId]/page.tsx
│   ├── reports/page.tsx          # Reports & analytics
│   ├── profile/page.tsx          # Teacher profile
│   ├── ai/page.tsx               # Standalone AI tools
│   ├── community/page.tsx        # Teacher community
│   │
│   └── api/                      # Backend API routes (see Backend docs)
│
├── components/                   # REUSABLE UI COMPONENTS
│   ├── index.ts                  # Barrel exports
│   ├── BottomNav.tsx             # Bottom navigation bar
│   ├── InteractiveQuiz.tsx       # Quiz display & submission
│   ├── HLSVideoPlayer.tsx        # Video player with HLS
│   ├── LoadingSpinner.tsx        # Loading indicator
│   ├── Skeleton.tsx              # Skeleton loaders
│   ├── Toast.tsx                 # Toast notifications
│   ├── ErrorBoundary.tsx         # Error handling wrapper
│   ├── QuizConfigModal.tsx       # Quiz settings modal
│   ├── KhataOCRModal.tsx         # OCR marks extraction
│   ├── AvatarSelector.tsx        # Profile avatar picker
│   ├── ConfirmDialog.tsx         # Confirmation dialogs
│   ├── AIThinking.tsx            # AI loading animation
│   ├── ShikhoHeader.tsx          # App header
│   ├── CastButton.tsx            # Chromecast button
│   ├── NoticeBar.tsx             # Notice/alert bar
│   └── Providers.tsx             # App-level providers
│
├── hooks/                        # CUSTOM REACT HOOKS
│   ├── index.ts                  # Barrel exports
│   ├── useAuth.ts                # Authentication hook
│   ├── useSummary.ts             # AI summary hook
│   └── useChromecast.ts          # Chromecast integration
│
├── lib/                          # UTILITIES & DATA LAYER
│   ├── auth.ts                   # Authentication functions
│   ├── data.ts                   # Data models, constants, storage
│   ├── supabase.ts               # Supabase client
│   ├── content.ts                # Content fetching with cache
│   ├── crypto.ts                 # Password hashing (PBKDF2)
│   ├── validation.ts             # Input validation
│   ├── storage.ts                # Storage utilities
│   ├── pdfGenerator.ts           # PDF generation
│   ├── training-types.ts         # Training type definitions
│   ├── training-content.ts       # Training content data
│   └── avatars.ts                # Avatar configurations
│
├── contexts/                     # REACT CONTEXTS
│   └── CastContext.tsx           # Chromecast context
│
├── types/                        # TYPE DEFINITIONS
│   ├── chromecast.d.ts           # Chromecast types
│   └── presentation-api.d.ts     # Presentation API types
│
└── middleware.ts                 # Security headers
```

---

## 3. Component Architecture

### 3.1 Component Hierarchy

```mermaid
graph TD
    A[layout.tsx] --> B[Providers.tsx]
    B --> C[ErrorBoundary.tsx]
    C --> D[Page Components]
    D --> E[BottomNav.tsx]

    D --> F[Shared Components]
    F --> G[LoadingSpinner]
    F --> H[Toast]
    F --> I[Skeleton]
    F --> J[ConfirmDialog]

    D --> K[Feature Components]
    K --> L[InteractiveQuiz]
    K --> M[HLSVideoPlayer]
    K --> N[QuizConfigModal]
    K --> O[KhataOCRModal]
```

### 3.2 Component Reference

| Component | File | Purpose | Props |
|-----------|------|---------|-------|
| `BottomNav` | `BottomNav.tsx` | Navigation bar | Hidden on login, classroom, teach pages |
| `LoadingSpinner` | `LoadingSpinner.tsx` | Loading indicator | `size`, `fullScreen`, `message` |
| `InteractiveQuiz` | `InteractiveQuiz.tsx` | Quiz display & answer collection | `questions`, `students`, `onComplete` |
| `HLSVideoPlayer` | `HLSVideoPlayer.tsx` | Video player with HLS streaming | `url`, `title`, `onProgress` |
| `Toast` | `Toast.tsx` | Notifications | Used with `useToast` hook |
| `Skeleton` | `Skeleton.tsx` | Loading placeholders | `width`, `height`, `variant` |
| `QuizConfigModal` | `QuizConfigModal.tsx` | Quiz settings (count, difficulty) | `onGenerate`, `isOpen` |
| `KhataOCRModal` | `KhataOCRModal.tsx` | OCR marks extraction wizard | `classId`, `students`, `onSave` |
| `ConfirmDialog` | `ConfirmDialog.tsx` | Confirmation modals | `title`, `message`, `onConfirm` |
| `AIThinking` | `AIThinking.tsx` | AI processing animation | `message` |

### 3.3 Component Code Example: LoadingSpinner

**File:** `src/components/LoadingSpinner.tsx`

```typescript
interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";      // Spinner size
  fullScreen?: boolean;           // Cover entire screen
  message?: string;               // Optional loading message
}

export function LoadingSpinner({
  size = "md",
  fullScreen = false,
  message
}: LoadingSpinnerProps) {
  // Size classes mapping
  const sizeClasses = {
    sm: "w-5 h-5",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      {/* Animated spinner using Tailwind */}
      <div className={`${sizeClasses[size]} animate-spin rounded-full
        border-4 border-gray-200 border-t-pink-500`} />
      {message && (
        <p className="text-sm text-gray-600">{message}</p>
      )}
    </div>
  );

  // If fullScreen, center on page with backdrop
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center
        bg-white/80 backdrop-blur-sm z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}
```

**Usage:**
```tsx
// Basic spinner
<LoadingSpinner />

// Large spinner with message
<LoadingSpinner size="lg" message="Loading..." />

// Full screen loading
<LoadingSpinner fullScreen message="Please wait..." />
```

---

## 4. Custom Hooks

### 4.1 useAuth Hook

**File:** `src/hooks/useAuth.ts`

**Purpose:** Manages authentication state and provides user/profile data

```typescript
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, getProfileByUserId, SessionUser, TeacherProfile } from "@/lib/auth";

export function useAuth() {
  const router = useRouter();

  // State for user and profile
  const [user, setUser] = useState<SessionUser | null>(null);
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const currentUser = getCurrentUser();

    if (!currentUser) {
      // No session - redirect to login
      router.push("/");
      return;
    }

    if (!currentUser.onboardingCompleted) {
      // Onboarding not done - redirect
      router.push("/onboarding");
      return;
    }

    // Session valid - load profile
    setUser(currentUser);
    const userProfile = getProfileByUserId(currentUser.id);
    setProfile(userProfile);
    setIsLoading(false);
  }, [router]);

  return { user, profile, isLoading };
}
```

**Usage in Pages:**
```tsx
"use client";
import { useAuth } from "@/hooks";
import { LoadingSpinner } from "@/components";

export default function DashboardPage() {
  const { user, profile, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div>
      <h1>Welcome, {user?.name}</h1>
      <p>School: {profile?.schoolName}</p>
    </div>
  );
}
```

### 4.2 useChromecast Hook

**File:** `src/hooks/useChromecast.ts`

**Purpose:** Manages Chromecast device discovery and casting

```typescript
export function useChromecast() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isCasting, setIsCasting] = useState(false);
  const [castSession, setCastSession] = useState<any>(null);

  // Check for Cast API availability
  useEffect(() => {
    if (typeof window !== "undefined" && window.chrome?.cast) {
      setIsAvailable(true);
    }
  }, []);

  // Start casting content
  const startCasting = async (contentUrl: string, contentType: string) => {
    // Implementation details...
  };

  // Stop casting
  const stopCasting = () => {
    castSession?.stop();
    setIsCasting(false);
    setCastSession(null);
  };

  return { isAvailable, isCasting, startCasting, stopCasting };
}
```

---

## 5. State Management

### 5.1 localStorage Keys

All user data is stored in browser localStorage. Here are the keys:

| Key | Type | Purpose | Read By | Written By |
|-----|------|---------|---------|------------|
| `shikho_teachers_users` | `User[]` | All registered users | Login | Registration |
| `shikho_current_user` | `SessionUser` | Current session (NO password) | All pages | Login/Logout |
| `shikho_teacher_profiles` | `TeacherProfile[]` | Teacher profiles | Dashboard, Profile | Onboarding |
| `shikho_class_students` | `ClassStudents[]` | Students by class | Classroom, Reports | Student management |
| `shikho_student_marks` | `StudentMark[]` | Student marks | Reports | Quiz, Manual entry |
| `shikho_attendance` | `AttendanceRecord[]` | Attendance records | Reports | Classroom |
| `shikho_quizzes` | `Quiz[]` | Generated quizzes | Classroom | Quiz generation |
| `shikho_quiz_sessions` | `QuizSession[]` | Quiz attempts | Reports | Quiz completion |
| `shikho_training_progress` | `TeacherTrainingProgress[]` | Training completion | Training | Quiz pass |
| `shikho_activity_dates` | `ActivityRecord[]` | Activity streak | Dashboard | Any activity |
| `shikho_ai_usage` | `AIUsageRecord[]` | AI tool usage | Dashboard | AI tool use |

### 5.2 Reading/Writing localStorage

**File:** `src/lib/auth.ts`

```typescript
import { safeJSONParse } from "./validation";

// Storage keys
const USERS_KEY = "shikho_teachers_users";
const CURRENT_USER_KEY = "shikho_current_user";

// READING: Get all users from localStorage
export const getUsers = (): User[] => {
  // Safety check for SSR
  if (typeof window === "undefined") return [];

  const users = localStorage.getItem(USERS_KEY);
  // Safe parse with fallback to empty array
  return safeJSONParse<User[]>(users, []);
};

// WRITING: Save users to localStorage
const saveUsers = (users: User[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// GET current logged-in user (returns SessionUser - NO password)
export const getCurrentUser = (): SessionUser | null => {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem(CURRENT_USER_KEY);
  return safeJSONParse<SessionUser | null>(user, null);
};

// SET current user session (strips password before storing)
export const setCurrentUser = (user: User | null): void => {
  if (user) {
    // Create session without password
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
```

### 5.3 Custom Events for Real-time Updates

The app uses custom events to update UI when data changes:

**Dispatching Events (in data.ts):**
```typescript
// After recording activity
export const recordActivity = (teacherId: string): void => {
  // ... save activity to localStorage ...

  // Dispatch custom event for real-time UI updates
  window.dispatchEvent(new CustomEvent('activityUpdated', {
    detail: { teacherId }
  }));
};

// After AI tool usage
export const trackAIToolUsage = (teacherId: string, toolName: string): void => {
  // ... save usage to localStorage ...

  // Dispatch event
  window.dispatchEvent(new CustomEvent('aiUsageUpdated', {
    detail: { teacherId, toolName }
  }));
};
```

**Listening to Events (in Dashboard):**
```typescript
useEffect(() => {
  if (!user) return;

  // Handler for activity updates
  const handleActivityUpdate = (event: CustomEvent) => {
    if (event.detail?.teacherId === user.id) {
      // Refresh streak count
      setStreakDays(getActivityStreakDays(user.id));
    }
  };

  // Add listener
  window.addEventListener('activityUpdated', handleActivityUpdate as EventListener);

  // Cleanup
  return () => {
    window.removeEventListener('activityUpdated', handleActivityUpdate as EventListener);
  };
}, [user]);
```

---

## 6. Page-by-Page Guide

### 6.1 Login Page (`/`)

**File:** `src/app/page.tsx`

| Aspect | Details |
|--------|---------|
| **Purpose** | User login and registration |
| **Data Read** | `getCurrentUser()` to check existing session |
| **Data Written** | `registerUser()`, `setCurrentUser()` |
| **API Calls** | None (localStorage only) |
| **Navigation** | Redirects based on onboarding status |

**Navigation Logic:**
```typescript
// After successful login/registration
if (!user.onboardingCompleted) {
  router.push("/onboarding");
} else if (user.isNewUser) {
  router.push("/students/setup");
} else {
  router.push("/dashboard");
}
```

### 6.2 Dashboard Page (`/dashboard`)

**File:** `src/app/dashboard/page.tsx`

| Aspect | Details |
|--------|---------|
| **Purpose** | Main home screen with class cards and stats |
| **Data Read** | `getCurrentUser()`, `getProfileByUserId()`, `getStudentsForClass()`, `getActivityStreakDays()`, `getAIToolUsageCount()` |
| **Data Written** | None |
| **API Calls** | None |
| **Components Used** | `BottomNav`, `LoadingSpinner` |

### 6.3 Teaching Page (`/teach/[classId]/[subjectId]/[chapterId]/[topicId]`)

**File:** `src/app/teach/[classId]/[subjectId]/[chapterId]/[topicId]/page.tsx`

| Aspect | Details |
|--------|---------|
| **Purpose** | Content delivery with AI tools |
| **Data Read** | `getCachedChapters()` from Supabase, textbook images from storage |
| **Data Written** | `saveQuiz()`, `saveQuizSession()`, `trackAIToolUsage()` |
| **API Calls** | `POST /api/generate-quiz`, `POST /api/ask`, `POST /api/generate-summary` |
| **Components Used** | `HLSVideoPlayer`, `InteractiveQuiz`, `QuizConfigModal`, `AIThinking` |

### 6.4 Training Page (`/training/[courseId]/[chapterId]/[topicId]`)

**File:** `src/app/training/[courseId]/[chapterId]/[topicId]/page.tsx`

| Aspect | Details |
|--------|---------|
| **Purpose** | Teacher professional development |
| **Data Read** | `getCachedTrainingCourses()`, `isTopicUnlocked()` |
| **Data Written** | `completeTrainingTopic()`, `recordFailedQuizAttempt()` |
| **API Calls** | `POST /api/generate-quiz` (with `isTrainingQuiz: true`) |
| **Unlock Logic** | Topic unlocked if previous topic completed with 80%+ quiz score |

### 6.5 Reports Page (`/reports`)

**File:** `src/app/reports/page.tsx`

| Aspect | Details |
|--------|---------|
| **Purpose** | Student performance and attendance reports |
| **Data Read** | `getStudentsForClass()`, `getClassMarks()`, `getAttendanceForClass()` |
| **Data Written** | `updateStudentMarks()` (after OCR) |
| **API Calls** | `POST /api/extract-khata-marks` (OCR) |
| **Components Used** | `KhataOCRModal` |

---

## 7. API Consumption Patterns

### 7.1 Standard POST Request

```typescript
const generateQuiz = async () => {
  setIsLoading(true);

  try {
    const response = await fetch('/api/generate-quiz', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topicId: topic.id,
        topicName: topic.name,
        classId,
        subjectId,
        chapterId,
        startPage: topic.pdfStartPage,
        endPage: topic.pdfEndPage,
        questionCount: 5,
        difficulty: 'medium',
      }),
    });

    if (!response.ok) {
      // Handle HTTP errors
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait.');
      }
      throw new Error('Failed to generate quiz');
    }

    const data = await response.json();

    if (data.success) {
      setQuestions(data.questions);
    } else {
      throw new Error(data.error || 'Unknown error');
    }
  } catch (error) {
    console.error('Quiz generation error:', error);
    showToast('error', error.message);
  } finally {
    setIsLoading(false);
  }
};
```

### 7.2 Streaming Response (AI Chat)

The `/api/ask` endpoint returns a streaming response. Here's how to consume it:

```typescript
const askAI = async (question: string) => {
  setIsStreaming(true);
  setResponse('');

  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        topicName: topic.name,
        chapterName: chapter.name,
        chatHistory,  // Previous messages for context
        classId,
        subjectId,
        chapterId,
        startPage: topic.pdfStartPage,
        endPage: topic.pdfEndPage,
      }),
    });

    if (!res.ok) {
      throw new Error('AI request failed');
    }

    // Get the reader for streaming
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    // Read stream chunks
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      // Decode chunk and append to response
      const chunk = decoder.decode(value);
      setResponse(prev => prev + chunk);
    }

    // Add to chat history after complete
    setChatHistory(prev => [
      ...prev,
      { role: 'user', content: question },
      { role: 'assistant', content: response },
    ]);
  } catch (error) {
    console.error('AI error:', error);
  } finally {
    setIsStreaming(false);
  }
};
```

### 7.3 Error Handling Patterns

```typescript
// Centralized error handler
const handleApiError = (response: Response, data: any) => {
  if (response.status === 429) {
    return 'Too many requests. Please wait a moment.';
  }
  if (response.status === 503) {
    return 'AI service is temporarily unavailable.';
  }
  if (response.status === 400) {
    return data.error || 'Invalid request. Please check your input.';
  }
  return 'Something went wrong. Please try again.';
};
```

---

## 8. UI/UX Guidelines

### 8.1 Brand Colors

```css
/* CSS Variables in globals.css */
:root {
  --brand-blue: #354894;      /* Primary blue */
  --brand-pink: #cf278d;      /* Shikho pink */
  --brand-yellow: #efad1e;    /* Accent yellow */
  --brand-red: #ee3d5e;       /* Error/alert red */
}
```

**Tailwind Classes:**
```typescript
// Gradients
"bg-gradient-to-r from-pink-500 to-blue-600"   // Brand gradient
"bg-gradient-to-r from-green-500 to-green-600" // Success
"bg-gradient-to-r from-red-500 to-red-600"     // Error

// Subject colors
const subjectColors = {
  bangla: "from-blue-500 to-blue-600",
  english: "from-purple-500 to-purple-600",
  math: "from-green-500 to-green-600",
  science: "from-orange-500 to-orange-600",
  bangladesh: "from-teal-500 to-teal-600",
};
```

### 8.2 Typography

```css
/* Bengali font */
font-family: 'Noto Sans Bengali', sans-serif;

/* Sizes */
text-sm     /* 0.875rem - Small text */
text-base   /* 1rem - Body text */
text-lg     /* 1.125rem - Headings */
text-xl     /* 1.25rem - Page titles */
text-2xl    /* 1.5rem - Hero text */
```

### 8.3 Common UI Patterns

**Card:**
```tsx
<div className="bg-white rounded-2xl shadow-md p-5">
  {/* Card content */}
</div>
```

**Primary Button:**
```tsx
<button className="bg-gradient-to-r from-pink-500 to-blue-600
  text-white py-3 px-6 rounded-xl font-medium
  hover:opacity-90 transition-opacity">
  Button Text
</button>
```

**Input Field:**
```tsx
<input
  className="w-full px-4 py-3 border border-gray-200 rounded-xl
    focus:outline-none focus:ring-2 focus:ring-pink-500"
  placeholder="Enter text..."
/>
```

### 8.4 Animations

```css
/* In globals.css */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn { animation: fadeIn 0.3s ease-out; }
.animate-slideUp { animation: slideUp 0.3s ease-out; }
```

---

## 9. Frontend-Backend Connection

### 9.1 Architecture Overview

```mermaid
flowchart LR
    subgraph Frontend
        A[React Pages] --> B[Custom Hooks]
        B --> C[localStorage]
        A --> D[fetch API]
    end

    subgraph Backend
        D --> E[API Routes]
        E --> F[Supabase]
        E --> G[Gemini AI]
    end

    F --> H[(PostgreSQL)]
    F --> I[(Storage)]
```

### 9.2 Data Ownership

| Data Type | Stored In | Why |
|-----------|-----------|-----|
| **User Session** | localStorage | Client-side auth, no backend required |
| **Student Data** | localStorage | Quick access, offline capability |
| **Marks & Attendance** | localStorage | Teacher's personal data |
| **Educational Content** | Supabase (PostgreSQL) | Shared across all users |
| **Textbook Images** | Supabase Storage | Large files, CDN delivery |
| **AI Responses** | Not stored | Generated on-demand |

### 9.3 API Contract Summary

| Endpoint | Method | Purpose | Request | Response |
|----------|--------|---------|---------|----------|
| `/api/generate-quiz` | POST | Generate MCQs | `{ topicId, questionCount, difficulty }` | `{ questions: [...] }` |
| `/api/ask` | POST | AI Q&A | `{ question, topicName }` | Streaming text |
| `/api/generate-summary` | POST | Topic summary | `{ topicId, topicName }` | `{ summary: "..." }` |
| `/api/generate-lesson-plan` | POST | Lesson plan | `{ className, topicName, duration }` | `{ plan: {...} }` |
| `/api/extract-khata-marks` | POST | OCR marks | `{ images: [...], classId }` | `{ extractedMarks: [...] }` |
| `/api/proxy` | GET | Video proxy | `?url=...` | Proxied content |

---

## 10. Flowcharts

### 10.1 User Registration & Login Flow

```mermaid
flowchart TD
    A[User Opens App] --> B{Has Session?}
    B -->|Yes| C{Onboarding Done?}
    B -->|No| D[Show Login Page]

    C -->|No| E[Redirect: /onboarding]
    C -->|Yes| F{Is New User?}

    F -->|Yes| G[Redirect: /students/setup]
    F -->|No| H[Redirect: /dashboard]

    D --> I{Login or Register?}

    I -->|Register| J[Enter: Name, Email, Password, Type]
    J --> K[registerUser]
    K --> L{Email Exists?}
    L -->|Yes| M[Show Error]
    L -->|No| N[Hash Password PBKDF2]
    N --> O[Save to localStorage]
    O --> P[setCurrentUser]
    P --> E

    I -->|Login| Q[Enter: Email, Password]
    Q --> R[loginUser]
    R --> S{User Found?}
    S -->|No| T[Show Error]
    S -->|Yes| U[verifyPassword]
    U --> V{Password Valid?}
    V -->|No| T
    V -->|Yes| P
```

### 10.2 Dashboard Data Loading

```mermaid
flowchart TD
    A[Dashboard Mount] --> B[getCurrentUser]
    B --> C{User Exists?}

    C -->|No| D[Redirect: /login]
    C -->|Yes| E[getProfileByUserId]

    E --> F[Extract Classes Array]
    F --> G[For Each Class]

    G --> H[getStudentsForClass]
    G --> I[getTodayStats]

    H --> J[Student Count]
    I --> K[Today's Attendance/Quiz]

    J --> L[Render Class Cards]
    K --> L

    A --> M[getActivityStreakDays]
    A --> N[getAIToolUsageCount]
    A --> O[getNextTopicToLearn]

    M --> P[Render Stats]
    N --> P
    O --> P
```

### 10.3 Teaching Session Flow

```mermaid
flowchart TD
    A[Teacher Opens Topic] --> B[getCachedChapters]
    B --> C[Find Topic by ID]
    C --> D[Load Tab: Textbook/Video/AI]

    D -->|Textbook Tab| E[Load Images from Supabase Storage]
    E --> F[Display Page Navigator]

    D -->|Video Tab| G[Get HLS Video URL]
    G --> H[HLSVideoPlayer Component]
    H --> I[Setup hls.js or Native]

    D -->|AI Tab| J[Show Chat Interface]
    J --> K[User Asks Question]
    K --> L[POST /api/ask]
    L --> M[Stream Response]
    M --> N[Display Character by Character]

    A --> O[AI Toolbar]
    O --> P[Quiz Button]
    O --> Q[Summary Button]
    O --> R[Lesson Plan Button]

    P --> S[Open QuizConfigModal]
    S --> T[Select Count & Difficulty]
    T --> U[POST /api/generate-quiz]
    U --> V[Display InteractiveQuiz]
    V --> W[Students Answer]
    W --> X[processQuizResults]
    X --> Y[Save to localStorage]
```

### 10.4 Quiz Generation & Submission

```mermaid
flowchart TD
    A[Teacher Clicks Generate Quiz] --> B[Open Config Modal]
    B --> C[Select: 3/5/7/10 Questions]
    B --> D[Select: Easy/Medium/Hard]

    C --> E[Submit]
    D --> E

    E --> F[POST /api/generate-quiz]
    F --> G{Rate Limited?}
    G -->|Yes| H[Show: Wait Message]
    G -->|No| I[Fetch Textbook Images]
    I --> J[Send to Gemini AI]
    J --> K[Parse JSON Response]
    K --> L[Return Questions]

    L --> M[Display InteractiveQuiz]
    M --> N[For Each Student]
    N --> O[Show Question]
    O --> P[Record Answer]
    P --> Q{More Questions?}
    Q -->|Yes| O
    Q -->|No| R[Calculate Score]
    R --> S[Normalize to Max 10/20]
    S --> T[updateQuizMarks]
    T --> U[saveQuizSession]
    U --> V[Show Results]
```

### 10.5 Training Progress Unlock Logic

```mermaid
flowchart TD
    A[Teacher Opens Training Topic] --> B[isTopicUnlocked?]
    B --> C{First Topic?}

    C -->|Yes| D[Always Unlocked]
    C -->|No| E[Check Previous Topic]

    E --> F[isTrainingTopicCompleted?]
    F --> G{Previous Completed?}

    G -->|No| H[Show Lock Icon]
    H --> I[Disable Access]

    G -->|Yes| D
    D --> J[Allow Access]
    J --> K[Show Content]
    K --> L[Complete Quiz]
    L --> M{Score >= 80%?}

    M -->|No| N[recordFailedQuizAttempt]
    N --> O[Allow Retry]
    O --> L

    M -->|Yes| P[completeTrainingTopic]
    P --> Q[Unlock Next Topic]
    Q --> R[recordActivity]
    R --> S[Dispatch: activityUpdated]
```

### 10.6 Streaming AI Response

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as /api/ask
    participant G as Gemini AI

    U->>F: Types question
    F->>A: POST /api/ask

    A->>A: Check rate limit
    A->>A: Validate input
    A->>A: Fetch textbook images

    A->>G: generateContent(images + prompt)
    G-->>A: Response text

    A->>A: createStreamingResponse

    loop For each character
        A-->>F: chunk (1-3 chars)
        F->>F: Append to display
    end

    F->>U: Complete response visible
    F->>F: Add to chatHistory
```

---

## Quick Reference

### Import Patterns

```typescript
// Components (from barrel export)
import { LoadingSpinner, Toast, Skeleton } from "@/components";

// Hooks
import { useAuth } from "@/hooks";

// Auth functions
import { getCurrentUser, getProfileByUserId, logoutUser } from "@/lib/auth";

// Data functions
import { getStudentsForClass, saveQuiz, getActivityStreakDays } from "@/lib/data";

// Content (Supabase)
import { getCachedChapters, getCachedTrainingCourses } from "@/lib/content";
```

### Page Template

```tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, getProfileByUserId } from "@/lib/auth";
import { LoadingSpinner, BottomNav } from "@/components";

export default function MyPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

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
    setProfile(getProfileByUserId(currentUser.id));
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <h1 className="text-lg font-semibold">Page Title</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Page content */}
      </main>

      <BottomNav />
    </div>
  );
}
```

---

**Document End**

*For backend documentation, see `BACKEND_TEAM_DOCUMENTATION.md`*
