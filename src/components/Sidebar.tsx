'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Users, GitBranch, BarChart2, Settings, LogOut, Shield, User, Sun, Moon, ExternalLink } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/leads', label: 'Leads', icon: Users },
  { href: '/dashboard/pipeline', label: 'Pipeline', icon: GitBranch },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ profile }: { profile: any }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    if (saved === 'dark') { setDark(true); document.documentElement.classList.add('dark') }
  }, [])

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col h-full shadow-sm flex-shrink-0 transition-colors duration-200">
        {/* Logo */}
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <img src="https://sevenelementsdesign.in/wp-content/uploads/2022/01/sticker-04.png" alt="Seven Elements" className="h-9 w-9 object-contain" />
            <div>
              <div className="font-black text-gray-900 dark:text-white text-base leading-tight">Seven Elements</div>
              <div className="text-[#C8102E] font-black text-sm leading-tight">CRM</div>
            </div>
          </div>
          <div className="mt-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {profile?.role === 'admin' ? 'Admin Panel' : 'Employee Panel'}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                  active
                    ? 'bg-[#C8102E] text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Dark mode toggle */}
        <div className="px-4 pb-2">
          <button
            onClick={toggleDark}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              {dark ? <Moon size={16} className="text-[#C8102E]" /> : <Sun size={16} className="text-[#C8102E]" />}
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{dark ? 'Dark Mode' : 'Light Mode'}</span>
            </div>
            {/* Toggle pill */}
            <div className={`w-10 h-5 rounded-full transition-colors duration-200 relative ${dark ? 'bg-[#C8102E]' : 'bg-gray-300'}`}>
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${dark ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
          </button>
        </div>

        {/* User */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 mb-3">
            <div className="w-9 h-9 bg-[#C8102E] rounded-xl flex items-center justify-center text-white font-black text-sm">
              {profile?.full_name?.[0]?.toUpperCase() || profile?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-gray-900 dark:text-white text-sm truncate">{profile?.full_name || 'User'}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 truncate font-medium">{profile?.email}</div>
            </div>
            {profile?.role === 'admin' ? <Shield size={14} className="text-[#C8102E] flex-shrink-0" /> : <User size={14} className="text-gray-400 flex-shrink-0" />}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl font-semibold text-sm transition-colors"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Floating button */}
      
        <a href="https://sevenelementsdemo.vercel.app/KZ360.html"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[#C8102E] hover:bg-[#A00D24] text-white px-4 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all font-bold text-sm group"
      >
        <img src="https://sevenelementsdesign.in/wp-content/uploads/2022/01/sticker-04.png" alt="" className="h-5 w-5 object-contain brightness-0 invert" />
        <span>KZ360</span>
        <ExternalLink size={14} className="opacity-70 group-hover:opacity-100 transition-opacity" />
      </a>
    </>
  )
}