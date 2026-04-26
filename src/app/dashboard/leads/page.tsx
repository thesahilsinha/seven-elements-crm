import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LeadsClient from '@/components/LeadsClient'
import { Profile } from '@/types'

export default async function LeadsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  let query = supabase
    .from('leads')
    .select('*, profiles!leads_assigned_to_fkey(full_name, email)')

  if (profile?.role !== 'admin') query = query.eq('assigned_to', user.id)

  const { data: leads, error } = await query.order('created_at', { ascending: false })

  console.log('leads:', leads, 'error:', error)

  let employees: Profile[] = []
  if (profile?.role === 'admin') {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, created_at')
    employees = (data || []) as Profile[]
  }

  return (
    <LeadsClient
      leads={leads || []}
      profile={profile as Profile}
      employees={employees}
    />
  )
}