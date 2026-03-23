import React from 'react'
import { useStore } from '../store'

export default function TitleBar() {
  const { licenseEmail } = useStore()

  return (
    <div style={{
      height: 40, display: 'flex', alignItems: 'center',
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      WebkitAppRegion: 'drag',
      flexShrink: 0,
      padding: '0 16px',
      gap: 12,
    }}>
      {/* Logo */}
      <div style={{
        fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16,
        color: 'var(--accent)', letterSpacing: 3,
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <div style={{
          width: 8, height: 8, borderRadius: '50%',
          background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)',
        }} />
        AUTOMATED
      </div>

      <div style={{ flex: 1 }} />

      {/* License info */}
      {licenseEmail && (
        <div style={{
          fontSize: 11, color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
          WebkitAppRegion: 'no-drag',
        }}>
          {licenseEmail}
        </div>
      )}

      {/* Window controls */}
      <div style={{ display: 'flex', gap: 8, WebkitAppRegion: 'no-drag' }}>
        <WinBtn color="#ffcc00" onClick={() => window.electron?.minimize()} title="Minimise" />
        <WinBtn color="#00d4ff" onClick={() => window.electron?.maximize()} title="Maximise" />
        <WinBtn color="#ff4466" onClick={() => window.electron?.close()} title="Close" />
      </div>
    </div>
  )
}

function WinBtn({ color, onClick, title }) {
  const [hover, setHover] = React.useState(false)
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: 12, height: 12, borderRadius: '50%',
        background: hover ? color : 'rgba(255,255,255,0.15)',
        border: 'none', transition: 'all 0.15s',
        boxShadow: hover ? `0 0 6px ${color}` : 'none',
      }}
    />
  )
}
