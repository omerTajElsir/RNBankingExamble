// URL polyfill MUST be imported before any Supabase code
import 'react-native-url-polyfill/auto';

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';

// Create Supabase client without strict typing to allow flexible table operations
// In production, you should generate proper types using `supabase gen types typescript`
console.log('SUPABASE', 'Creating Supabase client', { url: env.supabaseUrl, key: env.supabaseAnonKey });
export const supabase: SupabaseClient = createClient(
  env.supabaseUrl,
  env.supabaseAnonKey,
  {
    auth: {
      persistSession: false, // We handle persistence with Keychain
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  }
);
