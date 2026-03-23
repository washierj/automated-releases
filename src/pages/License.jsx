import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import api from '../api'
import toast from 'react-hot-toast'

export default function License() {
  const [key, setKey] = useState(localStorage.getItem('tm_license_key') || '')
  const [loading, setLoading] = useState(false)
  const [dots, setDots] = useState('')
  const { setLicense } = useStore()
  const navigate = useNavigate()

  useEffect(() => {
    const i = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500)
    return () => clearInterval(i)
  }, [])

  const handleValidate = async () => {
    if (!key.trim()) return
    setLoading(true)
    try {
      const { data } = await api.post('/license/validate', { key: key.trim() })
      if (data.valid) {
        localStorage.setItem('tm_license_key', key.trim())
        setLicense(true, data.email)
        toast.success('Access granted')
        navigate('/dashboard')
      } else {
        toast.error(data.message || 'Invalid license key')
      }
    } catch {
      toast.error('Could not reach license server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-base)',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
      }} />

      {/* Glow */}
      <div style={{
        position: 'absolute', width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)',
        borderRadius: '50%',
      }} />

      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', width: 380 }}>
        {/* Logo */}
        <div style={{ marginBottom: 8 }}>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 48, fontWeight: 700,
            color: 'var(--accent)', letterSpacing: 8,
            textShadow: '0 0 30px rgba(0,212,255,0.4)',
          }}>
            AUTOMATED
          </div>
        </div>

        <div style={{
          fontSize: 11, color: 'var(--text-muted)', marginBottom: 40,
          fontFamily: 'var(--font-mono)',
        }}>
          ENTER YOUR LICENSE KEY TO CONTINUE{dots}
        </div>

        {/* Key input */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-bright)',
          borderRadius: 'var(--radius-lg)',
          padding: 24,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}>
          <input
            value={key}
            onChange={e => setKey(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleValidate()}
            placeholder="XXXX-XXXX-XXXX-XXXX"
            style={{
              width: '100%', marginBottom: 12,
              fontFamily: 'var(--font-mono)', fontSize: 15,
              letterSpacing: 2, textAlign: 'center',
              padding: '12px 16px',
            }}
            autoFocus
          />
          <button
            onClick={handleValidate}
            disabled={loading || !key.trim()}
            style={{
              width: '100%', padding: '12px',
              background: loading ? 'var(--accent-dim)' : 'var(--accent)',
              border: 'none', borderRadius: 'var(--radius)',
              color: loading ? 'var(--accent)' : '#000',
              fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700,
              letterSpacing: 2, cursor: loading ? 'wait' : 'pointer',
              transition: 'all 0.2s',
              boxShadow: loading ? 'none' : '0 0 20px rgba(0,212,255,0.3)',
            }}
          >
            {loading ? 'VALIDATING...' : 'ACTIVATE'}
          </button>
        </div>

        <div style={{ marginTop: 16, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          Need a key? Join our Discord
        </div>
      </div>
    </div>
  )
}
