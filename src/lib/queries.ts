import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, isSupabaseConfigured } from './supabase'
import type { Guest, GuestInsert, GuestUpdate, GuestStats, InvitedBy } from './types'

const GUEST_KEY = ['guests'] as const
const STORAGE_KEY = 'wedding-guests'

const SEED_DATA: Guest[] = [
  { id: '1', name: 'Nguyễn Văn An', phone: '0901234567', party_size: 2, relationship: 'Họ hàng', invited_by: 'ba', table_number: 1, confirmed: true, gift: null, envelope_amount: 500000, notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '2', name: 'Trần Thị Bình', phone: '0912345678', party_size: 3, relationship: 'Bạn bè', invited_by: 'hoang', table_number: 2, confirmed: true, gift: '1 chỉ vàng', envelope_amount: 1000000, notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '3', name: 'Lê Minh Châu', phone: '0923456789', party_size: 1, relationship: 'Đồng nghiệp', invited_by: 'hoang', table_number: 2, confirmed: false, gift: null, envelope_amount: 0, notes: 'Chờ xác nhận', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '4', name: 'Phạm Hồng Đào', phone: '0934567890', party_size: 4, relationship: 'Họ hàng', invited_by: 'me', table_number: 3, confirmed: true, gift: null, envelope_amount: 2000000, notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '5', name: 'Võ Quang Em', phone: '0945678901', party_size: 2, relationship: 'Bạn học', invited_by: 'uyen', table_number: 4, confirmed: false, gift: null, envelope_amount: 0, notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '6', name: 'Huỳnh Thị Phượng', phone: '0956789012', party_size: 1, relationship: 'Hàng xóm', invited_by: 'ba', table_number: 1, confirmed: true, gift: 'Bộ chén', envelope_amount: 300000, notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '7', name: 'Đặng Văn Giang', phone: '0967890123', party_size: 2, relationship: 'Đồng nghiệp', invited_by: 'me', table_number: 3, confirmed: true, gift: null, envelope_amount: 1000000, notes: 'Bạn thân của mẹ', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '8', name: 'Mai Thị Hương', phone: '0978901234', party_size: 3, relationship: 'Bạn bè', invited_by: 'uyen', table_number: 4, confirmed: true, gift: null, envelope_amount: 500000, notes: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
]

// localStorage-backed store — persist qua refresh
function loadStore(): Guest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Guest[]
  } catch { /* corrupt data → reset */ }
  saveStore(SEED_DATA)
  return [...SEED_DATA]
}

function saveStore(data: Guest[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

const demoStore: Guest[] = loadStore()

function computeStats(guests: Guest[]): GuestStats {
  const stats: GuestStats = {
    totalGuests: guests.length,
    totalPartySize: guests.reduce((sum, g) => sum + g.party_size, 0),
    confirmedCount: guests.filter((g) => g.confirmed).length,
    pendingCount: guests.filter((g) => !g.confirmed).length,
    totalEnvelope: guests.reduce((sum, g) => sum + Number(g.envelope_amount), 0),
    byInviter: {
      ba: { count: 0, partySize: 0, envelope: 0 },
      me: { count: 0, partySize: 0, envelope: 0 },
      hoang: { count: 0, partySize: 0, envelope: 0 },
      uyen: { count: 0, partySize: 0, envelope: 0 },
    },
  }
  for (const g of guests) {
    const inv = stats.byInviter[g.invited_by]
    if (inv) {
      inv.count++
      inv.partySize += g.party_size
      inv.envelope += Number(g.envelope_amount)
    }
  }
  return stats
}

export function useGuests(filters?: {
  invited_by?: InvitedBy | null
  confirmed?: boolean | null
  search?: string
}) {
  return useQuery({
    queryKey: [...GUEST_KEY, filters],
    queryFn: async () => {
      if (!isSupabaseConfigured) {
        let result = [...demoStore]
        if (filters?.invited_by) result = result.filter((g) => g.invited_by === filters.invited_by)
        if (filters?.confirmed !== null && filters?.confirmed !== undefined) result = result.filter((g) => g.confirmed === filters.confirmed)
        if (filters?.search) {
          const s = filters.search.toLowerCase()
          result = result.filter((g) => g.name.toLowerCase().includes(s) || g.phone?.includes(s))
        }
        return result
      }

      let query = supabase
        .from('guests')
        .select('*')
        .order('created_at', { ascending: false })

      if (filters?.invited_by) query = query.eq('invited_by', filters.invited_by)
      if (filters?.confirmed !== null && filters?.confirmed !== undefined) query = query.eq('confirmed', filters.confirmed)
      if (filters?.search) query = query.or(`name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`)

      const { data, error } = await query
      if (error) throw error
      return data as Guest[]
    },
  })
}

export function useGuestStats() {
  return useQuery({
    queryKey: [...GUEST_KEY, 'stats'],
    queryFn: async () => {
      if (!isSupabaseConfigured) return computeStats(demoStore)

      const { data, error } = await supabase.from('guests').select('*')
      if (error) throw error
      return computeStats(data as Guest[])
    },
  })
}

export function useCreateGuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (guest: GuestInsert) => {
      if (!isSupabaseConfigured) {
        const newGuest = { ...guest, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() } as Guest
        demoStore.unshift(newGuest)
        saveStore(demoStore)
        return newGuest
      }
      const { data, error } = await supabase.from('guests').insert(guest).select().single()
      if (error) throw error
      return data as Guest
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GUEST_KEY }),
  })
}

export function useUpdateGuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: GuestUpdate & { id: string }) => {
      if (!isSupabaseConfigured) {
        const idx = demoStore.findIndex((g) => g.id === id)
        if (idx !== -1) Object.assign(demoStore[idx]!, updates)
        saveStore(demoStore)
        return { ...demoStore[idx]!, ...updates } as Guest
      }
      const { data, error } = await supabase.from('guests').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single()
      if (error) throw error
      return data as Guest
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GUEST_KEY }),
  })
}

export function useDeleteGuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      if (!isSupabaseConfigured) {
        const idx = demoStore.findIndex((g) => g.id === id)
        if (idx !== -1) demoStore.splice(idx, 1)
        saveStore(demoStore)
        return
      }
      const { error } = await supabase.from('guests').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GUEST_KEY }),
  })
}
