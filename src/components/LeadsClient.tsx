'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Plus, Search, Filter, Pencil, Trash2, X, Tag, Phone, Mail, Building, ChevronDown } from 'lucide-react'
import { Lead, LeadStatus, Profile } from '@/types'

const STATUSES: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost']
const STATUS_COLORS: Record<LeadStatus, string> = {
  New: 'bg-gray-100 text-gray-700',
  Contacted: 'bg-yellow-100 text-yellow-700',
  Qualified: 'bg-purple-100 text-purple-700',
  Proposal: 'bg-blue-100 text-blue-700',
  Won: 'bg-green-100 text-green-700',
  Lost: 'bg-red-100 text-red-700',
}

interface Props { leads: Lead[]; profile: Profile; employees: Profile[] }

const emptyForm = { company_name: '', service: '', contact_name: '', contact_email: '', contact_phone: '', status: 'New' as LeadStatus, value: '', tags: '', notes: '', assigned_to: '' }

export default function LeadsClient({ leads: initialLeads, profile, employees }: Props) {
  const [leads, setLeads] = useState(initialLeads)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All Status')
  const [showModal, setShowModal] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const filtered = leads.filter(l => {
    const matchSearch = l.company_name.toLowerCase().includes(search.toLowerCase()) ||
      l.contact_name.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'All Status' || l.status === filterStatus
    return matchSearch && matchStatus
  })

  const openAdd = () => {
    setEditingLead(null)
    setForm({ ...emptyForm, assigned_to: profile.id })
    setShowModal(true)
  }

  const openEdit = (lead: Lead) => {
    setEditingLead(lead)
    setForm({
      company_name: lead.company_name,
      service: lead.service || '',
      contact_name: lead.contact_name,
      contact_email: lead.contact_email || '',
      contact_phone: lead.contact_phone || '',
      status: lead.status,
      value: String(lead.value || ''),
      tags: (lead.tags || []).join(', '),
      notes: lead.notes || '',
      assigned_to: lead.assigned_to || profile.id,
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.company_name || !form.contact_name) return
    setLoading(true)
    const payload = {
      company_name: form.company_name,
      service: form.service,
      contact_name: form.contact_name,
      contact_email: form.contact_email,
      contact_phone: form.contact_phone,
      status: form.status,
      value: Number(form.value) || 0,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      notes: form.notes,
      assigned_to: form.assigned_to || profile.id,
    }

    if (editingLead) {
      const { data } = await supabase.from('leads').update(payload).eq('id', editingLead.id).select().single()
      if (data) setLeads(prev => prev.map(l => l.id === data.id ? data : l))
    } else {
      const { data } = await supabase.from('leads').insert({ ...payload, created_by: profile.id }).select().single()
      if (data) setLeads(prev => [data, ...prev])
    }
    setShowModal(false)
    setLoading(false)
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this lead?')) return
    await supabase.from('leads').delete().eq('id', id)
    setLeads(prev => prev.filter(l => l.id !== id))
    router.refresh()
  }

  const counts = { total: leads.length, new: leads.filter(l => l.status === 'New').length, qualified: leads.filter(l => l.status === 'Qualified').length, won: leads.filter(l => l.status === 'Won').length }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Leads</h1>
          <p className="text-gray-500 mt-1 font-medium">Manage all leads</p>
        </div>
        <button onClick={openAdd} className="bg-[#C8102E] hover:bg-[#A00D24] text-white px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors shadow-sm">
          <Plus size={18} /> Add Lead
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3.5 text-gray-400" size={16} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..." className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] bg-white font-medium" />
        </div>
        <div className="relative">
          <Filter className="absolute left-4 top-3.5 text-gray-400" size={16} />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="pl-11 pr-8 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] bg-white font-semibold appearance-none">
            <option>All Status</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Count cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Leads', value: counts.total, color: 'text-gray-900' },
          { label: 'New', value: counts.new, color: 'text-blue-600' },
          { label: 'Qualified', value: counts.qualified, color: 'text-purple-600' },
          { label: 'Won', value: counts.won, color: 'text-green-600' },
        ].map(c => (
          <div key={c.label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 mb-1">{c.label}</div>
            <div className={`text-2xl font-black ${c.color}`}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {['Company', 'Contact', 'Status', 'Value', 'Tags', 'Assigned To', 'Actions'].map(h => (
                <th key={h} className="px-5 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-400 font-medium">No leads found</td></tr>
            ) : filtered.map(lead => (
              <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4">
                  <div className="font-bold text-gray-900 text-sm">{lead.company_name}</div>
                  <div className="text-xs text-gray-500 font-medium">{lead.service}</div>
                </td>
                <td className="px-5 py-4">
                  <div className="font-semibold text-gray-900 text-sm">{lead.contact_name}</div>
                  {lead.contact_email && <div className="text-xs text-gray-500 flex items-center gap-1"><Mail size={10} /> {lead.contact_email}</div>}
                  {lead.contact_phone && <div className="text-xs text-gray-500 flex items-center gap-1"><Phone size={10} /> {lead.contact_phone}</div>}
                </td>
                <td className="px-5 py-4">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${STATUS_COLORS[lead.status]}`}>{lead.status}</span>
                </td>
                <td className="px-5 py-4 font-bold text-gray-900 text-sm">₹{lead.value?.toLocaleString('en-IN')}</td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1">
                    {(lead.tags || []).map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-1"><Tag size={9} /> {tag}</span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-gray-600 font-medium">{(lead as any).profiles?.email || lead.assigned_to?.slice(0, 8)}</td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(lead)} className="p-2 text-gray-400 hover:text-[#C8102E] hover:bg-red-50 rounded-lg transition-colors"><Pencil size={14} /></button>
                    {profile.role === 'admin' && <button onClick={() => handleDelete(lead.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} /></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-black text-gray-900">{editingLead ? 'Edit Lead' : 'Add New Lead'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: 'Company Name *', key: 'company_name', placeholder: 'Acme Corp' },
                { label: 'Service', key: 'service', placeholder: 'Brand Strategy' },
                { label: 'Contact Name *', key: 'contact_name', placeholder: 'John Doe' },
                { label: 'Contact Email', key: 'contact_email', placeholder: 'john@example.com' },
                { label: 'Contact Phone', key: 'contact_phone', placeholder: '+91 98765 43210' },
                { label: 'Value (₹)', key: 'value', placeholder: '50000' },
                { label: 'Tags (comma separated)', key: 'tags', placeholder: 'Payment Received, Urgent' },
                { label: 'Notes', key: 'notes', placeholder: 'Any additional notes...' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">{f.label}</label>
                  {f.key === 'notes' ? (
                    <textarea value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] font-medium resize-none" />
                  ) : (
                    <input value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] font-medium" />
                  )}
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Status</label>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as LeadStatus }))} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] font-medium">
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              {profile.role === 'admin' && employees.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Assign To</label>
                  <select value={form.assigned_to} onChange={e => setForm(p => ({ ...p, assigned_to: e.target.value }))} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E] font-medium">
                    {employees.map(e => <option key={e.id} value={e.id}>{e.full_name} ({e.email})</option>)}
                  </select>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={loading} className="flex-1 py-3 bg-[#C8102E] hover:bg-[#A00D24] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-60">
                {loading ? 'Saving...' : editingLead ? 'Save Changes' : 'Add Lead'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}