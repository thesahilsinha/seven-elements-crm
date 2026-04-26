'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Shield, User, LogIn, Eye, EyeOff } from 'lucide-react'

const USERS = {
  'admin.sevenelementsdesign@gmail.com': { password: 'Admin@1234', role: 'admin' },
  'employee.sevenelementsdesign@gmail.com': { password: 'Employee@1234', role: 'employee' },
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'employee' | 'admin'>('employee')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return }
    setLoading(true)
    setError('')

    const user = USERS[email as keyof typeof USERS]
    if (!user) { setError('Invalid email or password'); setLoading(false); return }
    if (user.password !== password) { setError('Invalid email or password'); setLoading(false); return }
    if (user.role !== role) { setError(`This account is a ${user.role} account, not ${role}`); setLoading(false); return }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-10">
          <img
            src="https://sevenelementsdesign.in/wp-content/uploads/2022/01/sticker-04.png"
            alt="Seven Elements"
            className="h-20 w-20 object-contain mb-4"
          />
          <h1 className="text-3xl font-black tracking-tight text-gray-900">
            Seven Elements <span className="text-[#C8102E]">CRM</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1 font-medium">Transforming Business Relationships</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-8">
          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 font-medium">
              {error}
            </div>
          )}

          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@sevenelementsdesign.in"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:border-transparent bg-gray-50 font-medium placeholder:text-gray-400"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <div className="mb-5 relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:border-transparent bg-gray-50 font-medium placeholder:text-gray-400 pr-12"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Login As</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setRole('employee')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
                  role === 'employee'
                    ? 'border-[#C8102E] bg-[#C8102E] text-white'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300 bg-white'
                }`}
              >
                <User size={16} /> Employee
              </button>
              <button
                onClick={() => setRole('admin')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
                  role === 'admin'
                    ? 'border-[#C8102E] bg-[#C8102E] text-white'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300 bg-white'
                }`}
              >
                <Shield size={16} /> Admin
              </button>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-[#C8102E] hover:bg-[#A00D24] text-white py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <><LogIn size={18} /> Sign In</>
            )}
          </button>

          <div className="mt-4 p-3 bg-gray-50 rounded-xl">
            <p className="text-xs font-bold text-gray-500 mb-1">Admin credentials:</p>
            <p className="text-xs text-gray-500 font-medium">admin.sevenelementsdesign@gmail.com / Admin@1234</p>
            <p className="text-xs font-bold text-gray-500 mt-2 mb-1">Employee credentials:</p>
            <p className="text-xs text-gray-500 font-medium">employee.sevenelementsdesign@gmail.com / Employee@1234</p>
          </div>
        </div>
      </div>
    </div>
  )
}