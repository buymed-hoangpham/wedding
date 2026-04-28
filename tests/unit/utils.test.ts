import { describe, it, expect } from 'vitest'
import { formatCurrency, formatPhone, getInviterLabel } from '@/lib/utils'

describe('formatCurrency', () => {
  it('formats 1500000 as "1.500.000đ"', () => {
    expect(formatCurrency(1500000)).toBe('1.500.000đ')
  })

  it('formats 0 as "0đ"', () => {
    expect(formatCurrency(0)).toBe('0đ')
  })

  it('formats 500000 correctly', () => {
    expect(formatCurrency(500000)).toBe('500.000đ')
  })
})

describe('formatPhone', () => {
  it('formats 10-digit phone with spaces', () => {
    expect(formatPhone('0901234567')).toBe('090 123 4567')
  })

  it('returns empty string for null', () => {
    expect(formatPhone(null)).toBe('')
  })

  it('returns empty string for empty string', () => {
    expect(formatPhone('')).toBe('')
  })

  it('returns original for non-10-digit', () => {
    expect(formatPhone('12345')).toBe('12345')
  })
})

describe('getInviterLabel', () => {
  it('returns "Ba" for "ba"', () => {
    expect(getInviterLabel('ba')).toBe('Ba')
  })

  it('returns "Mẹ" for "me"', () => {
    expect(getInviterLabel('me')).toBe('Mẹ')
  })

  it('returns "Hoàng" for "hoang"', () => {
    expect(getInviterLabel('hoang')).toBe('Hoàng')
  })

  it('returns "Uyên" for "uyen"', () => {
    expect(getInviterLabel('uyen')).toBe('Uyên')
  })
})
