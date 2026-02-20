import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://lfvretedvwtxsxisjmfv.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxmdnJldGVkdnd0eHN4aXNqbWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0NjkzOTYsImV4cCI6MjA4NzA0NTM5Nn0.Ht1UZPg96ENxvJ4kgiY-piIeLlt_BelbLNdC-1CEeK4"

export const supabase = createClient(supabaseUrl, supabaseKey)