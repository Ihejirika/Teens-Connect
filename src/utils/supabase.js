import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qqlfnvecfgmfbzljbmmq.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbGZudmVjZmdtZmJ6bGpibW1xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxNzg0NDgsImV4cCI6MjEwMjc1NDQ0OH0.-nqjt1wO9c4Qfa4kCGA1EuzGybO7ObtLysV80iG6XPE'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)