/**
 * @file storage.ts
 * @description Supabase Storage utility for file uploads (profile images, etc.)
 */

import { supabase, getStorageUrl } from './supabase';
import { logger } from './logger';

const PROFILE_BUCKET = 'avatars';

export interface UploadResult {
  url: string;
  path: string;
  error: string | null;
}

/**
 * Upload a profile image to Supabase Storage
 * @param userId - The user's ID
 * @param file - The image file to upload
 * @returns Object with URL and potential error
 */
export async function uploadProfileImage(
  userId: string,
  file: File
): Promise<UploadResult> {
  try {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return { url: '', path: '', error: 'শুধু JPG, PNG, GIF, বা WebP ফাইল আপলোড করা যাবে' };
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return { url: '', path: '', error: 'ফাইলের সাইজ ৫MB এর বেশি হতে পারবে না' };
    }

    // Create unique filename
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `profiles/${fileName}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(PROFILE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      logger.error('Supabase upload error:', error);
      return { url: '', path: '', error: 'আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।' };
    }

    // Get public URL
    const publicUrl = getStorageUrl(PROFILE_BUCKET, filePath);

    logger.info(`Profile image uploaded: ${filePath}`);
    return { url: publicUrl, path: filePath, error: null };
  } catch (error) {
    logger.error('Storage error:', error);
    return { url: '', path: '', error: 'সার্ভার এরর। আবার চেষ্টা করুন।' };
  }
}

/**
 * Delete a profile image from Supabase Storage
 * @param imagePath - The path of the image to delete
 * @returns Boolean indicating success
 */
export async function deleteProfileImage(imagePath: string): Promise<boolean> {
  try {
    // Extract path from full URL if needed
    let path = imagePath;
    if (imagePath.includes('/storage/v1/object/public/')) {
      const parts = imagePath.split('/storage/v1/object/public/');
      if (parts[1]) {
        const bucketAndPath = parts[1];
        path = bucketAndPath.replace(`${PROFILE_BUCKET}/`, '');
      }
    }

    const { error } = await supabase.storage
      .from(PROFILE_BUCKET)
      .remove([path]);

    if (error) {
      logger.error('Delete error:', error);
      return false;
    }

    logger.info(`Profile image deleted: ${path}`);
    return true;
  } catch (error) {
    logger.error('Delete error:', error);
    return false;
  }
}

/**
 * Check if a URL is a Supabase Storage URL
 * @param url - The URL to check
 * @returns Boolean indicating if it's a Supabase URL
 */
export function isSupabaseUrl(url: string): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  return url.startsWith(supabaseUrl) || url.includes('supabase.co/storage');
}

/**
 * Convert a base64 image to a File object
 * @param base64 - The base64 string (with or without data URI prefix)
 * @param fileName - The desired file name
 * @returns File object
 */
export function base64ToFile(base64: string, fileName: string = 'image.jpg'): File {
  // Remove data URI prefix if present
  const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;
  const mimeType = base64.includes('data:') ? base64.split(';')[0].split(':')[1] : 'image/jpeg';

  const byteCharacters = atob(base64Data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });

  return new File([blob], fileName, { type: mimeType });
}
