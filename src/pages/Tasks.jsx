import React, { useState, useEffect, useRef } from 'react'
import { useStore } from '../store'
import toast from 'react-hot-toast'
import {
  Plus, Play, Square, Trash2, Copy, Edit2, ChevronRight,
  X, Check, FolderPlus, Terminal
} from 'lucide-react'
import api from '../api'

const GROUP_COLORS = ['#00d4ff','#00ff88','#ff4466','#ffcc00','#aa88ff','#ff8844']

export default function Tasks() {
  const {
    groups, tasks, selectedGroupId, activeTaskId,
    fetchGroups, fetchTasks, createGroup, deleteGroup,
    createTask, cloneTask, deleteTask, startTask, stopTask,
    setSelectedGroup, setActiveTask, taskLogs, fetchLogs,
  } = useStore()

  const [showNewGroup, setShowNewGroup] = useState(false)
  const [showNewTask, setShowNewTask] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [newGroupName, setNewGroupName] = useState('')
  const [newGroupColor, setNewGroupColor] = useState('#00d4ff')
  const [selected, setSelected] = useState(new Set())
  const logRef = useRef(null)

  const filteredTasks = selectedGroupId
    ? tasks.filter(t => t.group_id === selectedGroupId)
    : tasks

  // Poll logs for active task
  useEffect(() => {
    if (!activeTaskId) return
    fetchLogs(activeTaskId)
    const i = setInterval(() => fetchLogs(activeTaskId), 1500)
    return () => clearInterval(i)
  }, [activeTaskId])

  // Auto scroll logs
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [taskLogs[activeTaskId]])

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return
    await createGroup(newGroupName.trim(), newGroupColor)
    setNewGroupName('')
    setShowNewGroup(false)
    toast.success('Group created')
  }

  const toggleSelect = (id) => {
    setSelected(s => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  const selectAll = () => {
    if (selected.size === filteredTasks.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filteredTasks.map(t => t.id)))
    }
  }

  const startSelected = () => selected.forEach(id => startTask(id))
  const stopSelected = () => selected.forEach(id => stopTask(id))
  const deleteSelected = async () => {
    for (const id of selected) await deleteTask(id)
    setSelected(new Set())
    toast.success(`Deleted ${selected.size} task(s)`)
  }

  const logs = taskLogs[activeTaskId] || []

  return (
    <div style={{ height: '100%', display: 'flex', overflow: 'hidden' }}>
      {/* Left: Groups */}
      <div style={{
        width: 180, background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        flexShrink: 0, overflow: 'hidden',
      }}>
        <div style={{ padding: '12px 12px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 10, letterSpacing: 1, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            GROUPS
          </span>
          <button
            onClick={() => setShowNewGroup(true)}
            style={{ background: 'none', border: 'none', color: 'var(--accent)', padding: 2, display: 'flex' }}
          >
            <Plus size={14} />
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '0 8px 8px' }}>
          {groups.length === 0 && (
            <div style={{ padding: '12px 8px', color: 'var(--text-muted)', fontSize: 11, textAlign: 'center' }}>
              No groups yet
            </div>
          )}
          {groups.map(g => (
            <GroupItem
              key={g.id}
              label={g.name}
              count={tasks.filter(t => t.group_id === g.id).length}
              color={g.color}
              active={selectedGroupId === g.id}
              onClick={() => setSelectedGroup(g.id)}
              onDelete={() => { deleteGroup(g.id); toast.success('Group deleted') }}
            />
          ))}
        </div>

        {/* New group modal */}
        {showNewGroup && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 100,
          }}>
            <div style={{
              width: 340, background: 'var(--bg-card)',
              border: '1px solid var(--border-bright)',
              borderRadius: 'var(--radius-lg)', overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
            }}>
              <div style={{
                padding: '14px 16px', borderBottom: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 600, letterSpacing: 1 }}>
                  NEW GROUP
                </div>
                <button onClick={() => setShowNewGroup(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Group Name</div>
                  <input
                    value={newGroupName}
                    onChange={e => setNewGroupName(e.target.value)}
                    placeholder="e.g. My Events"
                    style={{ width: '100%' }}
                    onKeyDown={e => e.key === 'Enter' && handleCreateGroup()}
                    autoFocus
                  />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>Colour</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {GROUP_COLORS.map(c => (
                      <div
                        key={c}
                        onClick={() => setNewGroupColor(c)}
                        style={{
                          width: 24, height: 24, borderRadius: '50%', background: c, cursor: 'pointer',
                          outline: newGroupColor === c ? `2px solid ${c}` : 'none',
                          outlineOffset: 3, transition: 'all 0.15s',
                          boxShadow: newGroupColor === c ? `0 0 8px ${c}` : 'none',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ padding: '0 16px 16px', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <Btn onClick={() => setShowNewGroup(false)} color="var(--text-muted)">Cancel</Btn>
                <Btn onClick={handleCreateGroup} color="var(--accent)">
                  <Check size={13} /> Create Group
                </Btn>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Tasks + Logs */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Toolbar */}
        <div style={{
          height: 48, display: 'flex', alignItems: 'center', gap: 8,
          padding: '0 16px',
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}>
          <input
            type="checkbox"
            checked={selected.size === filteredTasks.length && filteredTasks.length > 0}
            onChange={selectAll}
            style={{ marginRight: 4 }}
          />

          <ToolBtn icon={Play} label="Start" color="var(--green)" onClick={startSelected} disabled={selected.size === 0} />
          <ToolBtn icon={Square} label="Stop" color="var(--red)" onClick={stopSelected} disabled={selected.size === 0} />
          <ToolBtn icon={Trash2} label="Delete" color="var(--red)" onClick={deleteSelected} disabled={selected.size === 0} />

          <div style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />

          <ToolBtn icon={Play} label="Start All" color="var(--green)" onClick={() => filteredTasks.forEach(t => startTask(t.id))} />
          <ToolBtn icon={Square} label="Stop All" color="var(--red)" onClick={() => filteredTasks.forEach(t => stopTask(t.id))} />

          <div style={{ flex: 1 }} />

          <Btn onClick={() => setShowNewTask(true)} color="var(--accent)">
            <Plus size={13} /> New Task
          </Btn>
        </div>

        {/* Task list + log panel */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Task table */}
          <div style={{ flex: 1, overflow: 'auto' }}>
            {/* Table header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '32px 1fr 140px 90px 80px 80px 100px',
              padding: '0 12px',
              height: 32,
              alignItems: 'center',
              borderBottom: '1px solid var(--border)',
              position: 'sticky', top: 0,
              background: 'var(--bg-surface)',
              zIndex: 1,
            }}>
              {['', 'NAME', 'EVENT', 'STATUS', 'SESSIONS', 'PINGS', 'ACTIONS'].map((h, i) => (
                <div key={i} style={{
                  fontSize: 10, letterSpacing: 1, color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                }}>
                  {h}
                </div>
              ))}
            </div>

            {filteredTasks.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ marginBottom: 8 }}>No tasks yet</div>
                <Btn onClick={() => setShowNewTask(true)} color="var(--accent)" small>
                  <Plus size={12} /> Create Task
                </Btn>
              </div>
            ) : (
              filteredTasks.map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  groups={groups}
                  selected={selected.has(task.id)}
                  active={activeTaskId === task.id}
                  onSelect={() => toggleSelect(task.id)}
                  onStart={() => startTask(task.id)}
                  onStop={() => stopTask(task.id)}
                  onDelete={() => { deleteTask(task.id); toast.success('Task deleted') }}
                  onClone={() => { cloneTask(task.id); toast.success('Task cloned') }}
                  onEdit={() => setEditingTask(task)}
                  onLogs={() => setActiveTask(activeTaskId === task.id ? null : task.id)}
                />
              ))
            )}
          </div>

          {/* Log panel */}
          {activeTaskId && (
            <div style={{
              width: 360, borderLeft: '1px solid var(--border)',
              display: 'flex', flexDirection: 'column',
              background: 'var(--bg-base)', flexShrink: 0,
            }}>
              <div style={{
                padding: '8px 12px',
                borderBottom: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <Terminal size={13} color="var(--accent)" />
                <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', flex: 1 }}>
                  {tasks.find(t => t.id === activeTaskId)?.name || 'Logs'}
                </span>
                <button
                  onClick={() => setActiveTask(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', cursor: 'pointer' }}
                >
                  <X size={13} />
                </button>
              </div>
              <div ref={logRef} style={{ flex: 1, overflow: 'auto', padding: 8 }}>
                {logs.map((entry, i) => (
                  <LogLine key={i} entry={entry} />
                ))}
                {logs.length === 0 && (
                  <div style={{ color: 'var(--text-muted)', fontSize: 11, padding: 8, fontFamily: 'var(--font-mono)' }}>
                    Waiting for logs...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Task Modal */}
      {showNewTask && (
        <TaskModal
          groups={groups}
          defaultGroupId={selectedGroupId}
          onClose={() => setShowNewTask(false)}
          onSave={async (data) => {
            await createTask(data)
            setShowNewTask(false)
            toast.success('Task created')
          }}
        />
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <TaskModal
          groups={groups}
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={async (data) => {
            await useStore.getState().updateTask(editingTask.id, data)
            setEditingTask(null)
            toast.success('Task updated')
          }}
        />
      )}
    </div>
  )
}

function GroupItem({ label, count, color, active, onClick, onDelete }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '7px 8px',
        borderRadius: 'var(--radius)', cursor: 'pointer',
        background: active ? 'rgba(255,255,255,0.06)' : hover ? 'rgba(255,255,255,0.03)' : 'transparent',
        marginBottom: 2,
      }}
    >
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
      <span style={{ flex: 1, fontSize: 12, color: active ? 'var(--text-primary)' : 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {label}
      </span>
      <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{count}</span>
      {onDelete && hover && (
        <button
          onClick={e => { e.stopPropagation(); onDelete() }}
          style={{ background: 'none', border: 'none', color: 'var(--red)', padding: 0, display: 'flex', cursor: 'pointer' }}
        >
          <X size={11} />
        </button>
      )}
    </div>
  )
}

function TaskRow({ task, groups, selected, active, onSelect, onStart, onStop, onDelete, onClone, onEdit, onLogs }) {
  const group = groups.find(g => g.id === task.group_id)
  const isRunning = task.status === 'running'
  const eventShort = task.event_url.replace('https://www.ticketmaster.co.nz/', '').replace(/\/event\/.*/, '').replace(/-/g, ' ').slice(0, 25)

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '32px 1fr 140px 90px 80px 80px 100px',
        padding: '0 12px', height: 44, alignItems: 'center',
        borderBottom: '1px solid var(--border)',
        background: active ? 'rgba(0,212,255,0.04)' : selected ? 'rgba(255,255,255,0.03)' : 'transparent',
        transition: 'background 0.1s',
      }}
    >
      <input type="checkbox" checked={selected} onChange={onSelect} />

      <div style={{ overflow: 'hidden' }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {task.name}
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
          {group?.name || '—'}
        </div>
      </div>

      <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {eventShort}
      </div>

      <StatusBadge status={task.status} />

      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)' }}>
        {task.session_count || 0}/{task.total_sessions || 0}
      </div>

      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--yellow)' }}>
        {task.total_pings || 0}
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        <IconBtn icon={isRunning ? Square : Play} color={isRunning ? 'var(--red)' : 'var(--green)'} onClick={isRunning ? onStop : onStart} />
        <IconBtn icon={Copy} color="var(--accent)" onClick={onClone} />
        <IconBtn icon={Edit2} color="var(--text-secondary)" onClick={onEdit} />
        <IconBtn icon={Terminal} color={active ? 'var(--accent)' : 'var(--text-muted)'} onClick={onLogs} />
        <IconBtn icon={Trash2} color="var(--red)" onClick={onDelete} />
      </div>
    </div>
  )
}

function LogLine({ entry }) {
  const colors = {
    info: 'var(--text-muted)',
    success: 'var(--green)',
    warning: 'var(--yellow)',
    error: 'var(--red)',
    ping: 'var(--accent)',
  }
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 2, fontFamily: 'var(--font-mono)', fontSize: 11, lineHeight: 1.5 }}>
      <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>{entry.time}</span>
      <span style={{ color: colors[entry.level] || 'var(--text-muted)' }}>{entry.message}</span>
    </div>
  )
}

function TaskModal({ groups, task, defaultGroupId, onClose, onSave }) {
  const [form, setForm] = useState({
    group_id: task?.group_id || defaultGroupId || groups[0]?.id || '',
    name: task?.name || '',
    event_url: task?.event_url || '',
    event_id: task?.event_id || '',
    discord_webhook: task?.discord_webhook || '',
    poll_min: task?.poll_min || 8,
    poll_max: task?.poll_max || 14,
    num_sessions: task?.num_sessions || 3,
    everyone_keywords: (task?.everyone_keywords || ['floor', 'standing', 'ga']).join(', '),
  })

  // Auto-extract event ID from URL
  useEffect(() => {
    const match = form.event_url.match(/\/event\/([A-Z0-9]+)/i)
    if (match) setForm(f => ({ ...f, event_id: match[1] }))
  }, [form.event_url])

  const save = () => {
    if (!form.name || !form.event_url || !form.event_id || !form.group_id) {
      toast.error('Please fill in all required fields')
      return
    }
    onSave({
      ...form,
      poll_min: Number(form.poll_min),
      poll_max: Number(form.poll_max),
      num_sessions: Number(form.num_sessions),
      everyone_keywords: form.everyone_keywords.split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
    })
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100,
    }}>
      <div style={{
        width: 480, background: 'var(--bg-card)',
        border: '1px solid var(--border-bright)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
      }}>
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, letterSpacing: 1 }}>
            {task ? 'EDIT TASK' : 'NEW TASK'}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="Task Name *">
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Deftones Auckland" style={{ width: '100%' }} />
          </Field>

          <Field label="Group *">
            <select value={form.group_id} onChange={e => setForm(f => ({ ...f, group_id: e.target.value }))} style={{ width: '100%' }}>
              {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </Field>

          <Field label="Ticketmaster Event URL *">
            <input value={form.event_url} onChange={e => setForm(f => ({ ...f, event_url: e.target.value }))} placeholder="https://www.ticketmaster.co.nz/..." style={{ width: '100%' }} />
          </Field>

          <Field label="Event ID (auto-detected)">
            <input value={form.event_id} onChange={e => setForm(f => ({ ...f, event_id: e.target.value }))} placeholder="e.g. 2400636AB03F33C3" style={{ width: '100%', fontFamily: 'var(--font-mono)' }} />
          </Field>

          <Field label="Discord Webhook">
            <input value={form.discord_webhook} onChange={e => setForm(f => ({ ...f, discord_webhook: e.target.value }))} placeholder="https://discord.com/api/webhooks/..." style={{ width: '100%' }} />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <Field label="Poll Min (s)">
              <input type="number" value={form.poll_min} onChange={e => setForm(f => ({ ...f, poll_min: e.target.value }))} style={{ width: '100%' }} />
            </Field>
            <Field label="Poll Max (s)">
              <input type="number" value={form.poll_max} onChange={e => setForm(f => ({ ...f, poll_max: e.target.value }))} style={{ width: '100%' }} />
            </Field>
            <Field label="Sessions">
              <input type="number" value={form.num_sessions} onChange={e => setForm(f => ({ ...f, num_sessions: e.target.value }))} style={{ width: '100%' }} min={1} max={10} />
            </Field>
          </div>

          <Field label="@everyone Keywords (comma separated)">
            <input value={form.everyone_keywords} onChange={e => setForm(f => ({ ...f, everyone_keywords: e.target.value }))} placeholder="floor, standing, ga" style={{ width: '100%' }} />
          </Field>
        </div>

        <div style={{ padding: '0 20px 20px', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn onClick={onClose} color="var(--text-muted)">Cancel</Btn>
          <Btn onClick={save} color="var(--accent)">
            <Check size={13} /> {task ? 'Save Changes' : 'Create Task'}
          </Btn>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, letterSpacing: 0.5 }}>{label}</div>
      {children}
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    running:  { bg: 'var(--green-dim)',  text: 'var(--green)',          dot: 'var(--green)'  },
    starting: { bg: 'var(--accent-dim)', text: 'var(--accent)',         dot: 'var(--accent)' },
    idle:     { bg: 'var(--bg-elevated)',text: 'var(--text-muted)',     dot: 'var(--text-muted)' },
    error:    { bg: 'var(--red-dim)',    text: 'var(--red)',            dot: 'var(--red)'    },
  }
  const c = map[status] || map.idle
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '2px 7px', borderRadius: 4, background: c.bg, width: 'fit-content' }}>
      <div style={{ width: 5, height: 5, borderRadius: '50%', background: c.dot }} />
      <span style={{ fontSize: 10, fontWeight: 600, color: c.text, letterSpacing: 0.5, fontFamily: 'var(--font-mono)' }}>
        {status.toUpperCase()}
      </span>
    </div>
  )
}

function IconBtn({ icon: Icon, color, onClick }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: hover ? 'rgba(255,255,255,0.06)' : 'transparent',
        border: 'none', borderRadius: 4, color,
        transition: 'all 0.15s', cursor: 'pointer',
      }}
    >
      <Icon size={13} />
    </button>
  )
}

function ToolBtn({ icon: Icon, label, color, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex', alignItems: 'center', gap: 5,
        padding: '5px 10px', borderRadius: 'var(--radius)',
        background: 'transparent',
        border: '1px solid var(--border)',
        color: disabled ? 'var(--text-muted)' : color,
        fontSize: 12, cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.15s',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Icon size={12} />
      {label}
    </button>
  )
}

function Btn({ onClick, color, children, small }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 5,
        padding: small ? '4px 10px' : '7px 14px',
        borderRadius: 'var(--radius)',
        background: hover ? `${color}22` : 'transparent',
        border: `1px solid ${color}`,
        color, fontSize: small ? 11 : 12,
        cursor: 'pointer', transition: 'all 0.15s',
        fontWeight: 500,
      }}
    >
      {children}
    </button>
  )
}
