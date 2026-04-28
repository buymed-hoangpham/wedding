import { type InvitedBy, INVITER_LABELS } from './types'

export function formatCurrency(amount: number): string {
  if (amount === 0) return '0đ'
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ'
}

export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return ''
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
  }
  return phone
}

export function getInviterLabel(key: InvitedBy): string {
  return INVITER_LABELS[key] ?? key
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}
