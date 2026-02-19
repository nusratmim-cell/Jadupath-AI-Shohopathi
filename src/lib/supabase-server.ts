/**
 * @file supabase-server.ts
 * @description Server-side Supabase client with service role key for secure database operations
 *
 * IMPORTANT: Only use this in API routes (server-side), NEVER on the client.
 * The service role key bypasses Row Level Security (RLS) and can access all data.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

let serverSupabaseClient: SupabaseClient | null = null;

/**
 * Create a server-side Supabase client with service role key
 * This client bypasses RLS and should only be used in API routes
 */
export function createServerSupabaseClient(): SupabaseClient {
  // Return cached client if available
  if (serverSupabaseClient) {
    return serverSupabaseClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable');
  }

  if (!serviceRoleKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable. This is required for server-side auth operations.');
  }

  serverSupabaseClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return serverSupabaseClient;
}

/**
 * Get the server Supabase client (alias for createServerSupabaseClient)
 */
export const getServerSupabase = createServerSupabaseClient;

export default createServerSupabaseClient;
