import { useState, useDeferredValue } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { type Guest, type GuestInsert, type InvitedBy } from '@/lib/types'
import { useGuests, useCreateGuest, useUpdateGuest, useDeleteGuest } from '@/lib/queries'
import GuestTable from '@/components/guests/GuestTable'
import GuestCard from '@/components/guests/GuestCard'
import GuestForm from '@/components/guests/GuestForm'
import GuestFilters from '@/components/guests/GuestFilters'
import DeleteConfirm from '@/components/guests/DeleteConfirm'

export default function GuestList() {
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [inviterFilter, setInviterFilter] = useState<InvitedBy | null>(null)
  const [confirmedFilter, setConfirmedFilter] = useState<boolean | null>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null)
  const [deletingGuest, setDeletingGuest] = useState<Guest | null>(null)

  const { data: guests = [], isLoading } = useGuests({
    invited_by: inviterFilter,
    confirmed: confirmedFilter,
    search: deferredSearch || undefined,
  })

  const createMutation = useCreateGuest()
  const updateMutation = useUpdateGuest()
  const deleteMutation = useDeleteGuest()

  function handleCreate(data: GuestInsert) {
    createMutation.mutate(data, {
      onSuccess: () => {
        toast.success('Đã thêm khách mời')
        setFormOpen(false)
      },
      onError: () => toast.error('Không thể thêm khách. Thử lại sau.'),
    })
  }

  function handleUpdate(data: GuestInsert) {
    if (!editingGuest) return
    updateMutation.mutate({ id: editingGuest.id, ...data }, {
      onSuccess: () => {
        toast.success('Đã cập nhật thông tin')
        setEditingGuest(null)
      },
      onError: () => toast.error('Không thể cập nhật. Thử lại sau.'),
    })
  }

  function handleDelete() {
    if (!deletingGuest) return
    deleteMutation.mutate(deletingGuest.id, {
      onSuccess: () => {
        toast.success('Đã xoá khách mời')
        setDeletingGuest(null)
      },
      onError: () => toast.error('Không thể xoá. Thử lại sau.'),
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-[family-name:var(--font-display)] text-[1.4rem] md:text-[1.75rem] font-semibold">
          Danh sách khách
        </h2>
        <button
          onClick={() => setFormOpen(true)}
          data-testid="add-guest-btn"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white font-semibold text-[0.9rem] hover:opacity-90 transition-all cursor-pointer shadow-md w-full sm:w-auto"
        >
          <Plus size={18} /> Thêm khách
        </button>
      </div>

      <GuestFilters
        search={search}
        onSearchChange={setSearch}
        inviterFilter={inviterFilter}
        onInviterChange={setInviterFilter}
        confirmedFilter={confirmedFilter}
        onConfirmedChange={setConfirmedFilter}
      />

      {/* Desktop table */}
      <div className="hidden md:block">
        <GuestTable
          guests={guests}
          isLoading={isLoading}
          onEdit={(g) => setEditingGuest(g)}
          onDelete={(g) => setDeletingGuest(g)}
        />
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)] animate-pulse h-32" />
          ))
        ) : guests.length === 0 ? (
          <div className="rounded-2xl bg-surface p-8 text-center shadow-[var(--shadow-card)]">
            <p className="text-text-muted">Chưa có khách mời nào</p>
          </div>
        ) : (
          guests.map((guest) => (
            <GuestCard
              key={guest.id}
              guest={guest}
              onEdit={(g) => setEditingGuest(g)}
              onDelete={(g) => setDeletingGuest(g)}
            />
          ))
        )}
      </div>

      {/* Form dialog */}
      <GuestForm
        guest={editingGuest}
        open={formOpen || !!editingGuest}
        onClose={() => { setFormOpen(false); setEditingGuest(null) }}
        onSubmit={editingGuest ? handleUpdate : handleCreate}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      {/* Delete confirm */}
      <DeleteConfirm
        guestName={deletingGuest?.name ?? ''}
        open={!!deletingGuest}
        onClose={() => setDeletingGuest(null)}
        onConfirm={handleDelete}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  )
}
