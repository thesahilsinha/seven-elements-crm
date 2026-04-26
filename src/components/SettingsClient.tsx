'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Profile } from '@/types'
import { User, Shield, Save, Key } from 'lucide-react'

interface Props { profile: Profile | null; employees: Profile[] }

export default function SettingsClient({ profile, employees: initialEmployees }: Props) {
  const [employees, setEmployees] = useState(initialEmployees)
  const [name, setName] = useState(profile?.full_name || '')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [pwMsg, setPwMsg] = useState('')
  const supabase = createClient()
  const router = useRouter()

  if (!profile) return (
    <div className="p-8 flex items-center justify-center">
      <div className="text-gray-500 font-medium">Loading profile...</div>
    </div>
  )

  const saveProfile = async () => {
    setSaving(true)
    await supabase.from('profiles').update({ full_name: name }).eq('id', profile.id)
    setMsg('Profile updated!')
    setTimeout(() => setMsg(''), 3000)
    setSaving(false)
    router.refresh()
  }

  const changePassword = async () => {
    if (!newPw || newPw.length < 6) { setPwMsg('Password must be at least 6 characters'); return }
    const { error } = await supabase.auth.updateUser({ password: newPw })
    if (error) setPwMsg(error.message)
    else { setPwMsg('Password changed successfully!'); setCurrentPw(''); setNewPw('') }
    setTimeout(() => setPwMsg(''), 4000)
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1 font-medium">Manage your account and team</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Profile */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-red-50 rounded-xl"><User className="text-[#C8102E]" size={20} /></div>
            <h2 className="text-lg font-black text-gray-900">Profile</h2>
          </div>
          {msg && <div className="mb-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-2 font-semibold">{msg}</div>}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Full Name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] font-medium"
                placeholder="Your full name"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Email</label>
              <input
                value={profile.email || ''}
                disabled
                className="w-full px-3 py-2.5 border border-gray-100 rounded-xl text-sm bg-gray-50 text-gray-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Role</label>
              <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold ${profile.role === 'admin' ? 'bg-red-50 text-[#C8102E]' : 'bg-gray-100 text-gray-600'}`}>
                {profile.role === 'admin' ? <Shield size={14} /> : <User size={14} />}
                {profile.role === 'admin' ? 'Admin' : 'Employee'}
              </div>
            </div>
            <button
              onClick={saveProfile}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-3 bg-[#C8102E] hover:bg-[#A00D24] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-60"
            >
              <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>

        {/* Password */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-red-50 rounded-xl"><Key className="text-[#C8102E]" size={20} /></div>
            <h2 className="text-lg font-black text-gray-900">Change Password</h2>
          </div>
          {pwMsg && (
            <div className={`mb-4 text-sm rounded-lg px-4 py-2 font-semibold border ${pwMsg.includes('successfully') ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
              {pwMsg}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">New Password</label>
              <input
                type="password"
                value={newPw}
                onChange={e => setNewPw(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] font-medium"
              />
            </div>
            <button
              onClick={changePassword}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 hover:bg-gray-700 text-white rounded-xl font-bold text-sm transition-colors"
            >
              <Key size={16} /> Update Password
            </button>
          </div>
        </div>

        {/* Team Management — admin only */}
        {profile.role === 'admin' && (
          <div className="col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-red-50 rounded-xl"><Shield className="text-[#C8102E]" size={20} /></div>
                <h2 className="text-lg font-black text-gray-900">Team Management</h2>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs font-semibold px-3 py-2 rounded-xl">
                💡 Add users via Supabase Dashboard → Authentication → Users
              </div>
            </div>
            {employees.length === 0 ? (
              <div className="text-center py-8 text-gray-400 font-medium">No team members found</div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-gray-100">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      {['Name', 'Email', 'Role', 'Joined'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {employees.map(emp => (
                      <tr key={emp.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-[#C8102E] rounded-lg flex items-center justify-center text-white font-black text-xs">
                              {emp.full_name?.[0]?.toUpperCase() || emp.email?.[0]?.toUpperCase() || '?'}
                            </div>
                            <span className="font-semibold text-gray-900 text-sm">{emp.full_name || 'Unnamed'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 font-medium">{emp.email}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${emp.role === 'admin' ? 'bg-red-100 text-[#C8102E]' : 'bg-gray-100 text-gray-600'}`}>
                            {emp.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500 font-medium">
                          {new Date(emp.created_at).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}