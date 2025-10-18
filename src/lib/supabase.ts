import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface PriceAlert {
  id: string;
  target_price: number;
  alert_type: 'above' | 'below';
  is_triggered: boolean;
  note?: string;
  created_at: string;
  triggered_at?: string;
}
