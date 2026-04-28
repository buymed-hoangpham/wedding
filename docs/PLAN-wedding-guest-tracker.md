# PLAN: Wedding Guest Tracker

> Quản lý ~400 khách mời cho gia đình: **Ba, Mẹ, Hoàng, Uyên**.

---

## 1. Architecture

```
┌─────────────────────────────────────────────────┐
│                    Vercel                         │
│  ┌───────────────────────────────────────────┐   │
│  │         React 19 + Vite (SPA)             │   │
│  │                                           │   │
│  │  ┌─────────┐  ┌──────────┐  ┌─────────┐  │   │
│  │  │Dashboard │  │GuestList │  │GuestForm│  │   │
│  │  │(Charts) │  │(Table)   │  │(Dialog) │  │   │
│  │  └────┬────┘  └────┬─────┘  └────┬────┘  │   │
│  │       └──────┬──────┘             │       │   │
│  │         TanStack Query v5         │       │   │
│  │              │                    │       │   │
│  │         Supabase JS Client        │       │   │
│  └──────────────┼────────────────────┘       │
│                 │                             │
└─────────────────┼─────────────────────────────┘
                  │ REST API (PostgREST)
┌─────────────────┼─────────────────────────────┐
│            Supabase (Free Tier)                │
│  ┌──────────────┴──────────────────────┐      │
│  │     PostgreSQL: guests table        │      │
│  │     Indexes: invited_by, confirmed  │      │
│  └─────────────────────────────────────┘      │
└───────────────────────────────────────────────┘
```

### Tech Stack

| Layer | Tech | Why |
|-------|------|-----|
| FE | React 19 + Vite + TS | Fast DX, user yêu cầu |
| Styling | Tailwind v4 + Shadcn/ui | Rapid, accessible |
| Charts | Recharts | Simple API, responsive |
| State | TanStack Query v5 | Server cache, mutations |
| Test | Vitest + Testing Library | User yêu cầu |
| BE | Supabase PostgreSQL | Free, SQL aggregation, REST |
| Deploy | Vercel | User yêu cầu |
| Icons | Lucide React | Consistent SVGs |

### Project Structure

```
src/
├── components/
│   ├── ui/                   # Shadcn primitives
│   ├── layout/
│   │   └── AppShell.tsx      # Header + Tabs
│   ├── dashboard/
│   │   ├── StatsCards.tsx     # 4 summary cards
│   │   ├── GuestsByInviterChart.tsx
│   │   ├── ConfirmationChart.tsx
│   │   └── EnvelopeChart.tsx
│   └── guests/
│       ├── GuestTable.tsx     # Desktop table (TanStack Table)
│       ├── GuestCard.tsx      # Mobile card view
│       ├── GuestForm.tsx      # Add/Edit dialog
│       ├── GuestFilters.tsx   # Filter bar
│       └── DeleteConfirm.tsx
├── lib/
│   ├── supabase.ts           # Client init
│   ├── queries.ts            # TanStack Query hooks
│   ├── types.ts              # Guest type + enums
│   └── utils.ts              # formatCurrency, formatPhone
├── pages/
│   ├── Dashboard.tsx
│   └── GuestList.tsx
├── App.tsx
├── main.tsx
└── index.css                 # Tailwind + design tokens
tests/
├── unit/
│   └── utils.test.ts
├── component/
│   ├── GuestForm.test.tsx
│   ├── GuestTable.test.tsx
│   └── StatsCards.test.tsx
└── e2e/
    └── guest-crud.spec.ts
```

---

## 2. Database Schema

```sql
CREATE TABLE guests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  party_size INT DEFAULT 1,
  relationship TEXT,               -- Dropdown + custom
  invited_by TEXT NOT NULL
    CHECK (invited_by IN ('ba', 'me', 'hoang', 'uyen')),
  table_number INT,
  confirmed BOOLEAN DEFAULT FALSE,
  gift TEXT,                       -- "1 chỉ vàng", "bộ chén"
  envelope_amount DECIMAL(12,0) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_invited_by ON guests(invited_by);
CREATE INDEX idx_confirmed ON guests(confirmed);
CREATE INDEX idx_table ON guests(table_number);
```

---

## 3. Design System (Custom — NO Purple)

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| Primary | `#B8860B` | Headers, active tabs, focus |
| Secondary | `#D4A574` | Card accents |
| Accent/CTA | `#C75C5C` | Buttons, badges |
| Background | `#FDF8F0` | Page bg |
| Surface | `#FFFFFF` | Cards, dialogs |
| Text | `#2D1B0E` | Body |
| Text Muted | `#6B5744` | Labels |
| Success | `#3D8B37` | Confirmed |
| Warning | `#E5A100` | Pending |
| Border | `#E8DDD0` | Dividers |

### Typography (Optimized for Readability)

| Role | Font | Size |
|------|------|------|
| Display | Playfair Display | 36-48px |
| Heading | Playfair Display | 24-32px |
| Body | Inter | **18px** (larger than standard) |
| Data Numbers | Inter Semibold | **24px** (bold, easy to read) |
| Table Cell | Inter | **16px** min |
| Caption | Inter | 14px |

### UI Mockups

#### Dashboard
![Dashboard mockup](/Users/hafa/.gemini/antigravity/brain/0a7687fb-b61a-4a7c-8216-e0d3095ce09d/dashboard_mockup_1777352226176.png)

#### Guest List
![Guest list mockup](/Users/hafa/.gemini/antigravity/brain/0a7687fb-b61a-4a7c-8216-e0d3095ce09d/guestlist_mockup_1777352242906.png)

### UX Principles for Elderly Users

| Principle | Implementation |
|-----------|---------------|
| **Large touch targets** | Min 44×44px buttons |
| **High contrast** | 7:1 ratio for body text |
| **Clear labels** | Vietnamese, no abbreviations |
| **Obvious actions** | "Thêm Khách" button always visible |
| **Feedback** | Toast on success/error, 3-5s auto-dismiss |
| **No hidden UI** | All filters visible, no hamburger menu |

---

## 4. Component Specs

### Dashboard Page
- **4 StatsCards**: Tổng khách, Đã xác nhận, Chưa, Tổng tiền mừng
- **GuestsByInviterChart**: Horizontal bar (Ba/Mẹ/Hoàng/Uyên)
- **ConfirmationChart**: Donut (confirmed vs pending)
- **EnvelopeChart**: Vertical bar (tiền theo phía)

### Guest List Page
- **SearchInput**: Debounced (300ms) search by name/phone
- **GuestFilters**: Chip buttons for `invited_by` + status dropdown
- **GuestTable**: TanStack Table with sort, pagination (20/page)
- **GuestCard**: Mobile card view (< 768px)
- **GuestForm**: Dialog with fields: tên*, SĐT, số người, quan hệ (combobox), phía* (select), bàn, xác nhận (switch), quà, phong bì, ghi chú
- **DeleteConfirm**: Alert dialog before delete

---

## 5. Phase Breakdown

### Phase 1: Foundation (~40m)
- [ ] Init Vite + React 19 + TS
- [ ] Install: Tailwind v4, Shadcn, Recharts, TanStack Query, Supabase JS
- [ ] Design tokens (colors, fonts, spacing) in `index.css`
- [ ] Google Fonts: Playfair Display + Inter
- [ ] Shadcn components: Button, Dialog, Table, Input, Select, Badge, Tabs, Toast
- [ ] Supabase client + types + utils

### Phase 2: Data Layer (~30m)
- [ ] Supabase project + table creation
- [ ] TanStack Query hooks: `useGuests`, `useCreateGuest`, `useUpdateGuest`, `useDeleteGuest`, `useGuestStats`
- [ ] Seed 20 sample guests

### Phase 3: UI Components (~2h)
- [ ] AppShell (header + tabs)
- [ ] StatsCards (4 summary cards)
- [ ] 3 Charts (bar, donut, bar)
- [ ] GuestTable + sort/pagination
- [ ] GuestForm (add/edit dialog)
- [ ] GuestFilters + SearchInput
- [ ] DeleteConfirm dialog

### Phase 4: Polish (~1h)
- [ ] Mobile responsive (card view)
- [ ] Large font audit (all text ≥ 16px)
- [ ] Micro-animations (200-300ms)
- [ ] Empty states + loading skeletons
- [ ] Vietnamese labels everywhere
- [ ] Toast notifications (CRUD feedback)

### Phase 5: Testing + Deploy (~1h)
- [ ] Vitest config
- [ ] Unit + component tests
- [ ] Vercel deploy + env vars

**Total: ~5.5 hours**

---

## 6. Test Cases

### Unit Tests (`tests/unit/`)

| ID | Test | Input | Expected |
|----|------|-------|----------|
| U1 | `formatCurrency(1500000)` | 1500000 | `"1,500,000đ"` |
| U2 | `formatCurrency(0)` | 0 | `"0đ"` |
| U3 | `formatPhone("0901234567")` | "0901234567" | `"090 123 4567"` |
| U4 | `formatPhone("")` | "" | `""` |
| U5 | `getInviterLabel("ba")` | "ba" | `"Ba"` |
| U6 | `getInviterLabel("hoang")` | "hoang" | `"Hoàng"` |

### Component Tests (`tests/component/`)

#### GuestForm

| ID | Test | Action | Expected |
|----|------|--------|----------|
| C1 | Empty name → error | Submit with empty name | Show "Vui lòng nhập tên" |
| C2 | Valid form → submit | Fill all fields, submit | `onSubmit` called with data |
| C3 | Edit mode prefills | Open with existing guest | All fields populated |
| C4 | Party size ≥ 1 | Enter 0 | Show validation error |
| C5 | Envelope ≥ 0 | Enter -100 | Show validation error |
| C6 | Invited_by required | Submit without selecting | Show error |

#### GuestTable

| ID | Test | Action | Expected |
|----|------|--------|----------|
| C7 | Renders rows | Pass 5 guests | 5 rows visible |
| C8 | Sort by name | Click "Tên" header | Alphabetical order |
| C9 | Filter by inviter | Click "Ba" chip | Only Ba's guests shown |
| C10 | Search by name | Type "Nguyễn" | Matching rows only |
| C11 | Search by phone | Type "0901" | Matching rows only |
| C12 | Pagination | 25 guests, page size 20 | 2 pages, navigate works |
| C13 | Empty state | 0 guests | "Chưa có khách mời" message |
| C14 | Edit button | Click edit icon | GuestForm dialog opens |
| C15 | Delete button | Click delete icon | DeleteConfirm dialog opens |

#### StatsCards

| ID | Test | Action | Expected |
|----|------|--------|----------|
| C16 | Total guests | 3 guests, party_size [2,3,1] | Shows "6" (sum party_size) |
| C17 | Confirmed count | 2 confirmed, 1 not | Shows "2" |
| C18 | Total envelope | [500000, 1000000] | Shows "1,500,000đ" |
| C19 | Loading state | Data loading | Skeleton visible |

#### Charts

| ID | Test | Action | Expected |
|----|------|--------|----------|
| C20 | Bar chart renders | 4 inviter groups | 4 bars with labels |
| C21 | Donut chart renders | confirmed/pending data | 2 segments |

### E2E Tests (`tests/e2e/`)

| ID | Flow | Steps | Expected |
|----|------|-------|----------|
| E1 | **Create guest** | 1. Click "Thêm Khách" → 2. Fill form → 3. Submit | Guest appears in table, toast "Đã thêm khách" |
| E2 | **Edit guest** | 1. Click edit → 2. Change name → 3. Submit | Name updated, toast "Đã cập nhật" |
| E3 | **Delete guest** | 1. Click delete → 2. Confirm | Guest removed, toast "Đã xóa" |
| E4 | **Filter by inviter** | Click "Mẹ" chip | Only Mẹ's guests shown |
| E5 | **Filter by status** | Select "Đã xác nhận" | Only confirmed guests |
| E6 | **Search** | Type name in search | Filtered results |
| E7 | **Dashboard stats** | Navigate to Dashboard | Cards show correct totals |
| E8 | **Responsive** | Resize to 375px | Card view instead of table |

---

## 7. Verification Checklist

### Functional
- [ ] CRUD all work (create, read, update, delete)
- [ ] Filters: by inviter + status
- [ ] Search: by name + phone (debounced)
- [ ] Stats: totals match actual data
- [ ] Charts: render correct proportions

### Visual / UX
- [ ] Body font ≥ 18px, data numbers ≥ 24px bold
- [ ] Responsive: 375px (card) / 768px / 1440px (table)
- [ ] Contrast ≥ 4.5:1 (WCAG AA)
- [ ] No purple anywhere
- [ ] Vietnamese labels throughout
- [ ] 44×44px min touch targets
- [ ] Toast feedback on all CRUD actions

### Technical
- [ ] `vitest run` — all pass
- [ ] `npm run build` — no errors
- [ ] Vercel deploy successful
- [ ] Supabase connection works in production
