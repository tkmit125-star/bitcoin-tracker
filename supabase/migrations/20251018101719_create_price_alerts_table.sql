/*
  # Create Bitcoin Price Alerts System

  1. New Tables
    - `price_alerts`
      - `id` (uuid, primary key) - Unique identifier for each alert
      - `target_price` (numeric) - The Bitcoin price that triggers the alert
      - `alert_type` (text) - Type of alert: 'above' or 'below'
      - `is_triggered` (boolean) - Whether the alert has been triggered
      - `note` (text, optional) - User's note about why they set this alert
      - `created_at` (timestamptz) - When the alert was created
      - `triggered_at` (timestamptz, optional) - When the alert was triggered

  2. Security
    - Enable RLS on `price_alerts` table
    - Add policy for anyone to read all alerts (public app)
    - Add policy for anyone to insert alerts (public app)
    - Add policy for anyone to update their own alerts (public app)
    - Add policy for anyone to delete alerts (public app)

  3. Notes
    - This is a public demo app, so RLS policies allow public access
    - In a production app with auth, you'd restrict to authenticated users
*/

CREATE TABLE IF NOT EXISTS price_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_price numeric NOT NULL CHECK (target_price > 0),
  alert_type text NOT NULL CHECK (alert_type IN ('above', 'below')),
  is_triggered boolean DEFAULT false NOT NULL,
  note text,
  created_at timestamptz DEFAULT now() NOT NULL,
  triggered_at timestamptz
);

-- Enable RLS
ALTER TABLE price_alerts ENABLE ROW LEVEL SECURITY;

-- Public access policies (since this is a demo app without auth)
CREATE POLICY "Anyone can view alerts"
  ON price_alerts
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can create alerts"
  ON price_alerts
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update alerts"
  ON price_alerts
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete alerts"
  ON price_alerts
  FOR DELETE
  TO anon
  USING (true);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_price_alerts_is_triggered ON price_alerts(is_triggered);
CREATE INDEX IF NOT EXISTS idx_price_alerts_created_at ON price_alerts(created_at DESC);