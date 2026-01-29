import { useState } from 'react'

interface ReferralLinkProps {
  referralCode: string | null
  gameUrl: string
}

export default function ReferralLink({ referralCode, gameUrl }: ReferralLinkProps) {
  const [copied, setCopied] = useState(false)
  
  const referralUrl = referralCode 
    ? `${gameUrl}?ref=${referralCode}`
    : 'No referral code available'

  async function copyToClipboard() {
    if (!referralCode) return
    
    try {
      await navigator.clipboard.writeText(referralUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">🔗</span>
        <h3 className="font-semibold text-lg">Your Referral Link</h3>
      </div>
      
      <p className="text-sm text-gray-400 mb-4">
        Share this link with friends. You'll earn <span className="text-amber-400 font-semibold">20% lifetime commission</span> from all their ad earnings!
      </p>
      
      <div className="flex gap-2">
        <input
          type="text"
          value={referralUrl}
          readOnly
          className="flex-1 px-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-sm text-gray-300"
        />
        <button
          onClick={copyToClipboard}
          disabled={!referralCode}
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            copied 
              ? 'bg-green-600 text-white' 
              : 'bg-gradient-to-r from-amber-500 to-orange-500 text-dark-900 glow-button'
          } disabled:opacity-50`}
        >
          {copied ? '✓ Copied!' : 'Copy'}
        </button>
      </div>

      {referralCode && (
        <div className="mt-4 pt-4 border-t border-dark-700">
          <p className="text-xs text-gray-500">
            Your referral code: <span className="font-mono text-primary-400">{referralCode}</span>
          </p>
        </div>
      )}
    </div>
  )
}
