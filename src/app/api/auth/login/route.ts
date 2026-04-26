import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

export async function POST(request: NextRequest) {
  const { email, password, role } = await request.json()

  if (!email || !password || !role) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  // Force confirm the user and validate via admin client
  const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers()
  if (listError) return NextResponse.json({ error: listError.message }, { status: 500 })

  const user = users.users.find(u => u.email === email)
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  // Auto-confirm email if not confirmed
  if (!user.email_confirmed_at) {
    await supabaseAdmin.auth.admin.updateUserById(user.id, { email_confirm: true })
  }

  // Check role in profiles
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    // Create profile if missing
    await supabaseAdmin.from('profiles').insert({
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name || '',
      role: role,
    })
  } else if (profile.role !== role) {
    return NextResponse.json(
      { error: `This account is registered as ${profile.role}, not ${role}.` },
      { status: 403 }
    )
  }

  return NextResponse.json({ success: true })
}