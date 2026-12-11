import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

// Check payments in Supabase
const url = process.env.VITE_SUPABASE_URL || 'https://vyomra.supabase.co';
const key = process.env.VITE_SUPABASE_ANON_KEY || '';

console.log("Supabase URL:", url);
