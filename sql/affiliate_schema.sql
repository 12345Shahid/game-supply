-- Affiliate Dashboard - Database Schema Additions
-- Run this in Supabase SQL Editor (after existing schema)

-- ============================================
-- 1. ADD NEW COLUMNS TO USERS TABLE
-- ============================================

-- Referral tracking
ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES users(id);
ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE;

-- Earnings tracking (in USD, 4 decimal precision)
ALTER TABLE users ADD COLUMN IF NOT EXISTS total_earnings DECIMAL(10,4) DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_earnings DECIMAL(10,4) DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS withdrawable_balance DECIMAL(10,4) DEFAULT 0;

-- Generate referral codes for existing users
UPDATE users 
SET referral_code = UPPER(SUBSTRING(MD5(id::text || created_at::text), 1, 8))
WHERE referral_code IS NULL;

-- ============================================
-- 2. UPDATE AD_WATCHES TABLE
-- ============================================

-- Add earnings columns for CPM tracking
ALTER TABLE ad_watches ADD COLUMN IF NOT EXISTS cpm_rate DECIMAL(6,4) DEFAULT 0.50;
ALTER TABLE ad_watches ADD COLUMN IF NOT EXISTS earnings DECIMAL(10,6) DEFAULT 0;

-- ============================================
-- 3. CREATE WITHDRAWALS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS withdrawals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10,4) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected')),
  payment_method TEXT,
  payment_details JSONB,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- Enable RLS on withdrawals
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;

-- Users can view their own withdrawals
CREATE POLICY "Users can view own withdrawals" ON withdrawals
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own withdrawal requests
CREATE POLICY "Users can insert own withdrawals" ON withdrawals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON withdrawals(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
CREATE INDEX IF NOT EXISTS idx_users_referred_by ON users(referred_by);

-- ============================================
-- 4. UPDATE TRIGGER FOR NEW USERS
-- ============================================

-- Update the new user function to include referral code
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, balance, level, xp, referral_code)
  VALUES (
    NEW.id, 
    NEW.email, 
    1000, 
    1, 
    0,
    UPPER(SUBSTRING(MD5(NEW.id::text || NOW()::text), 1, 8))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 5. HELPER FUNCTION: Calculate User Earnings
-- ============================================

CREATE OR REPLACE FUNCTION calculate_user_earnings(target_user_id UUID)
RETURNS TABLE (
  own_ads_count BIGINT,
  own_earnings DECIMAL,
  referred_users_count BIGINT,
  referral_earnings DECIMAL,
  total_earnings DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  WITH own_stats AS (
    SELECT 
      COUNT(*) as ad_count,
      COALESCE(SUM(earnings), 0) as earnings
    FROM ad_watches 
    WHERE user_id = target_user_id
  ),
  referral_stats AS (
    SELECT 
      COUNT(DISTINCT u.id) as ref_count,
      COALESCE(SUM(a.earnings), 0) * 0.20 as ref_earnings
    FROM users u
    LEFT JOIN ad_watches a ON a.user_id = u.id
    WHERE u.referred_by = target_user_id
  )
  SELECT 
    os.ad_count,
    os.earnings,
    rs.ref_count,
    rs.ref_earnings,
    os.earnings + rs.ref_earnings as total
  FROM own_stats os, referral_stats rs;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Success message
SELECT 'Affiliate schema additions complete! ✅' as status;
