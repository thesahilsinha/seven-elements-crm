export type Role = 'admin' | 'employee'
export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Won' | 'Lost'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: Role
  created_at: string
}

export interface Lead {
  id: string
  company_name: string
  service: string
  contact_name: string
  contact_email: string
  contact_phone: string
  status: LeadStatus
  value: number
  tags: string[]
  notes: string
  assigned_to: string
  created_by: string
  created_at: string
  updated_at: string
  profiles?: Profile
}