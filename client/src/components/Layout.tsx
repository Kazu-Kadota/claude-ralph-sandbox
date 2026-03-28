import type { ReactNode } from 'react'

interface LayoutProps {
  children: ReactNode
  toolbar?: ReactNode
}

export function Layout({ children, toolbar }: LayoutProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <header
        style={{
          background: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          padding: '0 24px',
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontWeight: 700,
            fontSize: '18px',
            color: 'var(--color-accent)',
          }}
        >
          TaskBoard
        </span>
        {toolbar && <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>{toolbar}</div>}
      </header>
      <main style={{ flex: 1, overflow: 'auto' }}>{children}</main>
    </div>
  )
}
