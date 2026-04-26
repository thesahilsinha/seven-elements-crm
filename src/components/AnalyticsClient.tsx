'use client'
import { useState, useMemo } from 'react'
import { Lead, Profile, LeadStatus } from '@/types'
import { TrendingUp, Target, IndianRupee, Users } from 'lucide-react'

interface Props { leads: Lead[]; profile: Profile }

type Range = 'All Time' | 'Last Month' | 'Last Quarter' | 'Last Year'

const STATUS_COLORS: Record<LeadStatus, string> = {
  Won: '#22c55e', Proposal: '#f97316', Qualified: '#a855f7',
  Contacted: '#eab308', New: '#6b7280', Lost: '#ef4444',
}

export default function AnalyticsClient({ leads: allLeads, profile }: Props) {
  const [range, setRange] = useState<Range>('All Time')

  const leads = useMemo(() => {
    const now = new Date()
    return allLeads.filter(l => {
      const d = new Date(l.created_at)
      if (range === 'Last Month') { const m = new Date(now); m.setMonth(m.getMonth() - 1); return d >= m }
      if (range === 'Last Quarter') { const q = new Date(now); q.setMonth(q.getMonth() - 3); return d >= q }
      if (range === 'Last Year') { const y = new Date(now); y.setFullYear(y.getFullYear() - 1); return d >= y }
      return true
    })
  }, [allLeads, range])

  const won = leads.filter(l => l.status === 'Won')
  const totalPipeline = leads.reduce((s, l) => s + (l.value || 0), 0)
  const wonRevenue = won.reduce((s, l) => s + (l.value || 0), 0)
  const convRate = leads.length > 0 ? ((won.length / leads.length) * 100).toFixed(1) : '0.0'

  // Status breakdown
  const statusCounts: Partial<Record<LeadStatus, number>> = {}
  leads.forEach(l => { statusCounts[l.status] = (statusCounts[l.status] || 0) + 1 })

  // 6-month trend
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i))
    return { label: d.toLocaleString('default', { month: 'short' }), year: d.getFullYear(), month: d.getMonth() }
  })
  const trend = months.map(m => {
    const ml = allLeads.filter(l => { const d = new Date(l.created_at); return d.getMonth() === m.month && d.getFullYear() === m.year })
    return { ...m, count: ml.length, value: ml.reduce((s, l) => s + (l.value || 0), 0) }
  })
  const maxVal = Math.max(...trend.map(t => t.value), 1)

  // Avg deal
  const avgDeal = won.length > 0 ? Math.round(wonRevenue / won.length) : 0
  // Top service
  const svcCount: Record<string, number> = {}
  leads.forEach(l => { if (l.service) svcCount[l.service] = (svcCount[l.service] || 0) + 1 })
  const topService = Object.entries(svcCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'
  // Lost
  const lostCount = leads.filter(l => l.status === 'Lost').length

  function fmt(n: number) {
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
    if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
    return `₹${n.toLocaleString('en-IN')}`
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1 font-medium">Overall performance metrics</p>
        </div>
        <div className="flex gap-2 bg-white border border-gray-200 rounded-xl p-1">
          {(['All Time', 'Last Month', 'Last Quarter', 'Last Year'] as Range[]).map(r => (
            <button key={r} onClick={() => setRange(r)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${range === r ? 'bg-[#C8102E] text-white shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>{r}</button>
          ))}
        </div>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-4 gap-5 mb-6">
        {[
          { label: 'Total Leads', value: leads.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', sub: `${convRate}%` },
          { label: 'Won Deals', value: won.length, icon: Target, color: 'text-green-600', bg: 'bg-green-50', sub: `${convRate}% win rate` },
          { label: 'Total Pipeline Value', value: fmt(totalPipeline), icon: IndianRupee, color: 'text-purple-600', bg: 'bg-purple-50', sub: '' },
          { label: 'Won Revenue', value: fmt(wonRevenue), icon: TrendingUp, color: 'text-[#C8102E]', bg: 'bg-red-50', sub: '' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <div className={`p-2.5 rounded-xl ${s.bg} w-fit mb-4`}><s.icon className={s.color} size={22} /></div>
            <div className="text-3xl font-black text-gray-900">{s.value}</div>
            <div className="text-sm text-gray-500 font-semibold mt-1">{s.label}</div>
            {s.sub && <div className="text-xs text-green-600 font-bold mt-1">{s.sub}</div>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5 mb-5">
        {/* Status Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-black text-gray-900 mb-5 text-lg">Status Breakdown</h2>
          <div className="space-y-4">
            {Object.entries(statusCounts).sort((a, b) => b[1] - a[1]).map(([status, count]) => {
              const pct = leads.length > 0 ? ((count / leads.length) * 100).toFixed(1) : '0'
              const color = STATUS_COLORS[status as LeadStatus]
              return (
                <div key={status}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-bold text-gray-700">{status}</span>
                    <span className="text-sm font-black text-gray-900">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 6-Month Trend */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-black text-gray-900 mb-5 text-lg">6-Month Trend</h2>
          <div className="space-y-3">
            {trend.map(m => (
              <div key={m.label}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-bold text-gray-700 w-8">{m.label}</span>
                  <span className="text-xs text-gray-500 font-semibold">{m.count} leads</span>
                  <span className="text-xs font-black text-[#C8102E]">{fmt(m.value)}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#C8102E] rounded-full transition-all" style={{ width: `${(m.value / maxVal) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom stats */}
      <div className="grid grid-cols-3 gap-5">
        {[
          { label: 'Avg Deal Value', value: fmt(avgDeal), sub: 'Per won deal', icon: IndianRupee, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Top Service', value: topService, sub: `${svcCount[topService] || 0} leads`, icon: Target, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Lost Deals', value: lostCount, sub: `${leads.length > 0 ? ((lostCount / leads.length) * 100).toFixed(1) : 0}% of total`, icon: TrendingUp, color: 'text-red-600', bg: 'bg-red-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className={`p-2.5 rounded-xl ${s.bg} w-fit mb-4`}><s.icon className={s.color} size={20} /></div>
            <div className="text-sm font-bold text-gray-500 mb-1">{s.label}</div>
            <div className="text-2xl font-black text-gray-900 truncate">{s.value}</div>
            <div className="text-xs text-gray-500 font-medium mt-1">{s.sub}</div>
          </div>
        ))}
      </div>
    </div>
  )
}