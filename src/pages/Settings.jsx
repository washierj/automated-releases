import React, { useState, useRef } from 'react'
import { useStore } from '../store'
import toast from 'react-hot-toast'
import api from '../api'
import { Key, Info, Eye, EyeOff, Volume2, Play, Upload } from 'lucide-react'

const SOUNDS = [
  { id: 'ping1',   label: 'Soft Ping',     emoji: '🔔', desc: 'Clean subtle ping' },
  { id: 'ping2',   label: 'Digital',       emoji: '💻', desc: 'Short digital blip' },
  { id: 'ping3',   label: 'Chime',         emoji: '✨', desc: 'Gentle chime' },
  { id: 'ping4',   label: 'Alert',         emoji: '⚡', desc: 'Sharp alert tone' },
]

// Generate simple tones using Web Audio API
function playTone(id) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const gain = ctx.createGain()
  gain.connect(ctx.destination)

  const configs = {
    ping1:  [{ freq: 880, dur: 0.15, type: 'sine',     vol: 0.3 }],
    ping2:  [{ freq: 1200, dur: 0.08, type: 'square',  vol: 0.15 }, { freq: 900, dur: 0.1, type: 'square', vol: 0.1 }],
    ping3:  [{ freq: 660, dur: 0.2, type: 'sine',      vol: 0.25 }, { freq: 880, dur: 0.2, type: 'sine', vol: 0.2 }],
    ping4:  [{ freq: 1400, dur: 0.05, type: 'sawtooth',vol: 0.1 }, { freq: 1000, dur: 0.1, type: 'sawtooth', vol: 0.1 }],
    ching:  [
      { freq: 1800, dur: 0.05, type: 'triangle', vol: 0.2 },
      { freq: 1400, dur: 0.05, type: 'triangle', vol: 0.2 },
      { freq: 1000, dur: 0.1,  type: 'triangle', vol: 0.15 },
    ],
  }

  const notes = configs[id] || configs.ping1
  let t = ctx.currentTime

  notes.forEach(({ freq, dur, type, vol }) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.connect(g)
    g.connect(ctx.destination)
    osc.type = type
    osc.frequency.value = freq
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    osc.start(t)
    osc.stop(t + dur)
    t += dur * 0.6
  })
}

export default function Settings() {
  const { licenseEmail, setLicense, selectedSound, setSelectedSound, setCustomSound } = useStore()
  const [key, setKey] = useState(localStorage.getItem('tm_license_key') || '')
  const [showKey, setShowKey] = useState(false)
  const [hwid, setHwid] = useState('')
  const [loading, setLoading] = useState(false)
  const fileRef = useRef()

  React.useEffect(() => {
    api.get('/license/hwid').then(({ data }) => setHwid(data.hwid)).catch(() => {})
  }, [])

  const handleValidate = async () => {
    setLoading(true)
    try {
      const { data } = await api.post('/license/validate', { key })
      if (data.valid) {
        localStorage.setItem('tm_license_key', key)
        setLicense(true, data.email)
        toast.success('License validated!')
      } else {
        toast.error(data.message || 'Invalid license key')
      }
    } catch {
      toast.error('Could not reach license server')
    } finally {
      setLoading(false)
    }
  }

  const handleCustomSound = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setCustomSound(url)
    toast.success('Custom sound loaded!')
  }

  const playCustom = () => {
    const url = localStorage.getItem('automated_custom_sound')
    if (url) {
      const audio = new Audio(url)
      audio.play()
    }
  }

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: 24, maxWidth: 620 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, letterSpacing: 2 }}>
          SETTINGS
        </div>
      </div>

      {/* License */}
      <Section title="LICENSE" icon={Key}>
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
            License Key
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                value={key}
                onChange={e => setKey(e.target.value)}
                type={showKey ? 'text' : 'password'}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                style={{ width: '100%', fontFamily: 'var(--font-mono)', letterSpacing: showKey ? 1 : 3, paddingRight: 36 }}
              />
              <button
                onClick={() => setShowKey(s => !s)}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                  display: 'flex', padding: 0,
                }}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <button
              onClick={handleValidate}
              disabled={loading}
              style={{
                padding: '8px 16px', borderRadius: 'var(--radius)',
                background: 'var(--accent-dim)', border: '1px solid var(--accent)',
                color: 'var(--accent)', cursor: loading ? 'wait' : 'pointer',
                fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap',
              }}
            >
              {loading ? 'Checking...' : 'Validate'}
            </button>
          </div>
        </div>
        <InfoRow label="Status" value={licenseEmail ? `✓ Active — ${licenseEmail}` : '✗ Not validated'} valueColor={licenseEmail ? 'var(--green)' : 'var(--red)'} />
        <InfoRow label="Hardware ID" value={hwid || 'Loading...'} mono />
      </Section>

      {/* Alert Sound */}
      <Section title="ALERT SOUND" icon={Volume2}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <select
              value={selectedSound}
              onChange={e => setSelectedSound(e.target.value)}
              style={{ width: '100%', cursor: 'pointer' }}
            >
              {SOUNDS.map(s => (
                <option key={s.id} value={s.id}>{s.emoji} {s.label} — {s.desc}</option>
              ))}
              <option value="custom">📁 Custom Upload</option>
            </select>
          </div>
          <button
            onClick={() => {
              if (selectedSound === 'custom') playCustom()
              else playTone(selectedSound)
            }}
            title="Preview"
            style={{
              width: 36, height: 36, borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--bg-elevated)',
              color: 'var(--accent)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Play size={13} />
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            title="Upload custom"
            style={{
              width: 36, height: 36, borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', background: 'var(--bg-elevated)',
              color: 'var(--text-secondary)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Upload size={13} />
          </button>
          <input ref={fileRef} type="file" accept="audio/*" style={{ display: 'none' }} onChange={handleCustomSound} />
        </div>
      </Section>

      {/* About */}
      <Section title="ABOUT" icon={Info}>
        <InfoRow label="App" value="Automated" />
        <InfoRow label="Version" value="1.0.0 Beta" valueColor="var(--yellow)" />
        <InfoRow label="Status" value="Beta — Features may change" valueColor="var(--yellow)" />
        <div style={{ marginTop: 12 }}>
          <button
            onClick={() => window.open('https://discord.gg/Yd4sCRFgq3', '_blank')}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 14px', borderRadius: 'var(--radius)',
              background: 'transparent', border: '1px solid var(--border)',
              color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12,
            }}
          >
            Discord Support
          </button>
        </div>
      </Section>
    </div>
  )
}

function Section({ title, icon: Icon, children }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: 16,
    }}>
      <div style={{
        padding: '12px 16px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 8,
        background: 'var(--bg-elevated)',
      }}>
        <Icon size={14} color="var(--accent)" />
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 12, letterSpacing: 2, color: 'var(--text-secondary)' }}>
          {title}
        </span>
      </div>
      <div style={{ padding: 16 }}>{children}</div>
    </div>
  )
}

function InfoRow({ label, value, valueColor, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{
        fontSize: 12, color: valueColor || 'var(--text-primary)',
        fontFamily: mono ? 'var(--font-mono)' : 'var(--font-body)',
        maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {value}
      </span>
    </div>
  )
}
