import { useEffect, useState } from 'react'
import { supabase, User, DashboardStats } from '../lib/supabase'
import StatsCard from '../components/StatsCard'
import ReferralLink from '../components/ReferralLink'

interface DashboardProps {
  user: User
}

// Game URL - update this to your production URL
const GAME_URL = 'https://lucky-spin-casino-chi.vercel.app'

export default function Dashboard({ user }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats>({
    adsWatched: 0,
    ownEarnings: 0,
    referralCount: 0,
    referralEarnings: 0,
    totalEarnings: 0,
    withdrawableBalance: 0,
    pendingWithdrawals: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [user.id])

  async function loadStats() {
    try {
      // Get own ad watches
      const { data: adWatches, error: adError } = await supabase
        .from('ad_watches')
        .select('*')
        .eq('user_id', user.id)

      if (adError) console.error('Ad watches error:', adError)

      // Get referred users
      const { data: referrals, error: refError } = await supabase
        .from('users')
        .select('id')
        .eq('referred_by', user.id)

      if (refError) console.error('Referrals error:', refError)

      // Calculate referral earnings (20% of referred users' ad earnings)
      let referralEarnings = 0
      if (referrals && referrals.length > 0) {
        const referralIds = referrals.map(r => r.id)
        const { data: referralAds } = await supabase
          .from('ad_watches')
          .select('earnings')
          .in('user_id', referralIds)

        if (referralAds) {
          referralEarnings = referralAds.reduce((sum, ad) => sum + (ad.earnings || 0), 0) * 0.20
        }
      }

      // Get pending withdrawals
      const { data: withdrawals } = await supabase
        .from('withdrawals')
        .select('amount')
        .eq('user_id', user.id)
        .eq('status', 'pending')

      const pendingAmount = withdrawals?.reduce((sum, w) => sum + w.amount, 0) || 0

      // Calculate totals
      const ownEarnings = adWatches?.reduce((sum, ad) => sum + (ad.earnings || 0), 0) || 0
      const totalEarnings = ownEarnings + referralEarnings

      setStats({
        adsWatched: adWatches?.length || 0,
        ownEarnings,
        referralCount: referrals?.length || 0,
        referralEarnings,
        totalEarnings,
        withdrawableBalance: user.withdrawable_balance || totalEarnings,
        pendingWithdrawals: pendingAmount,
      })
    } catch (err) {
      console.error('Error loading stats:', err)
    } finally {
      setLoading(false)
    }
  }

  function formatMoney(amount: number): string {
    return '$' + amount.toFixed(4)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back, <span className="gradient-text">{user.email?.split('@')[0]}</span>
        </h1>
        <p className="text-gray-400 mt-1">Track your earnings and referrals</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon="📺"
          label="Ads Watched"
          value={stats.adsWatched}
          subtext="Total ad views"
        />
        <StatsCard
          icon="💰"
          label="Your Earnings"
          value={formatMoney(stats.ownEarnings)}
          subtext="From your ads"
          color="gold"
        />
        <StatsCard
          icon="👥"
          label="Referrals"
          value={stats.referralCount}
          subtext="Users you referred"
          color="purple"
        />
        <StatsCard
          icon="🎁"
          label="Referral Earnings"
          value={formatMoney(stats.referralEarnings)}
          subtext="20% lifetime commission"
          color="green"
        />
      </div>

      {/* Total Earnings Card */}
      <div className="glass-card p-6 bg-gradient-to-r from-amber-900/20 to-orange-900/20 border-amber-500/30">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-gray-400">Total Earnings</p>
            <p className="text-4xl font-bold gradient-text">{formatMoney(stats.totalEarnings)}</p>
            <p className="text-sm text-gray-500 mt-1">
              Withdrawable: {formatMoney(stats.withdrawableBalance)}
              {stats.pendingWithdrawals > 0 && (
                <span className="text-amber-400 ml-2">
                  ({formatMoney(stats.pendingWithdrawals)} pending)
                </span>
              )}
            </p>
          </div>
          <button
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-lg glow-button disabled:opacity-50"
            disabled={stats.withdrawableBalance < 1}
          >
            Request Withdrawal
          </button>
        </div>
      </div>

      {/* Referral Link */}
      <ReferralLink 
        referralCode={user.referral_code} 
        gameUrl={GAME_URL}
      />

      {/* Info Section */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-lg mb-4">💡 How It Works</h3>
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          <div className="p-4 bg-dark-800/50 rounded-lg">
            <p className="text-2xl mb-2">1️⃣</p>
            <p className="font-medium">Play & Watch Ads</p>
            <p className="text-gray-400 mt-1">Earn money for each ad you watch in the game</p>
          </div>
          <div className="p-4 bg-dark-800/50 rounded-lg">
            <p className="text-2xl mb-2">2️⃣</p>
            <p className="font-medium">Share Your Link</p>
            <p className="text-gray-400 mt-1">Invite friends using your unique referral link</p>
          </div>
          <div className="p-4 bg-dark-800/50 rounded-lg">
            <p className="text-2xl mb-2">3️⃣</p>
            <p className="font-medium">Earn 20% Forever</p>
            <p className="text-gray-400 mt-1">Get 20% of everything your referrals earn, for life!</p>
          </div>
        </div>
      </div>

      {/* Game Link */}
      <div className="text-center py-4">
        <a
          href={GAME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-primary-400 hover:text-primary-300 transition-colors"
        >
          🎰 Play Lucky Spin Casino
          <span className="text-sm">→</span>
        </a>
      </div>
    </div>
  )
}
