import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SettingsClient from '@/components/SettingsClient'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  let employees = null
  if (profile?.role === 'admin') {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    employees = data
  }

  return <SettingsClient profile={profile} employees={employees || []} />
}