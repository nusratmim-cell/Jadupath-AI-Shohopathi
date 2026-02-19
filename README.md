# জাদুপাঠ AI শহপাঠী (Jadupath AI Shohopathi)

A comprehensive digital classroom platform for Bangladeshi primary school teachers, powered by AI to enhance teaching and learning experiences.

![Next.js](https://img.shields.io/badge/Next.js-16.1.4-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat-square&logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=flat-square&logo=supabase)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-AI-4285F4?style=flat-square&logo=google)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Feature Details](#feature-details)
- [API Endpoints](#api-endpoints)

---

## Overview

**Jadupath AI Shohopathi** is a Teacher SaaS platform designed specifically for Bangladeshi primary school teachers (Class 4-5). The platform provides digital tools to manage classrooms, track student progress, generate AI-powered quizzes, create lesson plans, and deliver engaging educational content aligned with the NCTB curriculum.

### Key Highlights

- **Full Bengali Language Support** - Entire UI in Bengali (বাংলা)
- **AI-Powered Tools** - Quiz generation, lesson planning, and Q&A assistant
- **NCTB Curriculum Aligned** - Content from official Bangladesh textbooks
- **Mobile-First Design** - Optimized for tablets and smartphones
- **Chromecast Support** - Cast content to classroom TV
- **Print Ready** - Generate printable quizzes and report cards

---

## Features

### 1. Authentication & Onboarding
- Email/password authentication
- Teacher profile setup with school information
- Class and subject selection (Class 4-5)
- Avatar customization

### 2. Dashboard
- Overview of assigned classes
- Quick access to teaching tools
- Training progress tracking
- Recent activity summary

### 3. Student Management
- Add/Edit/Delete students
- Student profiles with roll numbers
- Bulk student import via OCR
- Class-wise student organization

### 4. Teaching Module (`/teach`)
- **NCTB Textbook Integration** - View textbook pages as images
- **Video Lessons** - HLS video streaming with proxy support
- **AI Quiz Generator** - Generate MCQ questions from textbook content
- **AI Summary** - Get topic summaries for quick revision
- **AI Q&A** - Ask questions about any topic
- **Lesson Plan Generator** - Create structured lesson plans
- **Chromecast Support** - Cast PDF and video to TV
- **Print Quiz** - Print quizzes for student hardcopy distribution

### 5. AI Tools (`/ai`)
| Tool | Description |
|------|-------------|
| **পাঠ পরিকল্পনা (Lesson Planner)** | Generate structured lesson plans with objectives, activities, and assessment |
| **কুইজ তৈরি (Quiz Generator)** | Create MCQ quizzes with customizable question count and difficulty |
| **পোর্টাল সহায়ক (Portal Guide)** | AI assistant to help navigate the platform |

### 6. Quiz Print Feature
- Generate printable quiz sheets
- **No correct answers shown** - Safe for student distribution
- Bengali option labels (ক, খ, গ, ঘ)
- Student info fields (Name, Roll, Date)
- Clean A4-optimized format

### 7. Marks & Assessment
- **Written Exam Marks** (80 marks)
- **Quiz Marks** (20 marks)
- **Class Engagement** tracking
- **OCR Khata Scanner** - Extract marks from answer sheets using AI

### 8. Reports (`/reports`)
- Term-wise (সাময়িক) reports
- Student report cards with PDF generation
- Attendance tracking
- Performance analytics

### 9. Teacher Training (`/training`)
- 6 comprehensive training modules
- 177 topics covering digital teaching skills
- Progress tracking
- Completion certificates

### 10. Community (`/community`)
- Teacher social network
- Share posts and images
- Like, comment, and share
- Connect with other teachers

---

## Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 16.1.4 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **Database** | Supabase (PostgreSQL) |
| **AI/ML** | Google Gemini Pro Vision |
| **Authentication** | Custom (localStorage-based) |
| **Video Streaming** | HLS.js with custom proxy |
| **PDF Generation** | Client-side rendering |
| **State Management** | React useState/useEffect |
| **Deployment** | Vercel-ready |

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── ai/                 # AI Tools page (Lesson Plan, Quiz, Guide)
│   ├── api/                # API routes
│   │   ├── ask/            # AI Q&A endpoint
│   │   ├── generate-quiz/  # Quiz generation with Gemini Vision
│   │   ├── generate-summary/
│   │   ├── generate-lesson-plan/
│   │   ├── portal-guide/   # Portal assistant
│   │   ├── extract-khata-marks/  # OCR marks extraction
│   │   └── proxy/          # HLS Video proxy
│   ├── community/          # Social features
│   ├── dashboard/          # Main dashboard
│   ├── onboarding/         # Teacher setup
│   ├── reports/            # Report cards
│   ├── students/           # Student management
│   ├── teach/              # Teaching module
│   │   └── [classId]/[subjectId]/[chapterId]/[topicId]/
│   └── training/           # Teacher training
├── components/             # Reusable components
│   ├── AIThinking.tsx      # AI loading animation
│   ├── BottomNav.tsx       # Mobile navigation
│   ├── HLSVideoPlayer.tsx  # Video player with HLS support
│   ├── KhataOCRModal.tsx   # Marks extraction wizard
│   ├── QuizConfigModal.tsx # Quiz settings modal
│   └── ShikhoHeader.tsx    # App header
├── hooks/                  # Custom React hooks
│   └── useChromecast.ts    # Chromecast integration
└── lib/                    # Utilities
    ├── auth.ts             # Authentication functions
    ├── data.ts             # Data models, constants, training data
    ├── content.ts          # Content fetching from Supabase
    ├── apiUtils.ts         # API helpers (rate limiting, validation)
    └── khataOCRHelpers.ts  # OCR helper functions
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Google Gemini API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/nusratmim-cell/Jadupath-AI-Shohopathi.git
   cd Jadupath-AI-Shohopathi
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env.local` file:
   ```env
   # Google Gemini API Key
   GEMINI_API_KEY=your_gemini_api_key

   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

   # App Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_ENABLE_AI=true
   NEXT_PUBLIC_ENABLE_CHROMECAST=true
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

### Build for Production

```bash
npm run build
npm start
```

---

## Feature Details

### AI Quiz Generator

The quiz generator uses Google Gemini Vision to analyze textbook images and generate contextually relevant MCQ questions.

**How it works:**
1. Teacher selects Class → Subject → Chapter → Topic
2. Chooses question count (3, 5, 7, or 10)
3. Selects difficulty (Easy, Medium, Hard)
4. AI analyzes textbook pages and generates questions
5. Questions displayed without correct answers highlighted
6. Teacher can print for student distribution

**Print Output Features:**
- Clean Bengali typography (Noto Sans Bengali)
- Student info section (নাম, রোল, তারিখ)
- Questions with Bengali option letters (ক, খ, গ, ঘ)
- No correct answers shown - safe for students

### Lesson Plan Generator

Creates structured lesson plans following Bangladesh's primary education guidelines.

**Plan Components:**
- Learning objectives
- Required materials
- Warm-up activity (5-10 min)
- Main lesson steps
- Practice activities
- Assessment method
- Homework assignment

### HLS Video Streaming

Custom proxy solution for streaming educational videos:
- Rewrites M3U8 playlists to route through `/api/proxy`
- Handles CORS and authentication headers
- Supports Safari native HLS and HLS.js fallback

### OCR Marks Extraction

Uses Gemini Vision to extract student marks from photographed answer sheets:
- Upload up to 5 images
- AI extracts roll numbers and marks
- Matches with existing students
- Supports written (80) and quiz (20) marks
- Editable preview before saving

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/generate-quiz` | POST | Generate MCQ questions from textbook |
| `/api/generate-summary` | POST | Generate topic summary |
| `/api/generate-lesson-plan` | POST | Create structured lesson plan |
| `/api/ask` | POST | AI Q&A for topic questions |
| `/api/portal-guide` | POST | Platform help assistant |
| `/api/extract-khata-marks` | POST | OCR marks extraction |
| `/api/proxy` | GET | HLS video streaming proxy |

---

## Pages Overview

| Route | Description |
|-------|-------------|
| `/` | Login/Registration page |
| `/onboarding` | Teacher profile setup |
| `/dashboard` | Main dashboard with class overview |
| `/teach` | Class selection for teaching |
| `/teach/[classId]/[subjectId]/[chapterId]/[topicId]` | Topic content with AI tools |
| `/ai` | Standalone AI tools (Planner, Quiz, Guide) |
| `/students` | Student management |
| `/reports` | Report cards and attendance |
| `/training` | Teacher training modules |
| `/community` | Teacher social network |
| `/profile` | Teacher profile settings |

---

## UI/UX Features

- **Mobile-First Design** - Optimized for tablets (primary device for teachers)
- **Bengali Typography** - Noto Sans Bengali font throughout
- **Brand Colors** - Pink (#cf278d) to Blue (#354894) gradient theme
- **Skeleton Loading** - Smooth loading states
- **Toast Notifications** - User feedback for actions
- **Responsive Layout** - Works on all screen sizes

---

## Security Features

- API rate limiting (10 requests/minute for AI endpoints)
- Input sanitization for all user inputs
- Environment variables for sensitive keys
- No credentials stored in code

---

## License

This project is proprietary software developed for educational purposes in Bangladesh.

---

## Support

For support or inquiries, please contact the development team.

---

**© 2026 জাদু পাঠ টেকনোলজিস লিমিটেড (Jadupath Technologies Limited)**
