import React, { useEffect, useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import TitleBar from './components/TitleBar'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import Settings from './pages/Settings'
import License from './pages/License'
import { useStore } from './store'
import api from './api'

function UpdateBanner() {
  const [updateVersion, setUpdateVersion] = React.useState(null)
  const [downloaded, setDownloaded] = React.useState(false)

  React.useEffect(() => {
    window.electron?.onUpdateAvailable((version) => setUpdateVersion(version))
    window.electron?.onUpdateDownloaded(() => setDownloaded(true))
  }, [])

  if (!updateVersion) return null

  return (
    <div style={{
      position: 'fixed', bottom: 16, right: 16, zIndex: 9999,
      background: 'var(--bg-card)', border: '1px solid var(--accent)',
      borderRadius: 'var(--radius-lg)', padding: '12px 16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 20px rgba(0,212,255,0.1)',
      display: 'flex', alignItems: 'center', gap: 12, maxWidth: 340,
      animation: 'slideUp 0.3s ease',
    }}>
      <style>{`@keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
      <div style={{ fontSize: 20 }}>🚀</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
          Update Available — v{updateVersion}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
          {downloaded ? 'Ready to install' : 'Downloading in background...'}
        </div>
      </div>
      {downloaded && (
        <button
          onClick={() => window.electron?.installUpdate()}
          style={{
            padding: '6px 12px', borderRadius: 6,
            background: 'var(--accent)', border: 'none',
            color: '#000', fontSize: 12, fontWeight: 700,
            cursor: 'pointer', whiteSpace: 'nowrap',
          }}
        >
          Restart & Update
        </button>
      )}
    </div>
  )
}

export default function App() {
  const { licenseValid, setLicense, fetchGroups, fetchTasks, fetchStats } = useStore()
  const [loading, setLoading] = useState(true)
  const [backendReady, setBackendReady] = useState(false)

  // Wait for Python backend
  useEffect(() => {
    let attempts = 0
    const check = setInterval(async () => {
      try {
        await api.get('/stats')
        setBackendReady(true)
        clearInterval(check)
      } catch {
        attempts++
        if (attempts > 20) {
          clearInterval(check)
          setLoading(false)
        }
      }
    }, 500)
    return () => clearInterval(check)
  }, [])

  // Check stored license
  useEffect(() => {
    if (!backendReady) return
    const check = async () => {
      const stored = localStorage.getItem('tm_license_key')
      if (stored) {
        try {
          const { data } = await api.post('/license/validate', { key: stored })
          if (data.valid) {
            setLicense(true, data.email)
          }
        } catch {}
      }
      setLoading(false)
    }
    check()
  }, [backendReady])

  // Poll for updates
  useEffect(() => {
    if (!licenseValid) return
    fetchGroups()
    fetchTasks()
    fetchStats()
    const interval = setInterval(() => {
      fetchTasks()
      fetchStats()
    }, 2000)
    return () => clearInterval(interval)
  }, [licenseValid])

  if (loading) {
    return (
      <div style={{
        height: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)',
        gap: 16
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color: 'var(--accent)', letterSpacing: 4 }}>
          AUTOMATED
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
          {backendReady ? 'Validating license...' : 'Starting backend...'}
        </div>
        <LoadingBar />
      </div>
    )
  }

  return (
    <HashRouter>
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TitleBar />
        <UpdateBanner />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-body)',
              fontSize: 13,
            }
          }}
        />
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {licenseValid && <Sidebar />}
          <main style={{ flex: 1, overflow: 'hidden' }}>
            <Routes>
              <Route path="/" element={licenseValid ? <Navigate to="/dashboard" /> : <Navigate to="/license" />} />
              <Route path="/license" element={<License />} />
              <Route path="/dashboard" element={licenseValid ? <Dashboard /> : <Navigate to="/license" />} />
              <Route path="/tasks" element={licenseValid ? <Tasks /> : <Navigate to="/license" />} />
              <Route path="/settings" element={licenseValid ? <Settings /> : <Navigate to="/license" />} />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  )
}

function LoadingBar() {
  return (
    <div style={{ width: 200, height: 2, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
      <div style={{
        height: '100%', width: '40%', background: 'var(--accent)',
        borderRadius: 2, boxShadow: '0 0 8px var(--accent)',
        animation: 'slide 1.2s ease-in-out infinite',
      }} />
      <style>{`
        @keyframes slide {
          0% { transform: translateX(-100%) }
          100% { transform: translateX(600%) }
        }
      `}</style>
    </div>
  )
}
