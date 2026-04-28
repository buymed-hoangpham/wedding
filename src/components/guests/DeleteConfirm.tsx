import { X } from 'lucide-react'

interface DeleteConfirmProps {
  guestName: string
  open: boolean
  onClose: () => void
  onConfirm: () => void
  isDeleting?: boolean
}

export default function DeleteConfirm({ guestName, open, onClose, onConfirm, isDeleting }: DeleteConfirmProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="alertdialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface rounded-2xl shadow-[var(--shadow-dialog)] w-full max-w-sm p-6">
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-border-light cursor-pointer" aria-label="Đóng">
          <X size={18} />
        </button>
        <h3 className="text-[1.15rem] font-semibold mb-2">Xoá khách mời?</h3>
        <p className="text-text-muted text-[0.9rem] mb-5">
          Bạn có chắc muốn xoá <strong>{guestName}</strong> khỏi danh sách?
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border-2 border-border font-semibold hover:bg-border-light transition-colors cursor-pointer">
            Huỷ
          </button>
          <button onClick={onConfirm} disabled={isDeleting} data-testid="confirm-delete" className="flex-1 px-4 py-2.5 rounded-xl bg-accent text-white font-semibold hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer">
            {isDeleting ? 'Đang xoá...' : 'Xoá'}
          </button>
        </div>
      </div>
    </div>
  )
}
