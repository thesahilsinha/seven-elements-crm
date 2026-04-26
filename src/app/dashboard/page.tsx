import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TrendingUp, Users, Target, IndianRupee, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

function fmt(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n.toLocaleString('en-IN')}`
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  let query = supabase.from('leads').select('*')
  if (profile?.role !== 'admin') query = query.eq('assigned_to', user.id)
  const { data: leads } = await query.order('created_at', { ascending: false })

  const totalLeads = leads?.length || 0
  const wonLeads = leads?.filter(l => l.status === 'Won') || []
  const activeDeals = leads?.filter(l => !['Won', 'Lost'].includes(l.status)) || []
  const revenue = wonLeads.reduce((s, l) => s + (l.value || 0), 0)
  const conversionRate = totalLeads > 0 ? ((wonLeads.length / totalLeads) * 100).toFixed(1) : '0.0'
  const recent = leads?.slice(0, 5) || []

  const statusColor: Record<string, string> = {
    Won: 'bg-green-100 text-green-700',
    Lost: 'bg-red-100 text-red-700',
    Proposal: 'bg-blue-100 text-blue-700',
    Qualified: 'bg-purple-100 text-purple-700',
    Contacted: 'bg-yellow-100 text-yellow-700',
    New: 'bg-gray-100 text-gray-700',
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">Welcome back, {profile?.full_name?.split(' ')[0] || 'there'}!</h1>
        <p className="text-gray-500 mt-1 font-medium">Here's what's happening with your team today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[
          { label: 'Total Leads', value: totalLeads, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active Deals', value: activeDeals.length, icon: Target, color: 'text-[#C8102E]', bg: 'bg-red-50' },
          { label: 'Revenue', value: fmt(revenue), icon: IndianRupee, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Conversion Rate', value: `${conversionRate}%`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2.5 rounded-xl ${s.bg}`}>
                <s.icon className={s.color} size={22} />
              </div>
              <ArrowUpRight className="text-gray-300" size={18} />
            </div>
            <div className="text-3xl font-black text-gray-900">{s.value}</div>
            <div className="text-sm text-gray-500 font-semibold mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-8">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-black text-gray-900">Recent Activity</h2>
          <Link href="/dashboard/leads" className="text-sm font-semibold text-[#C8102E] hover:underline">View all</Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recent.length === 0 ? (
            <div className="p-8 text-center text-gray-400 font-medium">No leads yet. <Link href="/dashboard/leads" className="text-[#C8102E] hover:underline">Add your first lead →</Link></div>
          ) : recent.map(lead => (
            <div key={lead.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                  <Users size={18} className="text-[#C8102E]" />
                </div>
                <div>
                  <div className="font-bold text-gray-900 text-sm">{lead.company_name}</div>
                  <div className="text-xs text-gray-500 font-medium">{lead.service}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-gray-900 text-sm">₹{lead.value?.toLocaleString('en-IN')}</div>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${statusColor[lead.status]}`}>{lead.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { label: 'Won Deals', value: wonLeads.length, sub: `${fmt(revenue)} total value`, color: 'text-green-600', bg: 'bg-green-50', icon: TrendingUp },
          { label: 'In Progress', value: activeDeals.length, sub: `${totalLeads > 0 ? ((activeDeals.length / totalLeads) * 100).toFixed(1) : 0}% of total leads`, color: 'text-yellow-600', bg: 'bg-yellow-50', icon: Target },
          { label: 'Lost Deals', value: leads?.filter(l => l.status === 'Lost').length || 0, sub: `${totalLeads > 0 ? (((leads?.filter(l => l.status === 'Lost').length || 0) / totalLeads) * 100).toFixed(1) : 0}% of total leads`, color: 'text-red-600', bg: 'bg-red-50', icon: TrendingUp },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <div className={`p-2.5 rounded-xl ${s.bg} w-fit mb-4`}>
              <s.icon className={s.color} size={20} />
            </div>
            <div className="text-sm font-bold text-gray-500 mb-1">{s.label}</div>
            <div className="text-3xl font-black text-gray-900">{s.value}</div>
            <div className="text-xs text-gray-500 font-medium mt-1">{s.sub}</div>
          </div>
        ))}
      </div>
    </div>
  )
}