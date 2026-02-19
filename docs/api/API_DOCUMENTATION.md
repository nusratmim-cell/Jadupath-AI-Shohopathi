# Jadupath AI Shohopathi - API Documentation

This document provides comprehensive documentation for all API endpoints in the Jadupath AI Shohopathi Teacher SaaS platform.

---

## Table of Contents

1. [Overview](#overview)
2. [Base URL](#base-url)
3. [Authentication](#authentication)
4. [Rate Limiting](#rate-limiting)
5. [Error Handling](#error-handling)
6. [API Endpoints](#api-endpoints)
   - [POST /api/generate-quiz](#post-apigenerate-quiz)
   - [POST /api/generate-summary](#post-apigenerate-summary)
   - [POST /api/ask](#post-apiask)
   - [POST /api/generate-lesson-plan](#post-apigenerate-lesson-plan)
   - [POST /api/extract-khata-marks](#post-apiextract-khata-marks)
   - [POST /api/extract-students](#post-apiextract-students)
   - [POST /api/ocr-answer-sheet](#post-apiocr-answer-sheet)
   - [POST /api/portal-guide](#post-apiportal-guide)
   - [GET /api/proxy](#get-apiproxy)

---

## Overview

The Jadupath API provides AI-powered educational tools for Bangladeshi primary school teachers. All AI endpoints use **Google Gemini 2.0 Flash** model with vision capabilities.

### Key Features

- **Bengali Language Support**: All AI responses are in Bengali (বাংলা)
- **Vision AI**: Textbook image analysis for quiz generation and summaries
- **OCR**: Handwritten document extraction (marks registers, student lists)
- **Streaming Responses**: Real-time text streaming for better UX

---

## Base URL

```
Production: https://your-domain.vercel.app/api
Development: http://localhost:3000/api
```

---

## Authentication

Currently, the API uses **IP-based rate limiting** without token authentication. API endpoints are publicly accessible but rate-limited.

### Future Authentication (Planned)

- JWT tokens via Supabase Auth
- API key authentication for external integrations

---

## Rate Limiting

All endpoints implement in-memory rate limiting based on client IP address.

| Endpoint | Max Requests | Window |
|----------|-------------|--------|
| `/api/generate-quiz` | 10 | 1 minute |
| `/api/generate-summary` | 15 | 1 minute |
| `/api/ask` | 20 | 1 minute |
| `/api/generate-lesson-plan` | 10 | 1 minute |
| `/api/extract-khata-marks` | 10 | 1 minute |
| `/api/ocr-answer-sheet` | 5 | 1 minute |
| `/api/portal-guide` | No limit | - |
| `/api/proxy` | No limit | - |

### Rate Limit Response

```json
HTTP 429 Too Many Requests
{
  "error": "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন"
}
```

**Headers:**
- `Retry-After`: Seconds until rate limit resets

---

## Error Handling

### Standard Error Response

```json
{
  "error": "Error message in Bengali or English",
  "details": "Optional technical details"
}
```

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid parameters |
| 429 | Too Many Requests - Rate limited |
| 500 | Internal Server Error |
| 502 | Bad Gateway (proxy errors) |
| 503 | Service Unavailable - AI service down |

---

## API Endpoints

---

### POST /api/generate-quiz

Generates MCQ (Multiple Choice Question) quiz from textbook or training content using Gemini Vision AI.

#### Request

```http
POST /api/generate-quiz
Content-Type: application/json
```

**Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `topicId` | string | Yes | Unique topic identifier |
| `topicName` | string | No | Topic name (Bengali) |
| `chapterName` | string | No | Chapter name (Bengali) |
| `classId` | string | No | Class ID (e.g., "class-4", "class-5") |
| `subjectId` | string | No | Subject ID (e.g., "bangla", "math") |
| `chapterId` | string | No | Chapter ID |
| `startPage` | number | No | Starting textbook page |
| `endPage` | number | No | Ending textbook page |
| `questionCount` | number | No | Number of questions (3-10, default: 5) |
| `difficulty` | string | No | "easy", "medium", or "hard" |
| `isTrainingQuiz` | boolean | No | True for teacher training quizzes |
| `trainingImages` | string[] | No | Array of training image paths |
| `courseName` | string | No | Training course name |

**Example Request (Textbook Quiz):**

```json
{
  "topicId": "topic-1",
  "topicName": "সংখ্যা",
  "chapterName": "গণিত অধ্যায় ১",
  "classId": "class-4",
  "subjectId": "math",
  "chapterId": "chapter-1",
  "startPage": 10,
  "endPage": 15,
  "questionCount": 5,
  "difficulty": "medium"
}
```

**Example Request (Training Quiz):**

```json
{
  "topicId": "training-topic-1",
  "topicName": "শ্রেণিকক্ষ ব্যবস্থাপনা",
  "chapterName": "সেশন ১",
  "isTrainingQuiz": true,
  "trainingImages": ["/content/training/module1/page1.png"],
  "courseName": "শিক্ষক প্রশিক্ষণ",
  "questionCount": 5
}
```

#### Response

**Success (200):**

```json
{
  "success": true,
  "topicId": "topic-1",
  "topicName": "সংখ্যা",
  "chapterName": "গণিত অধ্যায় ১",
  "questionCount": 5,
  "difficulty": "medium",
  "questions": [
    {
      "id": "q1",
      "question": "২ + ২ = কত?",
      "options": ["৩", "৪", "৫", "৬"],
      "correctAnswer": 1,
      "explanation": "২ এর সাথে ২ যোগ করলে ৪ হয়।"
    },
    {
      "id": "q2",
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctAnswer": 0,
      "explanation": "..."
    }
  ]
}
```

**Error Responses:**

```json
// 400 - Validation Error
{ "error": "topicId is required" }

// 429 - Rate Limited
{ "error": "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন" }

// 500 - Generation Failed
{ "error": "কুইজ তৈরি করতে ব্যর্থ হয়েছে" }

// 503 - AI Service Unavailable
{ "error": "AI সেবা বর্তমানে উপলব্ধ নেই" }
```

---

### POST /api/generate-summary

Generates bullet-point summaries from textbook content using Gemini Vision AI. Returns a **streaming text response**.

#### Request

```http
POST /api/generate-summary
Content-Type: application/json
```

**Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `topicId` | string | Yes | Unique topic identifier |
| `topicName` | string | No | Topic name (Bengali) |
| `chapterName` | string | No | Chapter name (Bengali) |
| `classId` | string | No | Class ID |
| `subjectId` | string | No | Subject ID |
| `chapterId` | string | No | Chapter ID |
| `startPage` | number | No | Starting textbook page |
| `endPage` | number | No | Ending textbook page |

**Example Request:**

```json
{
  "topicId": "topic-1",
  "topicName": "বাংলাদেশের ইতিহাস",
  "chapterName": "অধ্যায় ৩",
  "classId": "class-5",
  "subjectId": "bangladesh",
  "chapterId": "chapter-3",
  "startPage": 25,
  "endPage": 30
}
```

#### Response

**Success (200) - Streaming Text:**

```
Content-Type: text/plain; charset=utf-8
Transfer-Encoding: chunked

## বাংলাদেশের ইতিহাস সারাংশ

• বাংলাদেশ ১৯৭১ সালে স্বাধীনতা লাভ করে
• মুক্তিযুদ্ধে ৩০ লক্ষ মানুষ শহীদ হন
• ১৬ ডিসেম্বর বিজয় দিবস পালিত হয়
• বঙ্গবন্ধু শেখ মুজিবুর রহমান জাতির পিতা
• ১৯৭২ সালে সংবিধান গৃহীত হয়
```

**Error Responses:**

```json
// 400 - Validation Error
{ "error": "topicId is required" }

// 503 - AI Service Unavailable
"দুঃখিত, AI সেবা বর্তমানে উপলব্ধ নেই।"
```

---

### POST /api/ask

AI-powered Q&A assistant for teachers. Supports conversation history and textbook image context. Returns **streaming text response**.

#### Request

```http
POST /api/ask
Content-Type: application/json
```

**Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `question` | string | Yes | Question in Bengali (1-1000 chars) |
| `topicName` | string | No | Current topic context |
| `chapterName` | string | No | Current chapter context |
| `chatHistory` | array | No | Previous conversation (max 50 messages) |
| `classId` | string | No | Class ID for textbook images |
| `subjectId` | string | No | Subject ID |
| `chapterId` | string | No | Chapter ID |
| `startPage` | number | No | Starting page for context |
| `endPage` | number | No | Ending page for context |

**Chat History Format:**

```json
{
  "chatHistory": [
    { "role": "user", "content": "ভাগ কি?" },
    { "role": "assistant", "content": "ভাগ হলো..." }
  ]
}
```

**Example Request:**

```json
{
  "question": "শিশুদের কিভাবে ভাগ শেখাবো?",
  "topicName": "ভাগ",
  "chapterName": "গণিত অধ্যায় ৫",
  "classId": "class-4",
  "subjectId": "math",
  "chapterId": "chapter-5",
  "startPage": 40,
  "endPage": 45,
  "chatHistory": []
}
```

#### Response

**Success (200) - Streaming Text:**

```
Content-Type: text/plain; charset=utf-8
Transfer-Encoding: chunked

শিশুদের ভাগ শেখানোর জন্য নিম্নলিখিত পদ্ধতি অনুসরণ করতে পারেন:

১. প্রথমে বাস্তব বস্তু দিয়ে শুরু করুন (যেমন: মিষ্টি ভাগ করা)
২. সমান ভাগের ধারণা তৈরি করুন
৩. ছবি ও চিত্র ব্যবহার করুন
৪. ছোট সংখ্যা দিয়ে শুরু করুন
৫. গুণের উল্টো হিসেবে ভাগ বোঝান
```

---

### POST /api/generate-lesson-plan

Generates structured lesson plans from textbook content using Gemini Vision AI.

#### Request

```http
POST /api/generate-lesson-plan
Content-Type: application/json
```

**Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `className` | string | Yes | Class name (e.g., "class-4") |
| `topicName` | string | Yes | Topic name (Bengali) |
| `duration` | string | Yes | Duration in minutes (10-120) |
| `chapterName` | string | No | Chapter name (Bengali) |
| `classId` | string | No | Class ID for textbook images |
| `subjectId` | string | No | Subject ID |
| `chapterId` | string | No | Chapter ID |
| `startPage` | number | No | Starting page |
| `endPage` | number | No | Ending page |

**Example Request:**

```json
{
  "className": "class-4",
  "topicName": "বাক্য গঠন",
  "chapterName": "বাংলা ব্যাকরণ",
  "duration": "45",
  "classId": "class-4",
  "subjectId": "bangla",
  "chapterId": "chapter-grammar",
  "startPage": 50,
  "endPage": 55
}
```

#### Response

**Success (200):**

```json
{
  "success": true,
  "plan": {
    "title": "বাক্য গঠন পাঠ পরিকল্পনা",
    "classId": "4",
    "topic": "বাক্য গঠন",
    "duration": "৪৫ মিনিট",
    "objectives": [
      "শিক্ষার্থীরা সরল বাক্য চিনতে পারবে",
      "শিক্ষার্থীরা নিজে বাক্য তৈরি করতে পারবে",
      "শিক্ষার্থীরা বাক্যের অংশ চিহ্নিত করতে পারবে"
    ],
    "materials": [
      "পাঠ্যবই",
      "চার্ট পেপার",
      "মার্কার কলম"
    ],
    "activities": {
      "warmUp": {
        "activity": "ছোট গল্প বলে বাক্যের ধারণা দেওয়া",
        "duration": "৫ মিনিট"
      },
      "mainLesson": {
        "steps": [
          "বাক্যের সংজ্ঞা ব্যাখ্যা করা",
          "কর্তা ও ক্রিয়া চিহ্নিত করা",
          "উদাহরণ দিয়ে অনুশীলন",
          "দলগত কাজ দেওয়া"
        ],
        "duration": "২৫ মিনিট"
      },
      "practice": {
        "activity": "শিক্ষার্থীরা নিজে বাক্য লিখবে",
        "duration": "১০ মিনিট"
      },
      "closing": {
        "activity": "মূল্যায়ন ও বাড়ির কাজ",
        "duration": "৫ মিনিট"
      }
    },
    "assessment": "মৌখিক প্রশ্নোত্তর ও লিখিত কাজ মূল্যায়ন",
    "homework": "পাঠ্যবই থেকে ৫টি বাক্য লেখা",
    "generatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### POST /api/extract-khata-marks

Extracts student marks from handwritten marks register (খাতা) images using Gemini Vision OCR.

#### Request

```http
POST /api/extract-khata-marks
Content-Type: application/json
```

**Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `images` | string[] | Yes | Base64 encoded images (1-5 images) |
| `classId` | string | Yes | Class ID |
| `subjectId` | string | Yes | Subject ID |
| `term` | number | Yes | Term number (1, 2, or 3) |
| `year` | number | Yes | Academic year |

**Example Request:**

```json
{
  "images": [
    "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  ],
  "classId": "class-4",
  "subjectId": "math",
  "term": 1,
  "year": 2024
}
```

#### Response

**Success (200):**

```json
{
  "success": true,
  "extractedMarks": [
    {
      "rollNumber": "01",
      "name": "রাহিম উদ্দিন",
      "totalMarks": 85,
      "confidence": "high"
    },
    {
      "rollNumber": "02",
      "name": "করিম হোসেন",
      "totalMarks": 72,
      "confidence": "medium"
    },
    {
      "rollNumber": "03",
      "name": "ফাতেমা খাতুন",
      "totalMarks": 91,
      "confidence": "high"
    }
  ],
  "warnings": [],
  "totalImagesProcessed": 2,
  "totalStudentsExtracted": 3
}
```

**Confidence Levels:**

| Level | Description |
|-------|-------------|
| `high` | Clear handwriting, all data easily readable |
| `medium` | Readable but some uncertainty |
| `low` | Poor handwriting or image quality |

---

### POST /api/extract-students

Extracts student information (name, roll, phone) from images using Gemini Vision OCR.

#### Request

```http
POST /api/extract-students
Content-Type: application/json
```

**Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `imageData` | string | Yes | Base64 encoded image |

**Example Request:**

```json
{
  "imageData": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

#### Response

**Success (200):**

```json
{
  "students": [
    {
      "name": "মোহাম্মদ আলী",
      "rollNumber": "01",
      "guardianPhone": "01712345678"
    },
    {
      "name": "সাদিয়া আক্তার",
      "rollNumber": "02",
      "guardianPhone": "01812345678"
    },
    {
      "name": "রবিউল ইসলাম",
      "rollNumber": "03"
    }
  ]
}
```

**Error Response:**

```json
{
  "error": "ছবি থেকে কোন শিক্ষার্থীর তথ্য পাওয়া যায়নি। স্পষ্ট ছবি তুলুন।",
  "students": []
}
```

---

### POST /api/ocr-answer-sheet

Scans answer sheets and automatically grades MCQ responses using Gemini Vision OCR.

#### Request

```http
POST /api/ocr-answer-sheet
Content-Type: application/json
```

**Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `imageData` | string | Yes | Base64 encoded answer sheet image |
| `questions` | array | Yes | Array of question objects |
| `students` | array | Yes | Array of student objects |

**Questions Format:**

```json
{
  "questions": [
    { "id": "q1", "question": "প্রশ্ন ১", "correctAnswer": 0 },
    { "id": "q2", "question": "প্রশ্ন ২", "correctAnswer": 2 }
  ]
}
```

**Students Format:**

```json
{
  "students": [
    { "id": "s1", "name": "রাহিম", "rollNumber": "01" },
    { "id": "s2", "name": "করিম", "rollNumber": "02" }
  ]
}
```

**Example Request:**

```json
{
  "imageData": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "questions": [
    { "id": "q1", "question": "২+২=?", "correctAnswer": 1 },
    { "id": "q2", "question": "৫-৩=?", "correctAnswer": 0 }
  ],
  "students": [
    { "id": "s1", "name": "রাহিম", "rollNumber": "01" },
    { "id": "s2", "name": "করিম", "rollNumber": "02" }
  ]
}
```

#### Response

**Success (200):**

```json
{
  "success": true,
  "results": {
    "studentAnswers": {
      "s1": {
        "answers": [1, 0],
        "score": 2,
        "totalQuestions": 2
      },
      "s2": {
        "answers": [1, 2],
        "score": 1,
        "totalQuestions": 2
      }
    },
    "totalStudentsProcessed": 2,
    "totalStudentsInClass": 2
  }
}
```

**Answer Values:**

| Value | Meaning |
|-------|---------|
| 0 | Option A (ক) |
| 1 | Option B (খ) |
| 2 | Option C (গ) |
| 3 | Option D (ঘ) |
| -1 | Unclear/Unreadable |

---

### POST /api/portal-guide

AI-powered portal usage guide assistant. Provides step-by-step guidance for using the Jadupath platform. Returns **streaming text response**.

#### Request

```http
POST /api/portal-guide
Content-Type: application/json
```

**Body Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `question` | string | Yes | Question about portal usage |
| `chatHistory` | array | No | Previous conversation |

**Example Request:**

```json
{
  "question": "কীভাবে শিক্ষার্থী যোগ করব?",
  "chatHistory": []
}
```

#### Response

**Success (200) - Streaming Text:**

```
Content-Type: text/plain; charset=utf-8

নতুন শিক্ষার্থী যোগ করতে:
১. ড্যাশবোর্ড → 'দ্রুত অ্যাক্সেস' সেকশনে 'শিক্ষার্থী' বাটনে ক্লিক করুন
২. উপরে 'নতুন শিক্ষার্থী যোগ করুন' বাটনে ক্লিক করুন
৩. নাম, রোল, ক্লাস, ফোন নম্বর ইত্যাদি তথ্য পূরণ করুন
৪. 'সংরক্ষণ করুন' বাটনে ক্লিক করুন
৫. শিক্ষার্থী লিস্টে যোগ হয়ে যাবে
```

**Fallback Behavior:**

If Gemini AI is unavailable, the endpoint uses mock responses for common questions about:
- Training topics & unlocking
- Student management
- Marks entry & viewing
- Profile editing
- Navigation help
- Lesson planner usage

---

### GET /api/proxy

HLS video streaming proxy that handles CORS and rewrites m3u8 playlists to route through the proxy.

#### Request

```http
GET /api/proxy?url={encoded_url}
```

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string | Yes | URL-encoded target URL |

**Example Request:**

```
GET /api/proxy?url=https%3A%2F%2Fexample.com%2Fvideo.m3u8
```

#### Response

**For m3u8 Playlists:**

Returns rewritten playlist with all URLs routed through `/api/proxy`:

```
Content-Type: application/vnd.apple.mpegurl

#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:10
#EXT-X-KEY:METHOD=AES-128,URI="/api/proxy?url=https%3A%2F%2F..."
/api/proxy?url=https%3A%2F%2Fexample.com%2Fsegment1.ts
/api/proxy?url=https%3A%2F%2Fexample.com%2Fsegment2.ts
```

**For Video Segments (.ts, .mp4):**

Streams binary content directly:

```
Content-Type: video/mp2t (or application/octet-stream)
Cache-Control: public, max-age=3600
```

**Headers Added:**

- `Access-Control-Allow-Origin: *` (CORS enabled)
- `Referer: https://app.shikho.com/` (spoofed for DRM)

**Error Response:**

```
HTTP 400: { "error": "Missing url param" }
HTTP 502: "Proxy error: {message}"
```

---

## Environment Variables

Required environment variables for API functionality:

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google Gemini API key (starts with "AIza") |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |

---

## TypeScript Types

### QuizQuestion

```typescript
interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // 0-3
  explanation: string;
}
```

### ExtractedMark

```typescript
interface ExtractedMark {
  rollNumber: string;
  name: string;
  totalMarks: number;
  confidence: "high" | "medium" | "low";
}
```

### Student

```typescript
interface Student {
  id: string;
  name: string;
  rollNumber: string;
  guardianPhone?: string;
}
```

### LessonPlan

```typescript
interface LessonPlan {
  title: string;
  classId: string;
  topic: string;
  duration: string;
  objectives: string[];
  materials: string[];
  activities: {
    warmUp: { activity: string; duration: string };
    mainLesson: { steps: string[]; duration: string };
    practice: { activity: string; duration: string };
    closing: { activity: string; duration: string };
  };
  assessment: string;
  homework: string;
  generatedAt: string;
}
```

---

## Usage Examples

### JavaScript/TypeScript

```typescript
// Generate Quiz
const response = await fetch('/api/generate-quiz', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    topicId: 'topic-1',
    topicName: 'সংখ্যা',
    questionCount: 5,
    difficulty: 'medium'
  })
});
const { questions } = await response.json();

// Streaming Response (Ask)
const response = await fetch('/api/ask', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ question: 'ভাগ কিভাবে শেখাবো?' })
});

const reader = response.body?.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  console.log(decoder.decode(value)); // Print streamed text
}
```

### cURL

```bash
# Generate Quiz
curl -X POST http://localhost:3000/api/generate-quiz \
  -H "Content-Type: application/json" \
  -d '{"topicId":"topic-1","questionCount":5}'

# Ask Question
curl -X POST http://localhost:3000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"শিশুদের কিভাবে গণিত শেখাবো?"}'

# Proxy Video
curl "http://localhost:3000/api/proxy?url=https://example.com/video.m3u8"
```

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-01 | Initial API release |
| 1.1.0 | 2024-02 | Added training quiz support |
| 1.2.0 | 2024-02 | Added textbook image analysis |
| 1.3.0 | 2024-02 | Added OCR endpoints |

---

## Support

For API issues or questions:
- GitHub Issues: [Report a bug](https://github.com/your-repo/issues)
- Email: support@jadupath.com
