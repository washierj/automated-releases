import React, { useState } from 'react'
import { useStore } from '../store'
import { Activity, Zap, Radio, Target, Trash2, ExternalLink } from 'lucide-react'

function getGreeting(name) {
  const h = new Date().getHours()
  const time = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening'
  return `${time}, ${name || 'there'} 👋`
}

export default function Dashboard() {
  const { tasks, stats, groups, pingHistory, clearPingHistory, discordUsername } = useStore()
  const running = tasks.filter(t => t.status === 'running')

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: 24 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: 2 }}>
          DASHBOARD
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
          {getGreeting(discordUsername)}
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard icon={Radio}    label="Running Tasks"   value={stats.running_tasks}  color="var(--green)"          pulse={stats.running_tasks > 0} />
        <StatCard icon={Activity} label="Active Sessions" value={stats.active_sessions} color="var(--accent)"         />
        <StatCard icon={Zap}      label="Total Pings"     value={stats.total_pings}     color="var(--yellow)"         />
        <StatCard icon={Target}   label="Total Tasks"     value={stats.total_tasks}     color="var(--text-secondary)" />
      </div>

      {/* Content grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Active monitors */}
        <Panel title="ACTIVE MONITORS" accent="var(--green)">
          {running.length === 0
            ? <Empty text="No tasks running" />
            : running.map(t => <TaskRow key={t.id} task={t} groups={groups} />)
          }
        </Panel>

        {/* Recent pings */}
        <Panel
          title="RECENT PINGS"
          accent="var(--yellow)"
          action={pingHistory.length > 0 && (
            <button onClick={clearPingHistory} style={{
              background: 'none', border: 'none', color: 'var(--text-muted)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
              fontSize: 11, padding: '2px 6px', borderRadius: 4,
              transition: 'color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              <Trash2 size={11} /> Clear
            </button>
          )}
        >
          {pingHistory.length === 0
            ? <Empty text="No pings yet — monitors will appear here" />
            : <PingList pings={pingHistory} />
          }
        </Panel>
      </div>
    </div>
  )
}

function PingList({ pings }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {pings.map((ping, i) => {
        const ts = ping.time ? new Date(ping.time) : null
        const timeStr = ts ? ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'
        const dateStr = ts ? ts.toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''
        const isToday = ts && new Date().toDateString() === ts.toDateString()

        return (
          <div key={ping.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px',
            background: i === 0 ? 'rgba(255,204,0,0.04)' : 'var(--bg-elevated)',
            borderRadius: 'var(--radius)',
            border: i === 0 ? '1px solid rgba(255,204,0,0.15)' : '1px solid var(--border)',
            transition: 'all 0.15s',
          }}>
            {/* Icon */}
            <div style={{
              width: 32, height: 32, borderRadius: 8, flexShrink: 0,
              background: i === 0 ? 'rgba(255,204,0,0.15)' : 'rgba(255,255,255,0.05)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14,
            }}>
              🎟️
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13, fontWeight: 500, color: 'var(--text-primary)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {ping.taskName}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                {ping.totalPings} ping{ping.totalPings !== 1 ? 's' : ''} total
              </div>
            </div>

            {/* Time + link */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {timeStr}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                {isToday ? 'Today' : dateStr}
              </div>
            </div>

            {/* External link */}
            {ping.eventUrl && (
              <a href={ping.eventUrl} target="_blank" rel="noreferrer" style={{
                color: 'var(--text-muted)', display: 'flex', flexShrink: 0,
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <ExternalLink size={13} />
              </a>
            )}
          </div>
        )
      })}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, pulse }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: 16,
      display: 'flex', flexDirection: 'column', gap: 8,
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Icon size={16} color={color} />
        {pulse && <PulseDot color={color} />}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: 1 }}>
        {label.toUpperCase()}
      </div>
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        opacity: 0.4,
      }} />
    </div>
  )
}

function Panel({ title, children, accent, action }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <div style={{ width: 3, height: 14, background: accent, borderRadius: 2 }} />
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 12, letterSpacing: 2, color: 'var(--text-secondary)', flex: 1 }}>
          {title}
        </span>
        {action}
      </div>
      <div style={{ padding: 10, maxHeight: 340, overflowY: 'auto' }}>
        {children}
      </div>
    </div>
  )
}

function TaskRow({ task, groups }) {
  const group = groups.find(g => g.id === task.group_id)
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 8px', borderRadius: 'var(--radius)', marginBottom: 2,
    }}>
      <PulseDot color="var(--green)" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {task.name}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          {group?.name} · {task.total_sessions} sessions
        </div>
      </div>
      <StatusBadge status={task.status} />
    </div>
  )
}

function Empty({ text }) {
  return (
    <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
      {text}
    </div>
  )
}

function PulseDot({ color }) {
  return (
    <div style={{ position: 'relative', width: 8, height: 8, flexShrink: 0 }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
      <div style={{
        position: 'absolute', inset: -2, borderRadius: '50%',
        border: `1px solid ${color}`, opacity: 0.5,
        animation: 'pulse-ring 2s ease-out infinite',
      }} />
      <style>{`@keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 0.8; } 100% { transform: scale(2); opacity: 0; } }`}</style>
    </div>
  )
}

function StatusBadge({ status }) {
  const colors = {
    running:  { bg: 'var(--green-dim)',  text: 'var(--green)'  },
    starting: { bg: 'var(--accent-dim)', text: 'var(--accent)' },
    idle:     { bg: 'var(--bg-elevated)',text: 'var(--text-muted)' },
    error:    { bg: 'var(--red-dim)',    text: 'var(--red)'    },
  }
  const c = colors[status] || colors.idle
  return (
    <div style={{
      padding: '2px 8px', borderRadius: 4, background: c.bg, color: c.text,
      fontSize: 10, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase',
      fontFamily: 'var(--font-mono)',
    }}>
      {status}
    </div>
  )
}
