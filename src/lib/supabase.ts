import { createClient } from '@supabase/supabase-js'

// Same Supabase instance as the casino game
const supabaseUrl = 'https://ltparkjeinzljunycfgj.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0cGFya2plaW56bGp1bnljZmdqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxMTQ3OTYsImV4cCI6MjA4MzY5MDc5Nn0.OTFY-ra-esdRE6ZZOy0O-7xGZUBG1BVhpQmEnGDqZpY'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Types for our database
export interface User {
  id: string
  email: string
  balance: number
  total_spins: number
  total_wins: number
  level: number
  xp: number
  streak_days: number
  referral_code: string | null
  referred_by: string | null
  total_earnings: number
  referral_earnings: number
  withdrawable_balance: number
  created_at: string
  updated_at: string
}

export interface AdWatch {
  id: string
  user_id: string
  ad_type: string
  reward_amount: number
  cpm_rate: number
  earnings: number
  created_at: string
}

export interface Withdrawal {
  id: string
  user_id: string
  amount: number
  status: 'pending' | 'approved' | 'paid' | 'rejected'
  payment_method: string | null
  payment_details: Record<string, unknown> | null
  admin_notes: string | null
  created_at: string
  processed_at: string | null
}

export interface DashboardStats {
  adsWatched: number
  ownEarnings: number
  referralCount: number
  referralEarnings: number
  totalEarnings: number
  withdrawableBalance: number
  pendingWithdrawals: number
}
