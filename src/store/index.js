import { create } from 'zustand'
import api from '../api'

export const useStore = create((set, get) => ({
  // License
  licenseValid: false,
  licenseEmail: '',
  discordUsername: '',
  setLicense: (valid, email) => set({ licenseValid: valid, licenseEmail: email, discordUsername: email }),

  // Groups
  groups: [],
  fetchGroups: async () => {
    try {
      const { data } = await api.get('/groups')
      set({ groups: data })
    } catch {}
  },
  createGroup: async (name, color) => {
    const { data } = await api.post('/groups', { name, color })
    set(s => ({ groups: [...s.groups, data] }))
    return data
  },
  deleteGroup: async (id) => {
    await api.delete(`/groups/${id}`)
    set(s => ({ groups: s.groups.filter(g => g.id !== id) }))
  },

  // Tasks
  tasks: [],
  selectedGroupId: null,
  setSelectedGroup: (id) => set({ selectedGroupId: id }),

  fetchTasks: async () => {
    try {
      const { data } = await api.get('/tasks')
      const prev = get().tasks
      const pingHistory = [...get().pingHistory]
      data.forEach(t => {
        const old = prev.find(p => p.id === t.id)
        if (t.last_ping && (!old || old.last_ping !== t.last_ping)) {
          pingHistory.unshift({
            id: Date.now() + Math.random(),
            taskName: t.name,
            eventUrl: t.event_url,
            time: t.last_ping,
            totalPings: t.total_pings,
          })
        }
      })
      set({ tasks: data, pingHistory: pingHistory.slice(0, 100) })
    } catch {}
  },
  createTask: async (task) => {
    const { data } = await api.post('/tasks', task)
    set(s => ({ tasks: [...s.tasks, data] }))
    return data
  },
  cloneTask: async (id) => {
    const { data } = await api.post(`/tasks/${id}/clone`)
    set(s => ({ tasks: [...s.tasks, data] }))
    return data
  },
  updateTask: async (id, updates) => {
    const { data } = await api.put(`/tasks/${id}`, updates)
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? data : t) }))
  },
  deleteTask: async (id) => {
    await api.delete(`/tasks/${id}`)
    set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }))
  },
  startTask: async (id) => {
    await api.post(`/tasks/${id}/start`)
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, status: 'starting' } : t) }))
  },
  stopTask: async (id) => {
    await api.post(`/tasks/${id}/stop`)
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, status: 'idle' } : t) }))
  },
  startAll: async () => { await api.post('/tasks/start-all') },
  stopAll: async () => { await api.post('/tasks/stop-all') },

  // Stats
  stats: { running_tasks: 0, total_tasks: 0, active_sessions: 0, total_pings: 0 },
  fetchStats: async () => {
    try {
      const { data } = await api.get('/stats')
      set({ stats: data })
    } catch {}
  },

  // Active task for logs panel
  activeTaskId: null,
  setActiveTask: (id) => set({ activeTaskId: id }),
  taskLogs: {},
  fetchLogs: async (id) => {
    try {
      const { data } = await api.get(`/tasks/${id}/logs`)
      set(s => ({ taskLogs: { ...s.taskLogs, [id]: data } }))
    } catch {}
  },

  // Ping history
  pingHistory: [],
  clearPingHistory: () => set({ pingHistory: [] }),

  // Sound settings
  selectedSound: localStorage.getItem('automated_sound') || 'ping1',
  customSoundUrl: localStorage.getItem('automated_custom_sound') || null,
  setSelectedSound: (sound) => {
    localStorage.setItem('automated_sound', sound)
    set({ selectedSound: sound })
  },
  setCustomSound: (url) => {
    localStorage.setItem('automated_custom_sound', url)
    set({ customSoundUrl: url, selectedSound: 'custom' })
  },
}))
