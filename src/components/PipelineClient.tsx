'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Lead, LeadStatus, Profile } from '@/types'
import { Phone, Mail, GripVertical } from 'lucide-react'

const COLUMNS: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost']
const COL_COLORS: Record<LeadStatus, { border: string; header: string; badge: string }> = {
  New: { border: 'border-blue-200', header: 'bg-blue-50 text-blue-700', badge: 'bg-blue-100 text-blue-700' },
  Contacted: { border: 'border-yellow-200', header: 'bg-yellow-50 text-yellow-700', badge: 'bg-yellow-100 text-yellow-700' },
  Qualified: { border: 'border-purple-200', header: 'bg-purple-50 text-purple-700', badge: 'bg-purple-100 text-purple-700' },
  Proposal: { border: 'border-orange-200', header: 'bg-orange-50 text-orange-700', badge: 'bg-orange-100 text-orange-700' },
  Won: { border: 'border-green-200', header: 'bg-green-50 text-green-700', badge: 'bg-green-100 text-green-700' },
  Lost: { border: 'border-red-200', header: 'bg-red-50 text-red-700', badge: 'bg-red-100 text-red-700' },
}

interface Props { leads: Lead[]; profile: Profile }

export default function PipelineClient({ leads: initialLeads, profile }: Props) {
  const [leads, setLeads] = useState(initialLeads)
  const [dragging, setDragging] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const byStatus = (s: LeadStatus) => leads.filter(l => l.status === s)
  const colValue = (s: LeadStatus) => leads.filter(l => l.status === s).reduce((sum, l) => sum + (l.value || 0), 0)

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDragging(id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = async (e: React.DragEvent, status: LeadStatus) => {
    e.preventDefault()
    if (!dragging) return
    const lead = leads.find(l => l.id === dragging)
    if (!lead || lead.status === status) { setDragging(null); return }
    setLeads(prev => prev.map(l => l.id === dragging ? { ...l, status } : l))
    await supabase.from('leads').update({ status }).eq('id', dragging)
    setDragging(null)
    router.refresh()
  }

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move' }

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-black text-gray-900">Sales Pipeline</h1>
        <p className="text-gray-500 mt-1 font-medium">Drag and drop leads to update their status</p>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {COLUMNS.map(s => {
          const c = COL_COLORS[s]
          return (
            <div key={s} className={`rounded-xl border-2 ${c.border} p-3 bg-white`}>
              <div className={`text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full w-fit ${c.header} mb-2`}>{s}</div>
              <div className="text-xl font-black text-gray-900">{byStatus(s).length}</div>
              <div className="text-xs text-gray-500 font-semibold">₹{colValue(s).toLocaleString('en-IN')}</div>
            </div>
          )
        })}
      </div>

      {/* Kanban */}
      <div className="flex gap-4 flex-1 overflow-x-auto scrollbar-hide pb-4">
        {COLUMNS.map(status => {
          const c = COL_COLORS[status]
          const colLeads = byStatus(status)
          return (
            <div
              key={status}
              onDrop={e => handleDrop(e, status)}
              onDragOver={handleDragOver}
              className={`flex-shrink-0 w-64 bg-white rounded-2xl border-2 ${c.border} flex flex-col`}
            >
              <div className={`p-4 border-b border-gray-100`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${c.header}`}>{status}</span>
                  <span className="text-xs font-bold text-gray-500">{colLeads.length}</span>
                </div>
              </div>
              <div className="flex-1 p-3 space-y-3 overflow-y-auto scrollbar-hide">
                {colLeads.length === 0 ? (
                  <div className="text-center text-gray-300 py-8 text-xs font-semibold">No leads</div>
                ) : colLeads.map(lead => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={e => handleDragStart(e, lead.id)}
                    className={`bg-white border border-gray-100 rounded-xl p-4 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow ${dragging === lead.id ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <GripVertical size={14} className="text-gray-300 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-gray-900 text-sm truncate">{lead.company_name}</div>
                        <div className="text-xs text-gray-500 font-medium truncate">{lead.service}</div>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-gray-700 ml-5 mb-2">{lead.contact_name}</div>
                    {lead.contact_email && <div className="text-xs text-gray-400 ml-5 flex items-center gap-1 mb-1 truncate"><Mail size={10} /> {lead.contact_email}</div>}
                    {lead.contact_phone && <div className="text-xs text-gray-400 ml-5 flex items-center gap-1 mb-2"><Phone size={10} /> {lead.contact_phone}</div>}
                    <div className="ml-5 flex items-center justify-between">
                      <span className="text-sm font-black text-[#C8102E]">₹{lead.value?.toLocaleString('en-IN')}</span>
                      {lead.tags?.[0] && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium truncate max-w-20">{lead.tags[0]}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}