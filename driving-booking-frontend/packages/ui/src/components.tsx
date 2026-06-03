import type { CSSProperties, ReactNode } from 'react'

type SurfaceCardProps = {
  title: string
  subtitle?: string
  children?: ReactNode
  style?: CSSProperties
}

export function SurfaceCard({ title, subtitle, children, style }: SurfaceCardProps) {
  return (
    <section
      style={{
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 10,
        boxShadow: '0 6px 16px rgb(15 23 42 / 4%)',
        padding: 16,
        ...style,
      }}
    >
      <header style={{ borderBottom: '1px solid #eef2f7', marginBottom: 14, paddingBottom: 10 }}>
        <h3 style={{ color: '#111827', fontSize: 16, margin: 0 }}>{title}</h3>
        {subtitle ? (
          <p style={{ color: '#6b7280', fontSize: 12, margin: '6px 0 0 0' }}>{subtitle}</p>
        ) : null}
      </header>
      {children}
    </section>
  )
}

type DotTagProps = {
  color?: string
  label: string
}

export function DotTag({ color = '#10b981', label }: DotTagProps) {
  return (
    <span
      style={{
        alignItems: 'center',
        background: '#f8fafc',
        borderRadius: 999,
        border: '1px solid #d8e0ea',
        color: '#334155',
        display: 'inline-flex',
        fontSize: 12,
        gap: 6,
        padding: '3px 10px',
      }}
    >
      <i
        style={{
          background: color,
          borderRadius: '50%',
          display: 'inline-block',
          height: 8,
          width: 8,
        }}
      />
      {label}
    </span>
  )
}
