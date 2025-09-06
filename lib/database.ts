import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables")
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

// Database schema types
export interface User {
  id: string
  email: string
  password_hash: string
  first_name: string
  last_name: string
  phone?: string
  role: "user" | "admin"
  email_verified: boolean
  subscribe_newsletter: boolean
  created_at: string
  updated_at: string
  last_login?: string
}

export interface ScanResult {
  id: string
  user_id: string
  email_scanned: string
  privacy_score: number
  breach_count: number
  password_compromised: boolean
  dark_web_findings: number
  scan_data: any
  created_at: string
}

export interface UserSettings {
  id: string
  user_id: string
  notifications_enabled: boolean
  email_notifications: boolean
  sms_notifications: boolean
  dark_web_monitoring: boolean
  scan_frequency: "daily" | "weekly" | "monthly"
  weekly_reports: boolean
  auto_scan_enabled: boolean
  breach_alerts: boolean
  darkweb_alerts: boolean
  created_at: string
  updated_at: string
}

// Test database connection
export async function testDatabaseConnection() {
  try {
    const { data, error } = await supabase.from("users").select("count").limit(1)

    if (error) {
      console.error("Database connection test failed:", error)
      return false
    }

    console.log("Database connection successful")
    return true
  } catch (error) {
    console.error("Database connection error:", error)
    return false
  }
}
