import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import Dashboard from '@/pages/Dashboard'
import GuestList from '@/pages/GuestList'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
})

type Tab = 'dashboard' | 'guests'

function AppShell() {
  const [tab, setTab] = useState<Tab>('dashboard')

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="flex items-center h-14 md:h-16">
            <h1 className="font-[family-name:var(--font-display)] text-[1.2rem] md:text-[1.6rem] font-bold text-primary">
              Khách Mời
            </h1>
          </div>

          {/* Tabs */}
          <nav className="flex -mb-px" role="tablist">
            {([
              { key: 'dashboard' as Tab, label: 'Tổng quan' },
              { key: 'guests' as Tab, label: 'Danh sách' },
            ]).map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-2.5 text-[0.85rem] md:text-[0.95rem] font-medium border-b-2 transition-colors cursor-pointer ${
                  tab === t.key
                    ? 'border-primary text-primary'
                    : 'border-transparent text-text-muted hover:text-text hover:border-border'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8">
        {tab === 'dashboard' ? <Dashboard /> : <GuestList />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '12px',
            fontSize: '15px',
          },
        }}
      />
    </QueryClientProvider>
  )
}
