import { supabase, User } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

interface NavbarProps {
  user: User
  onLogout: () => void
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    onLogout()
    navigate('/login')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card rounded-none border-t-0 border-x-0">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎰</span>
          <div>
            <h1 className="font-bold text-lg gradient-text">Lucky Spin</h1>
            <p className="text-xs text-gray-500">Affiliate Dashboard</p>
          </div>
        </div>

        {/* User info */}
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium">{user.email?.split('@')[0]}</p>
            <p className="text-xs text-gray-500">Level {user.level || 1}</p>
          </div>
          
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg text-sm transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
