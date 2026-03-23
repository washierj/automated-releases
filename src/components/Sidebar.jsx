import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, ListTodo, Settings, Activity } from 'lucide-react'
import { useStore } from '../store'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tasks',     icon: ListTodo,        label: 'Tasks'     },
  { to: '/settings',  icon: Settings,        label: 'Settings'  },
]

export default function Sidebar() {
  const { stats } = useStore()

  return (
    <div style={{
      width: 200, height: '100%',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      padding: '12px 0',
      flexShrink: 0,
    }}>
      {/* Nav links */}
      <nav style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} style={{ textDecoration: 'none' }}>
            {({ isActive }) => (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 'var(--radius)',
                background: isActive ? 'var(--accent-dim)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                transition: 'all 0.15s',
                cursor: 'pointer',
                fontSize: 13, fontWeight: isActive ? 600 : 400,
              }}
              onMouseEnter={e => !isActive && (e.currentTarget.style.background = 'var(--bg-elevated)')}
              onMouseLeave={e => !isActive && (e.currentTarget.style.background = 'transparent')}
              >
                <Icon size={15} />
                {label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <div style={{ flex: 1 }} />

      {/* Stats at bottom */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 10, fontFamily: 'var(--font-mono)', letterSpacing: 1 }}>
          SYSTEM STATUS
        </div>
        <StatRow label="Running" value={stats.running_tasks} color="var(--green)" />
        <StatRow label="Sessions" value={stats.active_sessions} color="var(--accent)" />
        <StatRow label="Pings" value={stats.total_pings} color="var(--yellow)" />
      </div>
    </div>
  )
}

function StatRow({ label, value, color }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{label}</span>
      <span style={{ color, fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{value}</span>
    </div>
  )
}
