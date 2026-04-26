import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PipelineClient from '@/components/PipelineClient'

export default async function PipelinePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  let query = supabase.from('leads').select('*')
  if (profile?.role !== 'admin') query = query.eq('assigned_to', user.id)
  const { data: leads } = await query.order('created_at', { ascending: false })

  return <PipelineClient leads={leads || []} profile={profile} />
}