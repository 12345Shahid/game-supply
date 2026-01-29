import { ReactNode } from 'react'
import { User } from '../lib/supabase'
import Navbar from './Navbar'

interface LayoutProps {
  children: ReactNode
  user: User
  onLogout: () => void
}

export default function Layout({ children, user, onLogout }: LayoutProps) {
  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={onLogout} />
      <main className="pt-20 pb-8 px-4 max-w-6xl mx-auto">
        {children}
      </main>
    </div>
  )
}
