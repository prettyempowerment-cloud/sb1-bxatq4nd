import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type MedicalTimeline = {
  id: string;
  user_id: string;
  raw_input: string;
  formatted_output: string | null;
  created_at: string;
  updated_at: string;
};

export type AppointmentSummary = {
  id: string;
  user_id: string;
  symptoms: string | null;
  medications: string | null;
  concerns: string | null;
  formatted_summary: string | null;
  questions: string | null;
  created_at: string;
  updated_at: string;
};

export type LabResult = {
  id: string;
  user_id: string;
  raw_results: string;
  plain_language_explanation: string | null;
  created_at: string;
  updated_at: string;
};
