/*
  # Health Advocate Platform Schema

  1. New Tables
    - `medical_timelines`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `raw_input` (text) - User's messy notes
      - `formatted_output` (text) - AI-generated timeline
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `appointment_summaries`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `symptoms` (text)
      - `medications` (text)
      - `concerns` (text)
      - `formatted_summary` (text) - AI-generated summary
      - `questions` (text) - AI-generated questions
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `lab_results`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `raw_results` (text)
      - `plain_language_explanation` (text) - AI-generated explanation
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only read/write their own data
    - All operations require authentication
*/

CREATE TABLE IF NOT EXISTS medical_timelines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  raw_input text NOT NULL,
  formatted_output text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS appointment_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  symptoms text,
  medications text,
  concerns text,
  formatted_summary text,
  questions text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS lab_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  raw_results text NOT NULL,
  plain_language_explanation text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE medical_timelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own medical timelines"
  ON medical_timelines FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own medical timelines"
  ON medical_timelines FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own medical timelines"
  ON medical_timelines FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own medical timelines"
  ON medical_timelines FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own appointment summaries"
  ON appointment_summaries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own appointment summaries"
  ON appointment_summaries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own appointment summaries"
  ON appointment_summaries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own appointment summaries"
  ON appointment_summaries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own lab results"
  ON lab_results FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own lab results"
  ON lab_results FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lab results"
  ON lab_results FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own lab results"
  ON lab_results FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);