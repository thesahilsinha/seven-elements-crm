import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LeadsClient from '@/components/LeadsClient'
import { Lead, Profile } from '@/types'

export default async function LeadsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  let query = supabase.from('leads').select('*, profiles(full_name, email)')
  if (profile?.role !== 'admin') query = query.eq('assigned_to', user.id)
  const { data: leads } = await query.order('created_at', { ascending: false })

  let employees = null
  if (profile?.role === 'admin') {
    const { data } = await supabase.from('profiles').select('id, full_name, email')
    employees = data
  }

  return (
    <LeadsClient
      leads={(leads || []) as Lead[]}
      profile={profile as Profile}
      employees={(employees || []) as Profile[]}
    />
  )
}