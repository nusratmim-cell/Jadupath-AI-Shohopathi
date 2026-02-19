/**
 * @file auth.ts
 * @description Authentication and user management module
 *
 * This file handles:
 * - User authentication (login/logout) via Supabase API
 * - User session management (localStorage for current session)
 * - Teacher profile CRUD via Supabase API
 * - Student management per class (localStorage)
 *
 * Data Storage:
 * - Users & Profiles: Supabase database (cross-browser support)
 * - Current Session: localStorage (SessionUser without password)
 * - Students: localStorage (to be migrated later)
 *
 * Key Functions:
 * - registerUser(name, email, password, teachingType) - Register via API
 * - loginUser(email, password) - Login via API with localStorage migration
 * - getCurrentUser() - Get logged-in user from localStorage
 * - getProfileByUserId(id) - Get teacher profile (API + localStorage cache)
 * - getStudentsForClass(userId, classId) - Get students from localStorage
 *
 * @see ARCHITECTURE.md for usage details
 */

// ==================== TYPES ====================

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // Hashed password using PBKDF2 (salt:hash format)
  teachingType: "primary" | "secondary";
  createdAt: string;
  onboardingCompleted: boolean;
  studentListingCompleted: boolean;
  isNewUser: boolean; // Track if user just registered
}

// Session user (stored in localStorage) - WITHOUT password for security
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  teachingType: "primary" | "secondary";
  onboardingCompleted: boolean;
  studentListingCompleted: boolean;
  isNewUser: boolean;
}

export interface TeacherProfile {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  profilePicture?: string; // Base64 string
  schoolName: string;
  district?: string;
  classes: string[];
  subjects: string[];
  teachingExperience?: string;
  quizDisplayMax?: 5 | 10 | 20; // Quiz marks display configuration (out of 5, 10, or 20)
  updatedAt: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  guardianName?: string;
  guardianPhone?: string;
  contactNumber?: string;
  guardianContact?: string;
  classId: string;
  teacherId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassStudents {
  classId: string;
  teacherId: string;
  students: Student[];
}

// Storage keys
const USERS_KEY = "shikho_teachers_users";
const CURRENT_USER_KEY = "shikho_current_user";
const PROFILES_KEY = "shikho_teacher_profiles";
const STUDENTS_KEY = "shikho_class_students";

import { generateSecureId, hashPassword, verifyPassword } from "./crypto";
import { safeJSONParse } from "./validation";
import { logger } from "./logger";
import ERROR_MESSAGES from "./errorMessages";

// Helper to generate unique ID (now uses crypto-secure method)
export const generateId = (): string => {
  return generateSecureId();
};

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

// Register a new user via API (stored in Supabase)
export const registerUser = async (
  name: string,
  email: string,
  password: string,
  teachingType: "primary" | "secondary"
): Promise<{ success: boolean; message: string; user?: User }> => {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, teachingType }),
    });

    const data = await response.json();

    if (!response.ok) {
      // If it's a 409 (email exists), return the error without fallback
      if (response.status === 409) {
        return { success: false, message: data.error || "এই ইমেইল দিয়ে আগেই রেজিস্ট্রেশন করা হয়েছে" };
      }
      // For server errors (500), fall back to localStorage
      if (response.status >= 500) {
        logger.warn('API server error, falling back to localStorage');
        return registerUserToLocalStorage(name, email, password, teachingType);
      }
      return { success: false, message: data.error || "রেজিস্ট্রেশন ব্যর্থ হয়েছে" };
    }

    // Create user object for session (without password)
    const newUser: User = {
      id: data.user.id,
      name: data.user.name,
      email: data.user.email,
      password: '', // Not stored in session
      teachingType: data.user.teachingType,
      createdAt: data.user.createdAt || new Date().toISOString(),
      onboardingCompleted: data.user.onboardingCompleted,
      studentListingCompleted: data.user.studentListingCompleted,
      isNewUser: data.user.isNewUser,
    };

    // Set as current user (session in localStorage)
    setCurrentUser(newUser);

    return { success: true, message: "রেজিস্ট্রেশন সফল হয়েছে!", user: newUser };
  } catch (error) {
    logger.error('Registration API error:', error);

    // Fallback to localStorage registration if API fails (offline mode)
    return registerUserToLocalStorage(name, email, password, teachingType);
  }
};

// Fallback: Register to localStorage (for offline mode or API failure)
const registerUserToLocalStorage = async (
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

// Login user via API (from Supabase) with localStorage migration fallback
export const loginUser = async (
  email: string,
  password: string
): Promise<{ success: boolean; message: string; user?: User }> => {
  try {
    // First, try API login (Supabase)
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) {
      const data = await response.json();
      const user: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        password: '', // Not stored in session
        teachingType: data.user.teachingType,
        createdAt: data.user.createdAt || new Date().toISOString(),
        onboardingCompleted: data.user.onboardingCompleted,
        studentListingCompleted: data.user.studentListingCompleted,
        isNewUser: data.user.isNewUser,
      };
      setCurrentUser(user);
      return { success: true, message: "লগইন সফল হয়েছে!", user };
    }

    // If user not found in Supabase (401), try localStorage migration
    if (response.status === 401) {
      const errorData = await response.json();

      // Check if this is a "user not found" case (not wrong password for existing user)
      if (errorData.code === "USER_NOT_FOUND") {
        const migrationResult = await attemptLocalStorageMigration(email, password);
        if (migrationResult.success) {
          return migrationResult;
        }
      }

      return { success: false, message: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে" };
    }

    const errorData = await response.json();
    // For server errors (500+), fall back to localStorage
    if (response.status >= 500) {
      logger.warn('API server error, falling back to localStorage login');
      return loginFromLocalStorage(email, password);
    }
    return { success: false, message: errorData.error || "লগইন ব্যর্থ হয়েছে" };
  } catch (error) {
    logger.error('Login API error:', error);

    // Fallback to localStorage login if API fails (offline mode)
    return loginFromLocalStorage(email, password);
  }
};

// Attempt to migrate localStorage user to Supabase
const attemptLocalStorageMigration = async (
  email: string,
  password: string
): Promise<{ success: boolean; message: string; user?: User }> => {
  // Check localStorage for existing user
  const localUsers = getUsers();
  const localUser = localUsers.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (!localUser) {
    return { success: false, message: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে" };
  }

  // Verify password against localStorage hash
  let isValid = false;
  try {
    isValid = await verifyPassword(password, localUser.password);
  } catch {
    // Try plaintext comparison as last resort
    isValid = localUser.password === password;
  }

  if (!isValid) {
    return { success: false, message: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে" };
  }

  // Migrate user to Supabase
  try {
    const response = await fetch('/api/auth/migrate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user: {
          name: localUser.name,
          email: localUser.email,
          teachingType: localUser.teachingType,
          onboardingCompleted: localUser.onboardingCompleted,
          studentListingCompleted: localUser.studentListingCompleted,
          isNewUser: localUser.isNewUser,
          createdAt: localUser.createdAt,
        },
        password: password, // Will be re-hashed server-side
      }),
    });

    if (response.ok) {
      const data = await response.json();

      // Also migrate teacher profile if exists
      const localProfile = getProfileByUserIdFromLocalStorage(localUser.id);
      if (localProfile) {
        try {
          await fetch('/api/profiles/save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: data.user.id,
              profile: {
                name: localProfile.name,
                schoolName: localProfile.schoolName,
                district: localProfile.district,
                classes: localProfile.classes,
                subjects: localProfile.subjects,
                teachingExperience: localProfile.teachingExperience,
                phone: localProfile.phone,
              },
            }),
          });
        } catch (profileError) {
          logger.warn('Failed to migrate profile:', profileError);
        }
      }

      const migratedUser: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        password: '',
        teachingType: data.user.teachingType,
        createdAt: data.user.createdAt || new Date().toISOString(),
        onboardingCompleted: data.user.onboardingCompleted,
        studentListingCompleted: data.user.studentListingCompleted,
        isNewUser: data.user.isNewUser,
      };

      setCurrentUser(migratedUser);
      logger.info('User migrated to Supabase successfully');
      return { success: true, message: "লগইন সফল হয়েছে!", user: migratedUser };
    }
  } catch (migrationError) {
    logger.error('Migration failed:', migrationError);
  }

  // Fall back to localStorage login if migration fails
  setCurrentUser(localUser);
  return { success: true, message: "লগইন সফল হয়েছে!", user: localUser };
};

// Fallback: Login from localStorage (for offline mode or API failure)
const loginFromLocalStorage = async (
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

  // Verify password
  let isPasswordValid = false;
  try {
    isPasswordValid = await verifyPassword(password, user.password);
  } catch {
    isPasswordValid = user.password === password;
  }

  if (!isPasswordValid) {
    return { success: false, message: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে" };
  }

  setCurrentUser(user);
  return { success: true, message: "লগইন সফল হয়েছে!", user };
};

// Helper to get profile from localStorage only
const getProfileByUserIdFromLocalStorage = (userId: string): TeacherProfile | null => {
  const profiles = getProfiles();
  return profiles.find((p) => p.userId === userId) || null;
};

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

// Get full user data (with password) - USE SPARINGLY, only for auth operations
export const getUserById = (userId: string): User | null => {
  const users = getUsers();
  return users.find((u) => u.id === userId) || null;
};

// Logout user
export const logoutUser = (): void => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

// Update user's onboarding status via API
export const completeOnboarding = async (userId: string): Promise<void> => {
  // Update in Supabase via API
  try {
    await fetch('/api/auth/update', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        updates: { onboardingCompleted: true },
      }),
    });
  } catch (error) {
    logger.warn('Failed to update onboarding status in API:', error);
  }

  // Also update localStorage for current session
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    const updatedSession: SessionUser = {
      ...currentUser,
      onboardingCompleted: true,
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSession));
  }

  // Also update in localStorage users (for offline support)
  const users = getUsers();
  const userIndex = users.findIndex((u) => u.id === userId);
  if (userIndex !== -1) {
    users[userIndex].onboardingCompleted = true;
    saveUsers(users);
  }
};

// Update user's student listing status via API
export const completeStudentListing = async (userId: string): Promise<void> => {
  // Update in Supabase via API
  try {
    await fetch('/api/auth/update', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        updates: { studentListingCompleted: true, isNewUser: false },
      }),
    });
  } catch (error) {
    logger.warn('Failed to update student listing status in API:', error);
  }

  // Update localStorage session
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    const updatedSession: SessionUser = {
      ...currentUser,
      studentListingCompleted: true,
      isNewUser: false,
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSession));
  }

  // Also update in localStorage users (for offline support)
  const users = getUsers();
  const userIndex = users.findIndex((u) => u.id === userId);
  if (userIndex !== -1) {
    users[userIndex].studentListingCompleted = true;
    users[userIndex].isNewUser = false;
    saveUsers(users);
  }
};

// Skip student listing (mark as not new user but not completed) via API
export const skipStudentListing = async (userId: string): Promise<void> => {
  // Update in Supabase via API
  try {
    await fetch('/api/auth/update', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        updates: { isNewUser: false },
      }),
    });
  } catch (error) {
    logger.warn('Failed to update skip student listing in API:', error);
  }

  // Update localStorage session
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    const updatedSession: SessionUser = {
      ...currentUser,
      isNewUser: false,
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSession));
  }

  // Also update in localStorage users (for offline support)
  const users = getUsers();
  const userIndex = users.findIndex((u) => u.id === userId);
  if (userIndex !== -1) {
    users[userIndex].isNewUser = false;
    saveUsers(users);
  }
};

// Update user name via API
export const updateUserName = async (userId: string, newName: string): Promise<void> => {
  // Update in Supabase via API
  try {
    await fetch('/api/auth/update', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        updates: { name: newName },
      }),
    });
  } catch (error) {
    logger.warn('Failed to update user name in API:', error);
  }

  // Update localStorage session
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    const updatedSession: SessionUser = {
      ...currentUser,
      name: newName,
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSession));
  }

  // Also update in localStorage users (for offline support)
  const users = getUsers();
  const userIndex = users.findIndex((u) => u.id === userId);
  if (userIndex !== -1) {
    users[userIndex].name = newName;
    saveUsers(users);
  }
};

// Save teacher profile via API and localStorage
export const saveTeacherProfile = async (profile: TeacherProfile): Promise<void> => {
  // Save to Supabase via API
  try {
    await fetch('/api/profiles/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: profile.userId,
        profile: {
          name: profile.name,
          schoolName: profile.schoolName,
          district: profile.district,
          classes: profile.classes,
          subjects: profile.subjects,
          teachingExperience: profile.teachingExperience,
          phone: profile.phone,
        },
      }),
    });
  } catch (error) {
    logger.warn('Failed to save profile to API:', error);
  }

  // Also save to localStorage for offline access and caching
  const profiles = getProfiles();
  const existingIndex = profiles.findIndex((p) => p.userId === profile.userId);

  // Create a copy without large base64 images to prevent quota errors
  const profileToSave = { ...profile };
  if (profileToSave.profilePicture?.startsWith('data:')) {
    // Don't save base64 images to localStorage - they're too large
    // Only save if it's a URL (from Supabase or external)
    profileToSave.profilePicture = undefined;
  }

  if (existingIndex !== -1) {
    profiles[existingIndex] = profileToSave;
  } else {
    profiles.push(profileToSave);
  }

  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch (error) {
    // If quota exceeded, clear old data and try again
    logger.warn('localStorage quota exceeded, clearing old profiles');
    localStorage.removeItem(PROFILES_KEY);
    localStorage.setItem(PROFILES_KEY, JSON.stringify([profileToSave]));
  }
};

// Get all profiles
export const getProfiles = (): TeacherProfile[] => {
  if (typeof window === "undefined") return [];
  const profiles = localStorage.getItem(PROFILES_KEY);
  return safeJSONParse<TeacherProfile[]>(profiles, []);
};

// Get profile by user ID (from localStorage cache)
// Note: Profile is synced to Supabase on save, but we read from localStorage for performance
export const getProfileByUserId = (userId: string): TeacherProfile | null => {
  const profiles = getProfiles();
  return profiles.find((p) => p.userId === userId) || null;
};

// Async version that fetches from API if not in localStorage
export const getProfileByUserIdAsync = async (userId: string): Promise<TeacherProfile | null> => {
  // First check localStorage cache
  const localProfile = getProfileByUserId(userId);
  if (localProfile) {
    return localProfile;
  }

  // Try fetching from API
  try {
    const response = await fetch(`/api/profiles/get?userId=${encodeURIComponent(userId)}`);
    if (response.ok) {
      const data = await response.json();
      if (data.profile) {
        // Cache in localStorage
        const profile: TeacherProfile = {
          userId: data.profile.userId,
          name: data.profile.name,
          email: data.profile.email || '',
          phone: data.profile.phone,
          schoolName: data.profile.schoolName,
          district: data.profile.district,
          classes: data.profile.classes || [],
          subjects: data.profile.subjects || [],
          teachingExperience: data.profile.teachingExperience,
          updatedAt: data.profile.updatedAt || new Date().toISOString(),
        };

        // Save to localStorage for caching
        const profiles = getProfiles();
        const existingIndex = profiles.findIndex((p) => p.userId === userId);
        if (existingIndex !== -1) {
          profiles[existingIndex] = profile;
        } else {
          profiles.push(profile);
        }
        try {
          localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
        } catch {
          // Ignore localStorage errors
        }

        return profile;
      }
    }
  } catch (error) {
    logger.warn('Failed to fetch profile from API:', error);
  }

  return null;
};

// Check if user exists by email (for forgot password)
export const checkUserExists = (email: string): boolean => {
  const users = getUsers();
  return users.some((u) => u.email.toLowerCase() === email.toLowerCase());
};

// Reset password (simplified - in real app, this would be email-based)
export const resetPassword = async (
  email: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> => {
  const users = getUsers();
  const userIndex = users.findIndex(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (userIndex === -1) {
    return { success: false, message: "এই ইমেইল দিয়ে কোনো অ্যাকাউন্ট নেই" };
  }

  // Hash the new password before storing
  const hashedPassword = await hashPassword(newPassword);
  users[userIndex].password = hashedPassword;
  saveUsers(users);

  return { success: true, message: "পাসওয়ার্ড পরিবর্তন হয়েছে!" };
};

// ============ Student Management Functions ============

// Get all class students data
export const getAllClassStudents = (): ClassStudents[] => {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STUDENTS_KEY);
  return safeJSONParse<ClassStudents[]>(data, []);
};

// Save all class students data
const saveAllClassStudents = (data: ClassStudents[]): void => {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(data));
};

// Get students for a specific class and teacher
export const getStudentsForClass = (
  teacherId: string,
  classId: string
): Student[] => {
  const allData = getAllClassStudents();
  const classData = allData.find(
    (d) => d.teacherId === teacherId && d.classId === classId
  );
  return classData ? classData.students : [];
};

// Get all students for a teacher
export const getAllStudentsForTeacher = (teacherId: string): ClassStudents[] => {
  const allData = getAllClassStudents();
  return allData.filter((d) => d.teacherId === teacherId);
};

// Save students for a specific class
export const saveStudentsForClass = (
  teacherId: string,
  classId: string,
  students: Student[]
): void => {
  const allData = getAllClassStudents();
  const existingIndex = allData.findIndex(
    (d) => d.teacherId === teacherId && d.classId === classId
  );

  if (existingIndex !== -1) {
    allData[existingIndex].students = students;
  } else {
    allData.push({
      classId,
      teacherId,
      students,
    });
  }

  saveAllClassStudents(allData);
};

// Add a single student to a class
export const addStudent = (
  teacherId: string,
  classId: string,
  studentData: Omit<Student, "id" | "classId" | "teacherId" | "createdAt" | "updatedAt">
): Student => {
  const students = getStudentsForClass(teacherId, classId);
  const newStudent: Student = {
    ...studentData,
    id: generateId(),
    classId,
    teacherId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  students.push(newStudent);
  saveStudentsForClass(teacherId, classId, students);
  return newStudent;
};

// Update a student
export const updateStudent = (
  teacherId: string,
  classId: string,
  studentId: string,
  updates: Partial<Omit<Student, "id" | "classId" | "teacherId" | "createdAt">>
): void => {
  const students = getStudentsForClass(teacherId, classId);
  const studentIndex = students.findIndex((s) => s.id === studentId);

  if (studentIndex !== -1) {
    students[studentIndex] = {
      ...students[studentIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveStudentsForClass(teacherId, classId, students);
  }
};

// Delete a student
export const deleteStudent = (
  teacherId: string,
  classId: string,
  studentId: string
): void => {
  const students = getStudentsForClass(teacherId, classId);
  const filteredStudents = students.filter((s) => s.id !== studentId);
  saveStudentsForClass(teacherId, classId, filteredStudents);
};

// Add multiple students at once (for bulk import)
export const addMultipleStudents = (
  teacherId: string,
  classId: string,
  studentsData: Array<Omit<Student, "id" | "classId" | "teacherId" | "createdAt" | "updatedAt">>
): Student[] => {
  const existingStudents = getStudentsForClass(teacherId, classId);
  const newStudents: Student[] = studentsData.map((data) => ({
    ...data,
    id: generateId(),
    classId,
    teacherId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  const allStudents = [...existingStudents, ...newStudents];
  saveStudentsForClass(teacherId, classId, allStudents);
  return newStudents;
};

// Get total student count for a teacher
export const getTotalStudentCount = (teacherId: string): number => {
  const allData = getAllStudentsForTeacher(teacherId);
  return allData.reduce((total, classData) => total + classData.students.length, 0);
};
