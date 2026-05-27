'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useApp } from '../../context/AppContext'
import type { Priority, Status, Task } from '../../context/AppContext'

const PRIORITY_LABELS = {
  high: { label: 'Високий', className: 'priority-badge priority-high', dot: '🔴' },
  medium: { label: 'Середній', className: 'priority-badge priority-medium', dot: '🟡' },
  low: { label: 'Низький', className: 'priority-badge priority-low', dot: '🟢' },
}

const isOverdue = (due_date?: string, status?: Status) => {
  if (!due_date || status === 'done') return false
  return new Date(due_date) < new Date(new Date().toDateString())
}

export default function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask, projects } = useApp()
  const searchParams = useSearchParams()
  const router = useRouter()

  const [filter, setFilter] = useState<'all' | 'todo' | 'in_progress' | 'done'>('all')
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as Priority,
    due_date: '',
    project_id: '',
    status: 'todo' as Status,
  })

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      setShowModal(true)
      router.replace('/dashboard/tasks')
    }
  }, [searchParams, router])

  const filtered = tasks.filter(t => filter === 'all' || t.status === filter)

  const handleSave = () => {
    if (!form.title.trim()) return
    if (editId) {
      updateTask(editId, form)
    } else {
      addTask(form)
    }
    setShowModal(false)
    setEditId(null)
    setForm({ title: '', description: '', priority: 'medium', due_date: '', project_id: '', status: 'todo' })
  }

  const handleToggle = (id: string, currentStatus: Status) => {
    updateTask(id, { status: currentStatus === 'done' ? 'todo' : 'done' })
  }

  const openEdit = (task: Task) => {
    setEditId(task.id)
    setForm({
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      due_date: task.due_date ?? '',
      project_id: task.project_id ?? '',
      status: task.status,
    })
    setShowModal(true)
  }

  const filterTabs = [
    { key: 'all', label: 'Всі' },
    { key: 'todo', label: 'До виконання' },
    { key: 'in_progress', label: 'В процесі' },
    { key: 'done', label: 'Виконані' },
  ]

  return (
    <div style={{ maxWidth: '800px' }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>Мої задачі</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{tasks.length} задач загалом</p>
        </div>
        <button className="btn-primary" onClick={() => {
          setEditId(null)
          setForm({ title: '', description: '', priority: 'medium', due_date: '', project_id: '', status: 'todo' })
          setShowModal(true)
        }}>
          + Нова задача
        </button>
      </div>

      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', backgroundColor: 'var(--bg-sidebar)', padding: '4px', borderRadius: 'var(--radius-md)', width: 'fit-content' }}>
        {filterTabs.map(tab => (
          <button key={tab.key} onClick={() => setFilter(tab.key as any)}
            style={{
              padding: '6px 16px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
              fontSize: '13px', fontWeight: 500, fontFamily: 'Inter, sans-serif',
              backgroundColor: filter === tab.key ? 'var(--bg-card)' : 'transparent',
              color: filter === tab.key ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: filter === tab.key ? 'var(--shadow-sm)' : 'none',
              transition: 'all 0.15s'
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0', gap: '12px' }}>
          <span style={{ fontSize: '48px' }}>✅</span>
          <p style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>Немає задач</p>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Створи першу задачу щоб почати</p>
          <button className="btn-primary" style={{ marginTop: '8px' }} onClick={() => setShowModal(true)}>
            + Створити задачу
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filtered.map(task => {
            const overdue = isOverdue(task.due_date, task.status)
            return (
              <div key={task.id}
                className={`task-card ${task.status === 'done' ? 'completed' : ''}`}
                style={{ borderColor: overdue ? 'var(--danger)' : undefined, backgroundColor: overdue ? '#FFF5F5' : undefined }}>
                <div
                  className={`task-checkbox ${task.status === 'done' ? 'checked' : ''}`}
                  onClick={() => handleToggle(task.id, task.status)}>
                  {task.status === 'done' && <span style={{ color: '#fff', fontSize: '10px' }}>✓</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <p style={{
                      fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)',
                      textDecoration: task.status === 'done' ? 'line-through' : 'none',
                    }}>
                      {task.title}
                    </p>
                    {overdue && (
                      <span style={{
                        fontSize: '11px', fontWeight: 600, color: 'var(--danger)',
                        backgroundColor: '#FEE2E2', padding: '2px 8px',
                        borderRadius: 'var(--radius-full)'
                      }}>
                        ⚠️ Прострочено
                      </span>
                    )}
                  </div>
                  {task.description && (
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {task.description}
                    </p>
                  )}
                  {task.project_id && (
                    <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 500 }}>
                      📁 {projects.find(p => p.id === task.project_id)?.name}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <span className={PRIORITY_LABELS[task.priority].className}>
                    {PRIORITY_LABELS[task.priority].dot} {PRIORITY_LABELS[task.priority].label}
                  </span>
                  {task.due_date && (
                    <span style={{ fontSize: '12px', color: overdue ? 'var(--danger)' : 'var(--text-muted)', fontWeight: overdue ? 600 : 400 }}>
                      📅 {new Date(task.due_date).toLocaleDateString('uk-UA')}
                    </span>
                  )}
                  <button className="btn-ghost" style={{ padding: '0 8px', height: '28px' }} onClick={() => openEdit(task)}>✏️</button>
                  <button className="btn-ghost" style={{ padding: '0 8px', height: '28px', color: 'var(--danger)' }} onClick={() => deleteTask(task.id)}>🗑️</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {editId ? 'Редагувати задачу' : 'Нова задача'}
              </h2>
              <button className="btn-ghost" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="input-label">НАЗВА ЗАДАЧІ *</label>
                <input className="input" placeholder="Що потрібно зробити?" autoFocus
                  value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleSave()} />
              </div>
              <div>
                <label className="input-label">ОПИС</label>
                <textarea placeholder="Додаткові деталі..."
                  value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  style={{
                    width: '100%', minHeight: '80px', padding: '10px 14px',
                    backgroundColor: 'var(--bg)', border: '1.5px solid var(--border)',
                    borderRadius: 'var(--radius-md)', fontSize: '14px',
                    fontFamily: 'Inter, sans-serif', color: 'var(--text-primary)',
                    outline: 'none', resize: 'vertical', boxSizing: 'border-box'
                  }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="input-label">ПРІОРИТЕТ</label>
                  <select className="input" style={{ cursor: 'pointer' }}
                    value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value as Priority }))}>
                    <option value="high">🔴 Високий</option>
                    <option value="medium">🟡 Середній</option>
                    <option value="low">🟢 Низький</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">ДЕДЛАЙН</label>
                  <input type="date" className="input"
                    value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} />
                </div>
              </div>
              {projects.length > 0 && (
                <div>
                  <label className="input-label">ПРОЕКТ</label>
                  <select className="input" style={{ cursor: 'pointer' }}
                    value={form.project_id} onChange={e => setForm(p => ({ ...p, project_id: e.target.value }))}>
                    <option value="">Без проекту</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.emoji} {p.name}</option>
                    ))}
                  </select>
                </div>
              )}
              {editId && (
                <div>
                  <label className="input-label">СТАТУС</label>
                  <select className="input" style={{ cursor: 'pointer' }}
                    value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as Status }))}>
                    <option value="todo">До виконання</option>
                    <option value="in_progress">В процесі</option>
                    <option value="done">Виконано</option>
                  </select>
                </div>
              )}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button className="btn-secondary" onClick={() => setShowModal(false)}>Скасувати</button>
                <button className="btn-primary" onClick={handleSave}>
                  {editId ? 'Зберегти' : 'Створити'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}