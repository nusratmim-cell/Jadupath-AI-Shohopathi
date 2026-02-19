/**
 * Generate Professional Word Documents for Frontend & Backend Teams
 * Run: node scripts/generate-docs.js
 */

const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  HeadingLevel,
  AlignmentType,
  ShadingType,
  convertInchesToTwip,
  PageBreak,
} = require("docx");
const fs = require("fs");
const path = require("path");

// Brand colors
const BRAND_BLUE = "354894";
const BRAND_PINK = "cf278d";
const WHITE = "FFFFFF";
const LIGHT_GRAY = "F3F4F6";

// Helper to create a styled heading
function createHeading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    text,
    heading: level,
    spacing: { before: 400, after: 200 },
  });
}

// Helper to create a paragraph
function createPara(text, options = {}) {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        ...options,
      }),
    ],
    spacing: { after: 200 },
  });
}

// Helper to create a code block
function createCodeBlock(code) {
  return new Paragraph({
    children: [
      new TextRun({
        text: code,
        font: "Consolas",
        size: 20,
      }),
    ],
    shading: { type: ShadingType.SOLID, color: "1F2937" },
    spacing: { before: 100, after: 100 },
  });
}

// Helper to create a table
function createTable(headers, rows) {
  const headerCells = headers.map(
    (h) =>
      new TableCell({
        children: [
          new Paragraph({
            children: [new TextRun({ text: h, bold: true, color: WHITE })],
            alignment: AlignmentType.LEFT,
          }),
        ],
        shading: { type: ShadingType.SOLID, color: BRAND_BLUE },
        width: { size: 100 / headers.length, type: WidthType.PERCENTAGE },
      })
  );

  const dataRows = rows.map(
    (row, rowIndex) =>
      new TableRow({
        children: row.map(
          (cell) =>
            new TableCell({
              children: [new Paragraph({ text: cell })],
              shading: {
                type: ShadingType.SOLID,
                color: rowIndex % 2 === 0 ? WHITE : LIGHT_GRAY,
              },
            })
        ),
      })
  );

  return new Table({
    rows: [new TableRow({ children: headerCells }), ...dataRows],
    width: { size: 100, type: WidthType.PERCENTAGE },
  });
}

// Helper to create flowchart as formatted text
function createFlowchartBox(title, steps) {
  const children = [
    new Paragraph({
      children: [
        new TextRun({ text: `📊 ${title}`, bold: true, size: 28, color: BRAND_BLUE }),
      ],
      spacing: { before: 300, after: 200 },
    }),
  ];

  steps.forEach((step, index) => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${index + 1}. `, bold: true }),
          new TextRun({ text: step }),
        ],
        spacing: { after: 100 },
        indent: { left: convertInchesToTwip(0.3) },
      })
    );
  });

  return children;
}

// ==================== FRONTEND DOCUMENT ====================

function createFrontendDoc() {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: "Jadupath AI Shohopathi",
                bold: true,
                size: 56,
                color: BRAND_BLUE,
              }),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Frontend Team Documentation",
                size: 36,
                color: "666666",
              }),
            ],
            spacing: { after: 400 },
          }),

          // Meta info
          createTable(
            ["For", "Version", "Last Updated"],
            [["Frontend Developers", "2.0", "February 2025"]]
          ),

          new Paragraph({ text: "", spacing: { after: 300 } }),

          // Table of Contents
          createHeading("Table of Contents", HeadingLevel.HEADING_1),
          createPara("1. Tech Stack Overview"),
          createPara("2. Project Structure"),
          createPara("3. Component Architecture"),
          createPara("4. Custom Hooks"),
          createPara("5. State Management"),
          createPara("6. Page-by-Page Guide"),
          createPara("7. API Consumption Patterns"),
          createPara("8. UI/UX Guidelines"),
          createPara("9. Frontend-Backend Connection"),
          createPara("10. Flowcharts & Diagrams"),

          // Section 1: Tech Stack
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("1. Tech Stack Overview", HeadingLevel.HEADING_1),

          createTable(
            ["Technology", "Version", "Purpose"],
            [
              ["Next.js", "16.1.4", "React framework with App Router & SSR"],
              ["TypeScript", "5.x", "Type safety"],
              ["Tailwind CSS", "4.x", "Utility-first styling"],
              ["Supabase Client", "Latest", "Database queries & storage access"],
              ["HLS.js", "Latest", "Video streaming"],
              ["React", "19.x", "UI library"],
            ]
          ),

          createHeading("Key Next.js Features Used", HeadingLevel.HEADING_2),
          createPara("• App Router (src/app/) - File-based routing"),
          createPara("• Server Components - Not used (all pages are 'use client')"),
          createPara("• API Routes - Backend endpoints in src/app/api/"),
          createPara("• Dynamic Routes - [classId], [subjectId], etc."),

          // Section 2: Project Structure
          createHeading("2. Project Structure", HeadingLevel.HEADING_1),

          new Paragraph({
            children: [
              new TextRun({
                text: `src/
├── app/                          # PAGES (Next.js App Router)
│   ├── page.tsx                  # Login/Register page (/)
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Global styles
│   ├── onboarding/page.tsx       # Teacher profile setup
│   ├── dashboard/page.tsx        # Main dashboard
│   ├── students/                 # Student management
│   ├── classroom/[classId]/      # Classroom session
│   ├── teach/                    # Teaching module
│   ├── training/                 # Teacher training
│   ├── reports/page.tsx          # Reports & analytics
│   ├── profile/page.tsx          # Teacher profile
│   └── api/                      # Backend API routes
│
├── components/                   # REUSABLE UI COMPONENTS
│   ├── BottomNav.tsx             # Bottom navigation bar
│   ├── InteractiveQuiz.tsx       # Quiz display
│   ├── HLSVideoPlayer.tsx        # Video player
│   ├── LoadingSpinner.tsx        # Loading indicator
│   └── Toast.tsx                 # Notifications
│
├── hooks/                        # CUSTOM REACT HOOKS
│   ├── useAuth.ts                # Authentication hook
│   └── useChromecast.ts          # Chromecast integration
│
└── lib/                          # UTILITIES & DATA LAYER
    ├── auth.ts                   # Authentication functions
    ├── data.ts                   # Data models, constants
    ├── supabase.ts               # Supabase client
    └── content.ts                # Content fetching`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "1F2937" },
          }),

          // Section 3: Component Architecture
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("3. Component Architecture", HeadingLevel.HEADING_1),

          createHeading("Component Hierarchy", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Component Hierarchy Flow", [
            "layout.tsx (Root Layout)",
            "  └── Providers.tsx (App-level providers)",
            "      └── ErrorBoundary.tsx (Error handling)",
            "          └── Page Components",
            "              ├── BottomNav.tsx",
            "              ├── Shared: LoadingSpinner, Toast, Skeleton",
            "              └── Feature: InteractiveQuiz, HLSVideoPlayer",
          ]),

          createHeading("Component Reference", HeadingLevel.HEADING_2),
          createTable(
            ["Component", "File", "Purpose"],
            [
              ["BottomNav", "BottomNav.tsx", "Navigation bar (hidden on login, classroom)"],
              ["LoadingSpinner", "LoadingSpinner.tsx", "Loading indicator with size, fullScreen props"],
              ["InteractiveQuiz", "InteractiveQuiz.tsx", "Quiz display & answer collection"],
              ["HLSVideoPlayer", "HLSVideoPlayer.tsx", "Video player with HLS streaming"],
              ["Toast", "Toast.tsx", "Notifications (used with useToast hook)"],
              ["QuizConfigModal", "QuizConfigModal.tsx", "Quiz settings (count, difficulty)"],
              ["KhataOCRModal", "KhataOCRModal.tsx", "OCR marks extraction wizard"],
            ]
          ),

          // Section 4: Custom Hooks
          createHeading("4. Custom Hooks", HeadingLevel.HEADING_1),

          createHeading("4.1 useAuth Hook", HeadingLevel.HEADING_2),
          createPara("File: src/hooks/useAuth.ts"),
          createPara("Purpose: Manages authentication state and provides user/profile data"),

          new Paragraph({
            children: [
              new TextRun({
                text: `export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();

    if (!currentUser) {
      router.push("/");  // Redirect to login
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

  return { user, profile, isLoading };
}`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 5: State Management
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("5. State Management", HeadingLevel.HEADING_1),

          createHeading("5.1 localStorage Keys", HeadingLevel.HEADING_2),
          createPara("All user data is stored in browser localStorage:"),

          createTable(
            ["Key", "Type", "Purpose"],
            [
              ["shikho_teachers_users", "User[]", "All registered users"],
              ["shikho_current_user", "SessionUser", "Current session (NO password)"],
              ["shikho_teacher_profiles", "TeacherProfile[]", "Teacher profiles"],
              ["shikho_class_students", "ClassStudents[]", "Students by class"],
              ["shikho_student_marks", "StudentMark[]", "Student marks"],
              ["shikho_attendance", "AttendanceRecord[]", "Attendance records"],
              ["shikho_training_progress", "Progress[]", "Training completion"],
            ]
          ),

          // Section 6: Page Guide
          createHeading("6. Page-by-Page Guide", HeadingLevel.HEADING_1),

          createHeading("6.1 Login Page (/)", HeadingLevel.HEADING_2),
          createTable(
            ["Aspect", "Details"],
            [
              ["Purpose", "User login and registration"],
              ["Data Read", "getCurrentUser() to check existing session"],
              ["Data Written", "registerUser(), setCurrentUser()"],
              ["API Calls", "None (localStorage only)"],
            ]
          ),

          createHeading("6.2 Dashboard Page (/dashboard)", HeadingLevel.HEADING_2),
          createTable(
            ["Aspect", "Details"],
            [
              ["Purpose", "Main home screen with class cards and stats"],
              ["Data Read", "getCurrentUser(), getProfileByUserId(), getStudentsForClass()"],
              ["Data Written", "None"],
              ["Components", "BottomNav, LoadingSpinner"],
            ]
          ),

          createHeading("6.3 Teaching Page", HeadingLevel.HEADING_2),
          createPara("Route: /teach/[classId]/[subjectId]/[chapterId]/[topicId]"),
          createTable(
            ["Aspect", "Details"],
            [
              ["Purpose", "Content delivery with AI tools"],
              ["Data Read", "getCachedChapters() from Supabase"],
              ["Data Written", "saveQuiz(), saveQuizSession(), trackAIToolUsage()"],
              ["API Calls", "POST /api/generate-quiz, POST /api/ask, POST /api/generate-summary"],
              ["Components", "HLSVideoPlayer, InteractiveQuiz, QuizConfigModal"],
            ]
          ),

          // Section 7: API Consumption
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("7. API Consumption Patterns", HeadingLevel.HEADING_1),

          createHeading("7.1 Standard POST Request", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `const generateQuiz = async () => {
  setIsLoading(true);

  try {
    const response = await fetch('/api/generate-quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topicId: topic.id,
        topicName: topic.name,
        questionCount: 5,
        difficulty: 'medium',
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait.');
      }
      throw new Error('Failed to generate quiz');
    }

    const data = await response.json();
    setQuestions(data.questions);
  } catch (error) {
    showToast('error', error.message);
  } finally {
    setIsLoading(false);
  }
};`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("7.2 Streaming Response (AI Chat)", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `const askAI = async (question) => {
  setIsStreaming(true);
  setResponse('');

  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, topicName, chatHistory }),
  });

  // Get the reader for streaming
  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  // Read stream chunks
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    setResponse(prev => prev + chunk);  // Append to display
  }

  setIsStreaming(false);
};`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 8: UI/UX Guidelines
          createHeading("8. UI/UX Guidelines", HeadingLevel.HEADING_1),

          createHeading("8.1 Brand Colors", HeadingLevel.HEADING_2),
          createTable(
            ["Variable", "Color", "Usage"],
            [
              ["--brand-blue", "#354894", "Primary brand color, headers"],
              ["--brand-pink", "#cf278d", "Shikho pink, accents"],
              ["--brand-yellow", "#efad1e", "Highlights, warnings"],
              ["--brand-red", "#ee3d5e", "Errors, alerts"],
            ]
          ),

          createHeading("8.2 Common UI Patterns", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `// Card
className="bg-white rounded-2xl shadow-md p-5"

// Primary Button
className="bg-gradient-to-r from-pink-500 to-blue-600
           text-white py-3 px-6 rounded-xl font-medium"

// Input Field
className="w-full px-4 py-3 border border-gray-200
           rounded-xl focus:ring-2 focus:ring-pink-500"`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 9: Frontend-Backend Connection
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("9. Frontend-Backend Connection", HeadingLevel.HEADING_1),

          createHeading("Architecture Overview", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Frontend-Backend Data Flow", [
            "React Pages → Custom Hooks → localStorage (client state)",
            "React Pages → fetch API → API Routes (server)",
            "API Routes → Supabase (PostgreSQL database)",
            "API Routes → Supabase Storage (textbook images)",
            "API Routes → Gemini AI (quiz, summary, Q&A)",
          ]),

          createHeading("API Contract Summary", HeadingLevel.HEADING_2),
          createTable(
            ["Endpoint", "Method", "Purpose", "Response"],
            [
              ["/api/generate-quiz", "POST", "Generate MCQs", "JSON"],
              ["/api/ask", "POST", "AI Q&A", "Streaming text"],
              ["/api/generate-summary", "POST", "Topic summary", "JSON"],
              ["/api/generate-lesson-plan", "POST", "Lesson plan", "JSON"],
              ["/api/extract-khata-marks", "POST", "OCR marks", "JSON"],
              ["/api/proxy", "GET", "Video proxy", "Proxied content"],
            ]
          ),

          // Section 10: Flowcharts
          createHeading("10. Flowcharts & Diagrams", HeadingLevel.HEADING_1),

          createHeading("10.1 User Registration & Login Flow", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Login Flow", [
            "User Opens App",
            "Check: Has Session in localStorage?",
            "  → No: Show Login Page",
            "  → Yes: Check Onboarding Status",
            "If Login/Register selected:",
            "  → Register: Validate email, hash password (PBKDF2), save to localStorage",
            "  → Login: Find user, verify password",
            "After successful auth:",
            "  → If onboarding not done: Redirect to /onboarding",
            "  → If new user: Redirect to /students/setup",
            "  → Otherwise: Redirect to /dashboard",
          ]),

          createHeading("10.2 Teaching Session Flow", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Teaching Session Flow", [
            "Teacher Opens Topic Page",
            "Load content from Supabase (getCachedChapters)",
            "Display tabs: Textbook | Video | AI Chat",
            "Textbook Tab: Load images from Supabase Storage",
            "Video Tab: Initialize HLS player with video URL",
            "AI Chat Tab: User asks question → POST /api/ask → Stream response",
            "AI Toolbar options:",
            "  → Quiz: Open QuizConfigModal → POST /api/generate-quiz → Display InteractiveQuiz",
            "  → Summary: POST /api/generate-summary → Display formatted summary",
            "  → Lesson Plan: POST /api/generate-lesson-plan → Display structured plan",
          ]),

          createHeading("10.3 Quiz Generation & Submission Flow", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Quiz Flow", [
            "Teacher clicks 'Generate Quiz' button",
            "Open QuizConfigModal → Select question count (3/5/7/10) and difficulty",
            "Submit → POST /api/generate-quiz",
            "Backend: Rate limit check → Validate request → Fetch textbook images",
            "Backend: Send to Gemini AI with images → Parse JSON response",
            "Frontend: Display InteractiveQuiz component",
            "For each student: Show question → Record answer",
            "After all questions: Calculate score → Normalize to max 10/20",
            "Save results: updateQuizMarks() → saveQuizSession()",
            "Display results summary",
          ]),

          createHeading("10.4 Streaming AI Response Flow", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Streaming Response (Sequence)", [
            "1. User types question in chat",
            "2. Frontend: POST /api/ask with question and context",
            "3. Backend: Check rate limit (20 req/min)",
            "4. Backend: Validate and sanitize input",
            "5. Backend: Fetch textbook images if page range provided",
            "6. Backend: Send to Gemini AI (generateContent)",
            "7. Backend: Create streaming response (character by character)",
            "8. Frontend: Read stream with reader.read()",
            "9. Frontend: Append each chunk to display (smooth animation)",
            "10. When done: Add to chatHistory for context",
          ]),

          // Quick Reference
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("Quick Reference", HeadingLevel.HEADING_1),

          createHeading("Import Patterns", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `// Components (from barrel export)
import { LoadingSpinner, Toast, Skeleton } from "@/components";

// Hooks
import { useAuth } from "@/hooks";

// Auth functions
import { getCurrentUser, getProfileByUserId, logoutUser } from "@/lib/auth";

// Data functions
import { getStudentsForClass, saveQuiz } from "@/lib/data";

// Content (Supabase)
import { getCachedChapters, getCachedTrainingCourses } from "@/lib/content";`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: "\n\nFor backend documentation, see: BACKEND_TEAM_DOCUMENTATION.docx",
                bold: true,
                color: BRAND_PINK,
              }),
            ],
            spacing: { before: 400 },
          }),
        ],
      },
    ],
  });

  return doc;
}

// ==================== BACKEND DOCUMENT ====================

function createBackendDoc() {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: "Jadupath AI Shohopathi",
                bold: true,
                size: 56,
                color: BRAND_BLUE,
              }),
            ],
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Backend Team Documentation",
                size: 36,
                color: "666666",
              }),
            ],
            spacing: { after: 400 },
          }),

          // Meta info
          createTable(
            ["For", "Version", "Last Updated"],
            [["Backend Developers", "2.0", "February 2025"]]
          ),

          new Paragraph({ text: "", spacing: { after: 300 } }),

          // Table of Contents
          createHeading("Table of Contents", HeadingLevel.HEADING_1),
          createPara("1. Architecture Overview"),
          createPara("2. Environment Setup"),
          createPara("3. Database Schema"),
          createPara("4. API Endpoints Reference"),
          createPara("5. Supabase Integration"),
          createPara("6. AI Integration (Google Gemini)"),
          createPara("7. Security Utilities"),
          createPara("8. Backend-Frontend Connection"),
          createPara("9. Flowcharts & Diagrams"),

          // Section 1: Architecture
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("1. Architecture Overview", HeadingLevel.HEADING_1),

          createHeading("System Architecture", HeadingLevel.HEADING_2),
          ...createFlowchartBox("System Architecture", [
            "Client (React Frontend)",
            "  ↓ HTTP/HTTPS",
            "Next.js Server",
            "  ├── API Routes (serverless functions)",
            "  └── Middleware (security headers)",
            "  ↓",
            "External Services:",
            "  ├── Supabase PostgreSQL (chapters, topics, users)",
            "  ├── Supabase Storage (textbook images)",
            "  └── Google Gemini AI (quiz, summary, Q&A)",
          ]),

          createHeading("Technology Stack", HeadingLevel.HEADING_2),
          createTable(
            ["Component", "Technology", "Purpose"],
            [
              ["Runtime", "Next.js 16.1.4", "Serverless API routes"],
              ["Language", "TypeScript", "Type safety"],
              ["Database", "Supabase (PostgreSQL)", "Content storage"],
              ["File Storage", "Supabase Storage", "Textbook/training images"],
              ["AI", "Google Gemini Pro Vision", "Quiz, summary, Q&A"],
              ["Deployment", "Vercel", "Serverless hosting"],
            ]
          ),

          createHeading("API Routes Location", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `src/app/api/
├── generate-quiz/route.ts      # Quiz generation
├── ask/route.ts                # AI Q&A (streaming)
├── generate-summary/route.ts   # Topic summaries
├── generate-lesson-plan/route.ts
├── extract-students/route.ts   # OCR student list
├── extract-khata-marks/route.ts # OCR marks
├── portal-guide/route.ts       # Platform help
└── proxy/route.ts              # HLS video proxy`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 2: Environment Setup
          createHeading("2. Environment Setup", HeadingLevel.HEADING_1),

          createHeading("Required Environment Variables", HeadingLevel.HEADING_2),
          createPara("Create .env.local in project root:"),
          new Paragraph({
            children: [
              new TextRun({
                text: `# Google Gemini AI
GEMINI_API_KEY=AIza...                    # Required for AI features

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...          # For server-side operations

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_ENABLE_AI=true`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 3: Database Schema
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("3. Database Schema", HeadingLevel.HEADING_1),

          createHeading("Entity Relationships", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Database Relationships", [
            "SUBJECTS (1) ──── (N) CHAPTERS ──── (N) TOPICS",
            "TRAINING_COURSES (1) ──── (N) TRAINING_CHAPTERS ──── (N) TRAINING_TOPICS",
            "USERS (1) ──── (1) TEACHER_PROFILES",
            "USERS (1) ──── (N) STUDENTS ──── (N) ATTENDANCE",
            "USERS (1) ──── (N) STUDENTS ──── (N) STUDENT_MARKS",
            "USERS (1) ──── (N) QUIZ_SESSIONS",
            "USERS (1) ──── (N) TEACHER_TRAINING_PROGRESS",
          ]),

          createHeading("Table: subjects", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `CREATE TABLE subjects (
  id TEXT PRIMARY KEY,                    -- 'bangla', 'math', etc.
  name TEXT NOT NULL,                     -- Bengali name
  icon TEXT NOT NULL,                     -- Emoji
  color TEXT NOT NULL,                    -- Tailwind gradient
  bg_color TEXT NOT NULL,
  text_color TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("Table: chapters", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `CREATE TABLE chapters (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,                 -- '4', '5'
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  name TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_chapters_class_subject ON chapters(class_id, subject_id);`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("Table: topics", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `CREATE TABLE topics (
  id TEXT PRIMARY KEY,
  chapter_id TEXT NOT NULL REFERENCES chapters(id),
  name TEXT NOT NULL,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,

  -- Textbook reference
  pdf_start_page INTEGER,
  pdf_end_page INTEGER,
  nctb_book_title TEXT,

  -- Video reference
  video_url TEXT,                         -- HLS stream URL
  video_duration TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("Table: users", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,            -- PBKDF2 format: salt:hash
  name TEXT NOT NULL,
  teaching_type TEXT NOT NULL CHECK (teaching_type IN ('primary', 'secondary')),
  onboarding_completed BOOLEAN DEFAULT FALSE,
  is_new_user BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("Storage Buckets", HeadingLevel.HEADING_2),
          createTable(
            ["Bucket", "Content", "URL Pattern"],
            [
              ["textbook-pages", "NCTB textbook images", "/{classId}/{subjectId}/{chapterId}/page-XXX.jpg"],
              ["training-images", "Training module images", "/{courseId}/{chapterId}/{topicId}/page-XXX.jpg"],
            ]
          ),

          // Section 4: API Endpoints
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("4. API Endpoints Reference", HeadingLevel.HEADING_1),

          createHeading("POST /api/generate-quiz", HeadingLevel.HEADING_2),
          createPara("Purpose: Generate MCQ questions from textbook content using AI"),
          createPara("Rate Limit: 10 requests per minute per IP"),

          createHeading("Request Body", HeadingLevel.HEADING_3),
          new Paragraph({
            children: [
              new TextRun({
                text: `{
  "topicId": "t-01-01",              // Required
  "topicName": "রূপময় বাংলাদেশ",
  "classId": "4",
  "subjectId": "bangla",
  "chapterId": "ch-01",
  "startPage": 1,                   // PDF page range
  "endPage": 6,
  "questionCount": 5,               // 3-10, default: 5
  "difficulty": "medium"            // easy | medium | hard
}`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("Response (Success 200)", HeadingLevel.HEADING_3),
          new Paragraph({
            children: [
              new TextRun({
                text: `{
  "success": true,
  "questions": [
    {
      "id": "q1",
      "question": "বাংলাদেশের জাতীয় ফুল কোনটি?",
      "options": ["শাপলা", "গোলাপ", "জুঁই", "বেলি"],
      "correctAnswer": 0,
      "explanation": "শাপলা বাংলাদেশের জাতীয় ফুল।"
    }
  ]
}`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("Error Responses", HeadingLevel.HEADING_3),
          createTable(
            ["Status", "Message", "Reason"],
            [
              ["400", "topicId is required", "Missing required field"],
              ["429", "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন", "Rate limit exceeded"],
              ["503", "AI সেবা বর্তমানে উপলব্ধ নেই", "Invalid API key"],
              ["500", "কুইজ তৈরি করতে ব্যর্থ হয়েছে", "AI generation failed"],
            ]
          ),

          createHeading("POST /api/ask", HeadingLevel.HEADING_2),
          createPara("Purpose: AI Q&A chatbot with streaming response"),
          createPara("Rate Limit: 20 requests per minute per IP"),
          createPara("Response Type: Streaming text (character by character)"),

          createHeading("Request Body", HeadingLevel.HEADING_3),
          new Paragraph({
            children: [
              new TextRun({
                text: `{
  "question": "ভাগের নিয়ম কী?",      // Required, max 1000 chars
  "topicName": "ভাগ",
  "chatHistory": [                   // Previous conversation
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ],
  "classId": "4",
  "startPage": 1,
  "endPage": 6
}`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 5: Supabase Integration
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("5. Supabase Integration", HeadingLevel.HEADING_1),

          createHeading("5.1 Client Initialization", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,    // We handle our own sessions
    autoRefreshToken: false,
  },
});

// Helper to get public URL for storage files
export const getStorageUrl = (bucket, path) => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("5.2 Content Fetching with Caching", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `const chaptersCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function getCachedChapters(classId, subjectId) {
  const key = \`\${classId}-\${subjectId}\`;
  const cached = chaptersCache.get(key);

  // Return cached if fresh
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  // Fetch from Supabase
  const { data } = await supabase
    .from('chapters')
    .select('id, name, topics(id, name, video_url)')
    .eq('class_id', classId)
    .eq('subject_id', subjectId)
    .order('display_order');

  // Update cache
  chaptersCache.set(key, { data, timestamp: Date.now() });
  return data;
}`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 6: AI Integration
          createHeading("6. AI Integration (Google Gemini)", HeadingLevel.HEADING_1),

          createHeading("6.1 Model Setup", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// For quiz/summary (with images)
const model = genAI.getGenerativeModel({
  model: "models/gemini-2.0-flash",
  systemInstruction: SYSTEM_PROMPT,
});

// For chat (streaming)
const chatModel = genAI.getGenerativeModel({
  model: "models/gemini-2.0-flash",
  generationConfig: {
    temperature: 0.8,
    maxOutputTokens: 800,
  },
});`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("6.2 Vision Model Usage", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `// Build content with images + text
const imageParts = await getImagePartsForGemini(imageUrls);
const contentParts = [
  ...imageParts,  // Images first
  { text: prompt }  // Then text prompt
];

// Generate with vision
const result = await model.generateContent(contentParts);
const responseText = result.response.text();`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 7: Security Utilities
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("7. Security Utilities", HeadingLevel.HEADING_1),

          createHeading("7.1 Rate Limiting", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `const rateLimitStore = new Map();

export function checkRateLimit(identifier, options = {}) {
  const { maxRequests = 10, windowMs = 60000 } = options;
  const now = Date.now();

  const entry = rateLimitStore.get(identifier);

  // New or expired entry
  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + windowMs
    });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  // Rate limit exceeded
  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: maxRequests - entry.count };
}`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          createHeading("7.2 XSS Sanitization", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `export function sanitizeString(str) {
  if (typeof str !== 'string') return '';

  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim()
    .slice(0, 10000);  // Max 10k characters
}`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 8: Backend-Frontend Connection
          createHeading("8. Backend-Frontend Connection", HeadingLevel.HEADING_1),

          createHeading("API Contract", HeadingLevel.HEADING_2),
          createTable(
            ["Endpoint", "Method", "Content-Type", "Response"],
            [
              ["/api/generate-quiz", "POST", "application/json", "JSON"],
              ["/api/ask", "POST", "application/json", "Streaming text"],
              ["/api/generate-summary", "POST", "application/json", "JSON"],
              ["/api/generate-lesson-plan", "POST", "application/json", "JSON"],
              ["/api/extract-khata-marks", "POST", "application/json", "JSON"],
              ["/api/proxy", "GET", "-", "Proxied content"],
            ]
          ),

          createHeading("Error Response Format", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `interface ErrorResponse {
  error: string;           // Bengali error message
  details?: object;        // Optional debug info
}

// Frontend should handle:
// 429: Rate limited - show "wait" message
// 503: Service unavailable - show "try later"
// 400: Bad request - show validation error
// 500: Server error - show generic error`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          // Section 9: Flowcharts
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("9. Flowcharts & Diagrams", HeadingLevel.HEADING_1),

          createHeading("9.1 API Request Lifecycle", HeadingLevel.HEADING_2),
          ...createFlowchartBox("API Request Lifecycle", [
            "1. Request Received",
            "2. Get Client IP from headers",
            "3. Check Rate Limit",
            "   → If exceeded: Return 429",
            "4. Validate Request Body",
            "   → If invalid: Return 400",
            "5. Sanitize Inputs (prevent XSS)",
            "6. Check API Key",
            "   → If invalid: Return 503",
            "7. Fetch Required Data (Supabase/Storage)",
            "8. Call External Service (Gemini AI)",
            "   → If timeout: Return 500",
            "9. Format Response",
            "10. Return 200 Success",
          ]),

          createHeading("9.2 Quiz Generation Pipeline", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Quiz Generation Pipeline", [
            "1. POST /api/generate-quiz received",
            "2. Rate limit check (10 req/min)",
            "3. Validate request body",
            "4. Sanitize inputs (topicName, chapterName)",
            "5. Check: Is training quiz?",
            "   → Yes: Load training images from local paths",
            "   → No: Load textbook images from Supabase Storage",
            "6. Convert images to Gemini format (base64)",
            "7. Build prompt with context",
            "8. Select system prompt (training vs regular)",
            "9. Initialize Gemini model",
            "10. generateContent(images + text) with 60s timeout",
            "11. Extract JSON from response (multiple strategies)",
            "12. Add unique IDs to questions",
            "13. Return questions array",
          ]),

          createHeading("9.3 Streaming Response Flow", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Streaming Response Sequence", [
            "1. Frontend: POST /api/ask",
            "2. Backend: Rate limit check",
            "3. Backend: Validate & sanitize input",
            "4. Backend: Fetch textbook images (if page range provided)",
            "5. Backend: Send to Gemini AI (generateContent)",
            "6. Backend: Get complete response text",
            "7. Backend: createStreamingResponse()",
            "8. For each character:",
            "   → Backend: Send 1-3 chars to stream",
            "   → Frontend: Append to display",
            "   → Small delay (3-8ms) for animation",
            "9. Stream complete → Frontend adds to chatHistory",
          ]),

          createHeading("9.4 Rate Limiting Flow", HeadingLevel.HEADING_2),
          ...createFlowchartBox("Rate Limiting Flow", [
            "1. API request received",
            "2. getClientIdentifier() - extract IP from headers",
            "3. checkRateLimit(identifier)",
            "4. Get entry from rateLimitStore Map",
            "5. Entry exists?",
            "   → No: Create new entry (count=1, set resetTime)",
            "   → Yes: Check if expired",
            "6. If expired: Reset to count=1",
            "7. If not expired: Check count >= maxRequests?",
            "   → Yes: Return allowed=false",
            "   → No: Increment count",
            "8. Return allowed=true with remaining count",
            "Background: Every 5 min, cleanup expired entries",
          ]),

          // Quick Reference
          new Paragraph({ children: [new PageBreak()] }),
          createHeading("Quick Reference", HeadingLevel.HEADING_1),

          createHeading("API Response Codes", HeadingLevel.HEADING_2),
          createTable(
            ["Code", "Meaning", "When Used"],
            [
              ["200", "Success", "Request completed"],
              ["400", "Bad Request", "Invalid input"],
              ["429", "Too Many Requests", "Rate limited"],
              ["500", "Server Error", "Processing failed"],
              ["503", "Service Unavailable", "API key invalid"],
            ]
          ),

          createHeading("Common Import Patterns", HeadingLevel.HEADING_2),
          new Paragraph({
            children: [
              new TextRun({
                text: `// Supabase
import { supabase, getStorageUrl } from "@/lib/supabase";

// API Utilities
import {
  checkRateLimit,
  getClientIdentifier,
  validateRequestBody,
  sanitizeString,
  extractJSONFromAIResponse,
  withTimeout,
} from "@/lib/apiUtils";

// Content
import { getCachedChapters } from "@/lib/content";

// Images
import { getTextbookImages, getImagePartsForGemini } from "@/lib/textbookImageHelper";`,
                font: "Consolas",
                size: 18,
              }),
            ],
            shading: { type: ShadingType.SOLID, color: "F3F4F6" },
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: "\n\nFor frontend documentation, see: FRONTEND_TEAM_DOCUMENTATION.docx",
                bold: true,
                color: BRAND_PINK,
              }),
            ],
            spacing: { before: 400 },
          }),
        ],
      },
    ],
  });

  return doc;
}

// ==================== MAIN ====================

async function main() {
  console.log("Generating documentation...\n");

  const docsDir = path.join(__dirname, "..", "docs");

  // Generate Frontend Doc
  console.log("Creating Frontend documentation...");
  const frontendDoc = createFrontendDoc();
  const frontendBuffer = await Packer.toBuffer(frontendDoc);
  fs.writeFileSync(
    path.join(docsDir, "FRONTEND_TEAM_DOCUMENTATION.docx"),
    frontendBuffer
  );
  console.log("✅ FRONTEND_TEAM_DOCUMENTATION.docx created");

  // Generate Backend Doc
  console.log("Creating Backend documentation...");
  const backendDoc = createBackendDoc();
  const backendBuffer = await Packer.toBuffer(backendDoc);
  fs.writeFileSync(
    path.join(docsDir, "BACKEND_TEAM_DOCUMENTATION.docx"),
    backendBuffer
  );
  console.log("✅ BACKEND_TEAM_DOCUMENTATION.docx created");

  console.log("\n📁 Documents saved to: docs/");
  console.log("   - FRONTEND_TEAM_DOCUMENTATION.docx");
  console.log("   - BACKEND_TEAM_DOCUMENTATION.docx");
}

main().catch(console.error);
