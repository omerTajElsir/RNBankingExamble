import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env';

interface EnvConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  isDev: boolean;
}

const validateEnv = (): EnvConfig => {
  if (!SUPABASE_URL) {
    throw new Error('SUPABASE_URL is not defined in environment variables');
  }

  if (!SUPABASE_ANON_KEY) {
    throw new Error('SUPABASE_ANON_KEY is not defined in environment variables');
  }

  return {
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY,
    isDev: __DEV__,
  };
};

export const env = validateEnv();

