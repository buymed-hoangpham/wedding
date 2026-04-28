export interface Guest {
  id: string
  name: string
  phone: string | null
  party_size: number
  relationship: string | null
  invited_by: InvitedBy
  table_number: number | null
  confirmed: boolean
  gift: string | null
  envelope_amount: number
  notes: string | null
  created_at: string
  updated_at: string
}

export type InvitedBy = 'ba' | 'me' | 'hoang' | 'uyen'

export type GuestInsert = Omit<Guest, 'id' | 'created_at' | 'updated_at'>
export type GuestUpdate = Partial<GuestInsert>

export interface GuestStats {
  totalGuests: number
  totalPartySize: number
  confirmedCount: number
  pendingCount: number
  totalEnvelope: number
  byInviter: Record<InvitedBy, { count: number; partySize: number; envelope: number }>
}

export const INVITER_OPTIONS: { value: InvitedBy; label: string }[] = [
  { value: 'ba', label: 'Ba' },
  { value: 'me', label: 'Mẹ' },
  { value: 'hoang', label: 'Hoàng' },
  { value: 'uyen', label: 'Uyên' },
]

export const RELATIONSHIP_OPTIONS = [
  'Họ hàng',
  'Bạn bè',
  'Đồng nghiệp',
  'Hàng xóm',
  'Bạn học',
  'Đối tác',
  'Khác',
]

export const INVITER_LABELS: Record<InvitedBy, string> = {
  ba: 'Ba',
  me: 'Mẹ',
  hoang: 'Hoàng',
  uyen: 'Uyên',
}
