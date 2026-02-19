# Jadupath AI Shohopathi: Backend Team Documentation

> **For:** Backend Developers
> **Last Updated:** February 2025
> **Version:** 2.0

---

## How to Use This Document

This documentation is specifically designed for **backend developers** working on API routes, database, and integrations for the Jadupath Teacher SaaS platform. It covers:

- API endpoints with request/response schemas
- Database schema (13 tables)
- Supabase integration
- Google Gemini AI integration
- Security utilities

### Exporting Mermaid Diagrams to Images

All flowcharts use Mermaid.js syntax. To export:

1. **Online:** Visit [mermaid.live](https://mermaid.live), paste code, download PNG/SVG
2. **CLI:** `npm install -g @mermaid-js/mermaid-cli` then `mmdc -i diagram.mmd -o diagram.png`
3. **VSCode:** Install "Markdown Preview Mermaid Support" extension

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Environment Setup](#2-environment-setup)
3. [Database Schema](#3-database-schema)
4. [API Endpoints Reference](#4-api-endpoints-reference)
5. [Supabase Integration](#5-supabase-integration)
6. [AI Integration (Google Gemini)](#6-ai-integration-google-gemini)
7. [Security Utilities](#7-security-utilities)
8. [Backend-Frontend Connection](#8-backend-frontend-connection)
9. [Flowcharts](#9-flowcharts)

---

## 1. Architecture Overview

### 1.1 System Architecture

```mermaid
flowchart TB
    subgraph Client
        A[React Frontend]
    end

    subgraph "Next.js Server"
        B[API Routes]
        C[Middleware]
    end

    subgraph "External Services"
        D[(Supabase PostgreSQL)]
        E[(Supabase Storage)]
        F[Google Gemini AI]
    end

    A -->|HTTP/HTTPS| B
    B --> C
    B --> D
    B --> E
    B --> F

    D -->|Chapters, Topics| B
    E -->|Textbook Images| B
    F -->|AI Responses| B
```

### 1.2 Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Runtime** | Next.js 16.1.4 | Serverless API routes |
| **Language** | TypeScript | Type safety |
| **Database** | Supabase (PostgreSQL) | Content storage |
| **File Storage** | Supabase Storage | Textbook/training images |
| **AI** | Google Gemini Pro Vision | Quiz, summary, Q&A |
| **Deployment** | Vercel | Serverless hosting |

### 1.3 API Routes Location

All backend endpoints are in `src/app/api/`:

```
src/app/api/
├── generate-quiz/route.ts      # Quiz generation
├── ask/route.ts                # AI Q&A (streaming)
├── generate-summary/route.ts   # Topic summaries
├── generate-lesson-plan/route.ts
├── extract-students/route.ts   # OCR student list
├── extract-khata-marks/route.ts # OCR marks
├── ocr-answer-sheet/route.ts   # Answer sheet OCR
├── portal-guide/route.ts       # Platform help
└── proxy/route.ts              # HLS video proxy
```

---

## 2. Environment Setup

### 2.1 Required Environment Variables

Create `.env.local` in project root:

```env
# Google Gemini AI
GEMINI_API_KEY=AIza...                    # Required for AI features

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...          # For server-side operations

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_ENABLE_AI=true
NEXT_PUBLIC_ENABLE_CHROMECAST=true
```

### 2.2 API Key Validation

**File:** `src/lib/apiUtils.ts`

```typescript
/**
 * Validate Gemini API key format
 * Gemini keys start with "AIza" and are 39-45 characters
 */
export function isValidGeminiApiKey(apiKey: string | undefined): boolean {
  if (!apiKey) return false;

  // Must start with "AIza"
  if (!apiKey.startsWith('AIza')) return false;

  // Length check
  if (apiKey.length < 35 || apiKey.length > 45) return false;

  // Only alphanumeric, dashes, underscores
  if (!/^[A-Za-z0-9_-]+$/.test(apiKey)) return false;

  return true;
}
```

---

## 3. Database Schema

### 3.1 Entity Relationship Diagram

```mermaid
erDiagram
    SUBJECTS ||--o{ CHAPTERS : contains
    CHAPTERS ||--o{ TOPICS : contains

    TRAINING_COURSES ||--o{ TRAINING_CHAPTERS : contains
    TRAINING_CHAPTERS ||--o{ TRAINING_TOPICS : contains

    USERS ||--o{ TEACHER_PROFILES : has
    USERS ||--o{ STUDENTS : manages
    USERS ||--o{ ATTENDANCE : records
    USERS ||--o{ STUDENT_MARKS : assigns
    USERS ||--o{ QUIZ_SESSIONS : conducts
    USERS ||--o{ TEACHER_TRAINING_PROGRESS : tracks

    STUDENTS ||--o{ ATTENDANCE : has
    STUDENTS ||--o{ STUDENT_MARKS : has

    SUBJECTS {
        text id PK
        text name
        text icon
        text color
        text bg_color
        text text_color
    }

    CHAPTERS {
        text id PK
        text class_id
        text subject_id FK
        text name
        int display_order
    }

    TOPICS {
        text id PK
        text chapter_id FK
        text name
        text description
        int pdf_start_page
        int pdf_end_page
        text video_url
    }

    USERS {
        text id PK
        text email UK
        text password_hash
        text name
        text teaching_type
        bool onboarding_completed
    }

    STUDENTS {
        text id PK
        text teacher_id FK
        text class_id
        text name
        text roll_number
    }
```

### 3.2 Table Definitions

#### Content Tables

**subjects**
```sql
CREATE TABLE subjects (
  id TEXT PRIMARY KEY,                    -- 'bangla', 'math', etc.
  name TEXT NOT NULL,                     -- Bengali name
  icon TEXT NOT NULL,                     -- Emoji
  color TEXT NOT NULL,                    -- Tailwind gradient
  bg_color TEXT NOT NULL,
  text_color TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**chapters**
```sql
CREATE TABLE chapters (
  id TEXT PRIMARY KEY,                    -- 'ch-01', 'ch-02', etc.
  class_id TEXT NOT NULL,                 -- '4', '5'
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,                     -- Bengali chapter name
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for fast lookups
CREATE INDEX idx_chapters_class_subject ON chapters(class_id, subject_id);
CREATE INDEX idx_chapters_order ON chapters(class_id, subject_id, display_order);
```

**topics**
```sql
CREATE TABLE topics (
  id TEXT PRIMARY KEY,                    -- 't-01-01', etc.
  chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,

  -- Textbook reference
  pdf_start_page INTEGER,
  pdf_end_page INTEGER,
  nctb_book_title TEXT,
  nctb_book_pdf_url TEXT,
  nctb_book_total_pages INTEGER,

  -- Video reference
  video_title TEXT,
  video_url TEXT,                         -- HLS stream URL
  video_duration TEXT,
  video_thumbnail_url TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_topics_chapter ON topics(chapter_id);
```

#### Training Tables

**training_courses**
```sql
CREATE TABLE training_courses (
  id TEXT PRIMARY KEY,                    -- 'professionalism', etc.
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL,                     -- Emoji
  color TEXT NOT NULL,                    -- Tailwind gradient
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**training_topics**
```sql
CREATE TABLE training_topics (
  id TEXT PRIMARY KEY,
  chapter_id TEXT NOT NULL REFERENCES training_chapters(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  duration TEXT NOT NULL,                 -- '১০ মিনিট'
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,

  -- Content
  pdf_url TEXT,
  pdf_start_page INTEGER,
  video_url TEXT,
  video_duration TEXT,
  quiz_data JSONB,                        -- Embedded quiz questions

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### User & Student Tables

**users**
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,            -- PBKDF2 format: salt:hash
  name TEXT NOT NULL,
  teaching_type TEXT NOT NULL CHECK (teaching_type IN ('primary', 'secondary')),
  onboarding_completed BOOLEAN DEFAULT FALSE,
  student_listing_completed BOOLEAN DEFAULT FALSE,
  is_new_user BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**students**
```sql
CREATE TABLE students (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_id TEXT NOT NULL,
  name TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  guardian_name TEXT,
  guardian_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Unique roll number per class per teacher
CREATE UNIQUE INDEX idx_students_unique_roll ON students(teacher_id, class_id, roll_number);
```

**student_marks**
```sql
CREATE TABLE student_marks (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  class_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id),
  marks NUMERIC NOT NULL CHECK (marks >= 0),
  total_marks NUMERIC NOT NULL CHECK (total_marks > 0),
  exam_type TEXT,                         -- 'quiz', 'written', 'practical'
  date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**teacher_training_progress**
```sql
CREATE TABLE teacher_training_progress (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  chapter_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  quiz_score NUMERIC CHECK (quiz_score >= 0 AND quiz_score <= 100),
  completed_at TIMESTAMP WITH TIME ZONE,
  attempts INTEGER DEFAULT 0 CHECK (attempts >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- One progress record per teacher per topic
CREATE UNIQUE INDEX idx_training_progress_unique
  ON teacher_training_progress(teacher_id, course_id, chapter_id, topic_id);
```

### 3.3 Storage Buckets

| Bucket | Content | URL Pattern |
|--------|---------|-------------|
| `textbook-pages` | NCTB textbook page images | `/{classId}/{subjectId}/{chapterId}/page-{XXX}.jpg` |
| `training-images` | Training module images | `/{courseId}/{chapterId}/{topicId}/page-{XXX}.jpg` |

---

## 4. API Endpoints Reference

### 4.1 POST /api/generate-quiz

**Purpose:** Generate MCQ questions from textbook content using AI

**File:** `src/app/api/generate-quiz/route.ts`

**Rate Limit:** 10 requests per minute per IP

#### Request

```typescript
interface RequestBody {
  topicId: string;              // Required
  topicName?: string;
  chapterName?: string;
  classId?: string;             // For textbook image lookup
  subjectId?: string;
  chapterId?: string;
  startPage?: number;           // PDF page range
  endPage?: number;
  questionCount?: number;       // 3-10, default: 5
  difficulty?: "easy" | "medium" | "hard";
  isTrainingQuiz?: boolean;     // For training module
  trainingImages?: string[];    // Training image paths
  courseName?: string;
}
```

#### Response

**Success (200):**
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

**Errors:**
| Status | Message | Reason |
|--------|---------|--------|
| 400 | `topicId is required` | Missing required field |
| 429 | `অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন` | Rate limit exceeded |
| 503 | `AI সেবা বর্তমানে উপলব্ধ নেই` | Invalid/missing API key |
| 500 | `কুইজ তৈরি করতে ব্যর্থ হয়েছে` | AI generation failed |

#### Code Explanation

```typescript
export async function POST(request: NextRequest) {
  try {
    // 1. RATE LIMITING
    const clientId = getClientIdentifier(request);  // Get IP from headers
    const rateLimit = checkRateLimit(clientId, {
      maxRequests: 10,
      windowMs: 60000,  // 1 minute window
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন" },
        {
          status: 429,
          headers: {
            "Retry-After": Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    // 2. VALIDATE REQUEST BODY
    const validation = await validateRequestBody<RequestBody>(request, {
      topicId: { required: true, type: "string", maxLength: 100 },
      questionCount: { type: "number" },
      // ... other validations
    });

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // 3. SANITIZE INPUTS (prevent XSS)
    const sanitizedTopicName = topicName ? sanitizeString(topicName) : "টপিক";

    // 4. CHECK API KEY
    const apiKey = process.env.GEMINI_API_KEY;
    if (!isValidGeminiApiKey(apiKey)) {
      return NextResponse.json({ error: "AI সেবা বর্তমানে উপলব্ধ নেই" }, { status: 503 });
    }

    // 5. FETCH TEXTBOOK IMAGES
    let imageParts: any[] = [];
    if (classId && subjectId && chapterId && startPage && endPage) {
      const images = await getTextbookImages(classId, subjectId, chapterId, startPage, endPage);
      imageParts = await getImagePartsForGemini(images.map(img => img.url));
    }

    // 6. CALL GEMINI AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "models/gemini-2.0-flash",
      systemInstruction: QUIZ_SYSTEM_PROMPT,
    });

    const contentParts = [...imageParts, { text: prompt }];
    const result = await withTimeout(
      model.generateContent(contentParts),
      60000,  // 60 second timeout
      ERROR_MESSAGES.AI.TIMEOUT
    );

    // 7. PARSE JSON FROM RESPONSE
    const parseResult = extractJSONFromAIResponse<QuizQuestion[]>(result.response.text());
    if (!parseResult.success) {
      return NextResponse.json({ error: "কুইজ ফরম্যাট সমস্যা হয়েছে" }, { status: 500 });
    }

    // 8. RETURN QUESTIONS
    return NextResponse.json({
      success: true,
      questions: parseResult.data.slice(0, numQuestions),
    });

  } catch (error) {
    return NextResponse.json({ error: "Failed to generate quiz" }, { status: 500 });
  }
}
```

---

### 4.2 POST /api/ask

**Purpose:** AI Q&A chatbot with streaming response

**File:** `src/app/api/ask/route.ts`

**Rate Limit:** 20 requests per minute per IP

#### Request

```typescript
interface RequestBody {
  question: string;             // Required, max 1000 chars
  topicName?: string;
  chapterName?: string;
  chatHistory?: Array<{         // Previous conversation
    role: "user" | "assistant";
    content: string;
  }>;
  classId?: string;             // For textbook context
  subjectId?: string;
  chapterId?: string;
  startPage?: number;
  endPage?: number;
}
```

#### Response

**Success (200):** Streaming text (character by character)

The response is streamed using `ReadableStream`:

```typescript
// Response headers
{
  "Content-Type": "text/plain; charset=utf-8",
  "Transfer-Encoding": "chunked",
  "Cache-Control": "no-cache, no-transform"
}
```

**Frontend Consumption:**
```typescript
const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const chunk = decoder.decode(value);
  displayText += chunk;  // Append to UI
}
```

#### Streaming Implementation

```typescript
/**
 * Create a streaming response with cleanup
 * Streams text character by character with small delays for smooth animation
 */
export function createStreamingResponse(
  text: string,
  options: { chunkDelay?: number; onAbort?: () => void } = {}
): Response {
  const { chunkDelay = 5, onAbort } = options;
  const encoder = new TextEncoder();
  let aborted = false;

  const readableStream = new ReadableStream({
    async start(controller) {
      try {
        const chars = text.split("");
        for (let i = 0; i < chars.length; i++) {
          // Check if client disconnected
          if (aborted) {
            controller.close();
            onAbort?.();
            return;
          }

          // Send one character
          controller.enqueue(encoder.encode(chars[i]));

          // Small delay for smooth streaming effect
          if (i < chars.length - 1) {
            await new Promise(r => setTimeout(r, chunkDelay + Math.random() * 5));
          }
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
    cancel() {
      // Called when client disconnects
      aborted = true;
      onAbort?.();
    }
  });

  return new Response(readableStream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
```

---

### 4.3 POST /api/generate-summary

**Purpose:** Generate topic summary for teachers

**Rate Limit:** 10 requests per minute

#### Request

```typescript
{
  topicId: string;
  topicName: string;
  chapterName?: string;
  classId?: string;
  subjectId?: string;
  chapterId?: string;
  startPage?: number;
  endPage?: number;
}
```

#### Response

```json
{
  "success": true,
  "summary": "এই টপিকে আমরা শিখব..."
}
```

---

### 4.4 POST /api/generate-lesson-plan

**Purpose:** Create structured lesson plan

**Rate Limit:** 10 requests per minute

#### Request

```typescript
{
  className: string;      // "ক্লাস ৪"
  chapterName: string;
  topicName: string;
  duration: 30 | 40 | 45 | 60;  // Minutes
  classId?: string;
  subjectId?: string;
  chapterId?: string;
  startPage?: number;
  endPage?: number;
}
```

#### Response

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

---

### 4.5 POST /api/extract-khata-marks

**Purpose:** Extract student marks from answer sheet photos using OCR

**Rate Limit:** 5 requests per minute (computationally expensive)

#### Request

```typescript
{
  images: string[];       // Base64 encoded images (max 5)
  classId: string;
  subjectId?: string;
  term?: 1 | 2 | 3;
  year?: number;
}
```

#### Response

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
  "processingNotes": "৫টি শিক্ষার্থীর নম্বর সফলভাবে পড়া হয়েছে"
}
```

---

### 4.6 GET /api/proxy

**Purpose:** Proxy for HLS video streaming (CORS bypass)

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `url` | string | Full URL to proxy (m3u8 or ts file) |

#### Response

Returns the proxied content with appropriate CORS headers:

```typescript
return new Response(body, {
  headers: {
    "Content-Type": contentType,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Cache-Control": "public, max-age=3600",
  },
});
```

#### M3U8 Rewriting

The proxy rewrites M3U8 playlists to route segment requests through the proxy:

```typescript
// Original M3U8 content:
// #EXTINF:10.0,
// segment0.ts

// Rewritten to:
// #EXTINF:10.0,
// /api/proxy?url=https://original-server.com/segment0.ts
```

---

## 5. Supabase Integration

### 5.1 Client Initialization

**File:** `src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Validate credentials
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase configuration missing');
}

// Create client with custom config
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,    // We handle our own sessions
    autoRefreshToken: false,
  },
});

// Helper to get public URL for storage files
export const getStorageUrl = (bucket: string, path: string): string => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};
```

### 5.2 Content Fetching with Caching

**File:** `src/lib/content.ts`

```typescript
// In-memory cache
const chaptersCache = new Map<string, { data: Chapter[]; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch chapters with caching
 * Uses Supabase for structure, merges video URLs from local data
 */
export async function getCachedChapters(
  classId: string,
  subjectId: string
): Promise<Chapter[]> {
  const key = `${classId}-${subjectId}`;
  const cached = chaptersCache.get(key);

  // Return cached if fresh
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  // Fetch from Supabase
  const { data, error } = await supabase
    .from('chapters')
    .select(`
      id,
      name,
      display_order,
      topics (
        id,
        name,
        pdf_start_page,
        pdf_end_page,
        video_url,
        video_duration
      )
    `)
    .eq('class_id', classId)
    .eq('subject_id', subjectId)
    .order('display_order', { ascending: true });

  if (error) throw error;

  // Transform to app format
  const chapters = transformChaptersData(data);

  // Update cache
  chaptersCache.set(key, { data: chapters, timestamp: Date.now() });

  return chapters;
}
```

### 5.3 Storage Access

**File:** `src/lib/textbookImageHelper.ts`

```typescript
/**
 * Get textbook page images from Supabase Storage
 */
export async function getTextbookImages(
  classId: string,
  subjectId: string,
  chapterId: string,
  startPage: number,
  endPage: number
): Promise<{ page: number; url: string }[]> {
  const images: { page: number; url: string }[] = [];

  for (let page = startPage; page <= endPage; page++) {
    // URL pattern: /{classId}/{subjectId}/{chapterId}/page-XXX.jpg
    const paddedPage = page.toString().padStart(3, '0');
    const path = `${classId}/${subjectId}/${chapterId}/page-${paddedPage}.jpg`;

    const url = getStorageUrl('textbook-pages', path);
    images.push({ page, url });
  }

  return images;
}

/**
 * Convert image URLs to Gemini-compatible format
 */
export async function getImagePartsForGemini(
  imageUrls: string[]
): Promise<any[]> {
  const imageParts = [];

  for (const url of imageUrls) {
    try {
      // Fetch image as blob
      const response = await fetch(url);
      const blob = await response.blob();

      // Convert to base64
      const buffer = await blob.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');

      imageParts.push({
        inlineData: {
          mimeType: blob.type || 'image/jpeg',
          data: base64,
        },
      });
    } catch (error) {
      console.error(`Failed to fetch image: ${url}`, error);
    }
  }

  return imageParts;
}
```

---

## 6. AI Integration (Google Gemini)

### 6.1 Model Setup

```typescript
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// For quiz/summary (with images)
const model = genAI.getGenerativeModel({
  model: "models/gemini-2.0-flash",
  systemInstruction: SYSTEM_PROMPT,
});

// For chat (streaming)
const chatModel = genAI.getGenerativeModel({
  model: "models/gemini-2.0-flash",
  systemInstruction: CHAT_SYSTEM_PROMPT,
  generationConfig: {
    temperature: 0.8,
    maxOutputTokens: 800,
  },
});
```

### 6.2 System Prompts

**Quiz Generation Prompt:**
```typescript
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
  {"question": "প্রশ্ন?", "options": ["অ", "আ", "ই", "ঈ"], "correctAnswer": 0, "explanation": "ব্যাখ্যা"}
]`;
```

**AI Chat Prompt:**
```typescript
const CHAT_SYSTEM_PROMPT = `তুমি "জাদু পাঠ" - বাংলাদেশের প্রাথমিক বিদ্যালয়ের শিক্ষকদের জন্য একজন বুদ্ধিমান সহকারী।

CRITICAL LANGUAGE INSTRUCTION:
- You MUST respond ONLY in Bengali script (বাংলা লিপি)
- NEVER use Hindi/Devanagari script

তোমার কাজ:
- শিক্ষকদের যেকোনো প্রশ্নের উত্তর দেওয়া
- প্রাথমিক স্তরের সকল বিষয়ে সাহায্য করা
- কার্যকর শিক্ষণ পদ্ধতি সম্পর্কে পরামর্শ দেওয়া

IMPORTANT - Response Style:
- Answer the question EXACTLY as asked
- Be direct and confident
- Do NOT apologize unnecessarily`;
```

### 6.3 Vision Model Usage

```typescript
// Build content with images + text
const imageParts = await getImagePartsForGemini(imageUrls);
const contentParts = [
  ...imageParts,  // Images first
  { text: prompt }  // Then text prompt
];

// Generate with vision
const result = await model.generateContent(contentParts);
const responseText = result.response.text();
```

### 6.4 JSON Extraction from AI Response

AI responses may include extra text. This function extracts valid JSON:

```typescript
/**
 * Extract JSON from AI response with multiple fallback strategies
 */
export function extractJSONFromAIResponse<T>(text: string): {
  success: boolean;
  data?: T;
  error?: string;
} {
  // Strategy 1: Direct parse
  try {
    return { success: true, data: JSON.parse(text.trim()) };
  } catch {}

  // Strategy 2: Extract JSON array [...]
  const arrayMatch = text.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    try {
      return { success: true, data: JSON.parse(arrayMatch[0]) };
    } catch {}
  }

  // Strategy 3: Extract JSON object {...}
  const objectMatch = text.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    try {
      return { success: true, data: JSON.parse(objectMatch[0]) };
    } catch {}
  }

  // Strategy 4: Code blocks ```json ... ```
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (codeBlockMatch) {
    try {
      return { success: true, data: JSON.parse(codeBlockMatch[1]) };
    } catch {}
  }

  return { success: false, error: 'Could not extract valid JSON' };
}
```

---

## 7. Security Utilities

### 7.1 Rate Limiting

**File:** `src/lib/apiUtils.ts`

```typescript
interface RateLimitEntry {
  count: number;
  resetTime: number;
  lastAccess: number;  // For LRU eviction
}

const MAX_ENTRIES = 10000;
const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Check if request is within rate limit
 */
export function checkRateLimit(
  identifier: string,
  options: { maxRequests?: number; windowMs?: number } = {}
): { allowed: boolean; remaining: number; resetTime: number } {
  const { maxRequests = 10, windowMs = 60000 } = options;
  const now = Date.now();

  // Cleanup if store too large
  if (rateLimitStore.size > MAX_ENTRIES * 1.2) {
    cleanupRateLimitStore();
  }

  const entry = rateLimitStore.get(identifier);

  // New or expired entry
  if (!entry || now > entry.resetTime) {
    const resetTime = now + windowMs;
    rateLimitStore.set(identifier, { count: 1, resetTime, lastAccess: now });
    return { allowed: true, remaining: maxRequests - 1, resetTime };
  }

  // Rate limit exceeded
  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetTime: entry.resetTime };
  }

  // Increment count
  entry.count++;
  entry.lastAccess = now;
  rateLimitStore.set(identifier, entry);
  return { allowed: true, remaining: maxRequests - entry.count, resetTime: entry.resetTime };
}

/**
 * Get client IP from request headers
 */
export function getClientIdentifier(request: NextRequest): string {
  // Try x-forwarded-for (for proxies)
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  // Try x-real-ip
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;

  return 'unknown';
}
```

### 7.2 Input Validation

```typescript
/**
 * Validate request body against schema
 */
export async function validateRequestBody<T>(
  request: NextRequest,
  schema: Record<keyof T, ValidationRules>
): Promise<{ valid: boolean; data?: T; error?: string }> {
  try {
    const body = await request.json();

    for (const [key, rules] of Object.entries(schema)) {
      const value = body[key];

      // Required check
      if (rules.required && !value) {
        return { valid: false, error: `${key} is required` };
      }

      // Type check
      if (value !== undefined && rules.type) {
        const actualType = Array.isArray(value) ? 'array' : typeof value;
        if (actualType !== rules.type) {
          return { valid: false, error: `${key} must be ${rules.type}` };
        }
      }

      // Length checks for strings
      if (typeof value === 'string') {
        if (rules.maxLength && value.length > rules.maxLength) {
          return { valid: false, error: `${key} too long` };
        }
        if (rules.minLength && value.length < rules.minLength) {
          return { valid: false, error: `${key} too short` };
        }
      }
    }

    return { valid: true, data: body };
  } catch {
    return { valid: false, error: 'Invalid JSON' };
  }
}
```

### 7.3 XSS Sanitization

```typescript
/**
 * Sanitize string to prevent XSS
 */
export function sanitizeString(str: string): string {
  if (typeof str !== 'string') return '';

  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim()
    .slice(0, 10000);  // Max 10k characters
}
```

### 7.4 Password Hashing (PBKDF2)

**File:** `src/lib/crypto.ts`

```typescript
/**
 * Hash password using PBKDF2
 * Returns format: salt:hash
 */
export const hashPassword = async (password: string): Promise<string> => {
  // Generate random salt
  const salt = generateSalt();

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

  // Derive 256-bit key with 100k iterations
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );

  // Convert to hex
  const hashArray = Array.from(new Uint8Array(derivedBits));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

  return `${salt}:${hashHex}`;
};

/**
 * Verify password against stored hash
 */
export const verifyPassword = async (
  password: string,
  storedHash: string
): Promise<boolean> => {
  // Handle legacy formats
  if (!storedHash.includes(':')) {
    // Old format - check directly
    return false;  // Force re-hash on next login
  }

  const [salt, hash] = storedHash.split(':');
  const newHash = await hashPassword(password, salt);

  return newHash === storedHash;
};
```

### 7.5 Timeout Handling

```typescript
/**
 * Add timeout to any promise
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 30000,
  errorMessage: string = "Request timeout"
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    ),
  ]);
}
```

---

## 8. Backend-Frontend Connection

### 8.1 API Contract

| Endpoint | Method | Content-Type | Response Type |
|----------|--------|--------------|---------------|
| `/api/generate-quiz` | POST | application/json | JSON |
| `/api/ask` | POST | application/json | Streaming text |
| `/api/generate-summary` | POST | application/json | JSON |
| `/api/generate-lesson-plan` | POST | application/json | JSON |
| `/api/extract-khata-marks` | POST | application/json | JSON |
| `/api/proxy` | GET | - | Proxied content |

### 8.2 Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant L as localStorage
    participant A as API

    U->>F: Enter credentials
    F->>L: Check existing users
    F->>F: Hash password (PBKDF2)
    F->>L: Save user

    Note over F,L: Session stored in localStorage
    Note over F,L: Password hash stored separately

    F->>A: API request
    Note over F,A: No auth headers needed
    Note over F,A: API routes are serverless
    A-->>F: Response
```

**Note:** This app uses localStorage-based auth (demo purposes). In production, implement proper JWT/session-based auth with API validation.

### 8.3 Error Response Format

All API errors follow this format:

```typescript
interface ErrorResponse {
  error: string;           // Bengali error message
  details?: object;        // Optional debug info
}
```

Frontend should handle:
- **429:** Rate limited - show "wait" message
- **503:** Service unavailable - show "try later"
- **400:** Bad request - show validation error
- **500:** Server error - show generic error

---

## 9. Flowcharts

### 9.1 API Request Lifecycle

```mermaid
flowchart TD
    A[Request Received] --> B[Get Client IP]
    B --> C{Rate Limited?}

    C -->|Yes| D[Return 429]
    C -->|No| E[Validate Body]

    E --> F{Valid?}
    F -->|No| G[Return 400]
    F -->|Yes| H[Sanitize Inputs]

    H --> I[Check API Key]
    I --> J{Key Valid?}

    J -->|No| K[Return 503]
    J -->|Yes| L[Fetch Required Data]

    L --> M[Call External Service]
    M --> N{Success?}

    N -->|No| O[Return 500]
    N -->|Yes| P[Format Response]

    P --> Q[Return 200]
```

### 9.2 Quiz Generation Pipeline

```mermaid
flowchart TD
    A[POST /api/generate-quiz] --> B[Rate Limit Check]
    B --> C[Validate Request]
    C --> D[Sanitize Inputs]

    D --> E{Training Quiz?}
    E -->|Yes| F[Load Training Images]
    E -->|No| G[Load Textbook Images]

    F --> H[getTrainingImagePartsForGemini]
    G --> I[getTextbookImages]
    I --> J[getImagePartsForGemini]

    H --> K[Build Prompt]
    J --> K

    K --> L[Select System Prompt]
    L --> M[Initialize Gemini Model]

    M --> N[generateContent with Images + Text]
    N --> O{Timeout?}

    O -->|Yes| P[Return Timeout Error]
    O -->|No| Q[Get Response Text]

    Q --> R[extractJSONFromAIResponse]
    R --> S{Valid JSON?}

    S -->|No| T[Return Parse Error]
    S -->|Yes| U[Add Question IDs]

    U --> V[Return Questions]
```

### 9.3 Database Query Flow

```mermaid
flowchart TD
    A[Content Request] --> B{Cache Fresh?}

    B -->|Yes| C[Return Cached Data]
    B -->|No| D[Query Supabase]

    D --> E[supabase.from table]
    E --> F[.select with joins]
    F --> G[.eq filters]
    G --> H[.order by display_order]

    H --> I{Query Success?}
    I -->|No| J[Log Error]
    J --> K[Return Empty Array]

    I -->|Yes| L[Transform Data Format]
    L --> M[Merge with Local Data]
    M --> N[Update Cache]
    N --> O[Return Data]
```

### 9.4 Rate Limiting Flow

```mermaid
flowchart TD
    A[API Request] --> B[getClientIdentifier]
    B --> C[Extract IP from Headers]

    C --> D[checkRateLimit]
    D --> E[Get Entry from Store]

    E --> F{Entry Exists?}
    F -->|No| G[Create New Entry]
    G --> H[count = 1]
    H --> I[Set resetTime]
    I --> J[Return: allowed=true]

    F -->|Yes| K{Expired?}
    K -->|Yes| G

    K -->|No| L{count >= max?}
    L -->|Yes| M[Return: allowed=false]

    L -->|No| N[Increment count]
    N --> O[Update lastAccess]
    O --> J

    subgraph Cleanup
        P[Every 5 minutes]
        P --> Q[Remove expired entries]
        Q --> R[LRU eviction if > 10k]
    end
```

---

## Quick Reference

### API Response Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | Success | Request completed |
| 400 | Bad Request | Invalid input |
| 429 | Too Many Requests | Rate limited |
| 500 | Server Error | Processing failed |
| 503 | Service Unavailable | API key invalid |

### Common Import Patterns

```typescript
// Supabase
import { supabase, getStorageUrl } from "@/lib/supabase";

// API Utilities
import {
  checkRateLimit,
  getClientIdentifier,
  validateRequestBody,
  sanitizeString,
  extractJSONFromAIResponse,
  withTimeout,
  createStreamingResponse,
} from "@/lib/apiUtils";

// Content
import { getCachedChapters, getCachedTrainingCourses } from "@/lib/content";

// Images
import { getTextbookImages, getImagePartsForGemini } from "@/lib/textbookImageHelper";
```

### NPM Scripts

```bash
# Database
npm run db:migrate      # Show migration instructions
npm run db:seed         # Seed subjects table

# Content Upload
npm run upload:chapters <path>    # Upload chapters/topics
npm run upload:training <path>    # Upload training courses

# Validation
npm run validate <path> <type>    # Validate JSON files
```

---

**Document End**

*For frontend documentation, see `FRONTEND_TEAM_DOCUMENTATION.md`*
