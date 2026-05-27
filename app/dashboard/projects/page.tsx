'use client'

import { useState } from 'react'
import { useApp } from '../../context/AppContext'

const COLORS = ['#6366F1', '#EC4899', '#F59E0B', '#22C55E', '#3B82F6', '#EF4444', '#8B5CF6', '#14B8A6']
const EMOJIS = ['📁', '🚀', '💡', '🎯', '📊', '🛠️', '🎨', '📝']

export default function ProjectsPage() {
  const { projects, tasks, addProject, updateProject, deleteProject } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', description: '', color: '#6366F1', emoji: '📁' })

  const handleSave = () => {
    if (!form.name.trim()) return
    if (editId) {
      updateProject(editId, form)
    } else {
      addProject(form)
    }
    setShowModal(false)
    setEditId(null)
    setForm({ name: '', description: '', color: '#6366F1', emoji: '📁' })
  }

  const openEdit = (id: string) => {
    const project = projects.find(p => p.id === id)
    if (!project) return
    setEditId(id)
    setForm({ name: project.name, description: project.description ?? '', color: project.color, emoji: project.emoji })
    setShowModal(true)
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>Проекти</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{projects.length} активних проектів</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditId(null); setForm({ name: '', description: '', color: '#6366F1', emoji: '📁' }); setShowModal(true) }}>
          + Новий проект
        </button>
      </div>

      {projects.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0', gap: '12px' }}>
          <span style={{ fontSize: '48px' }}>📁</span>
          <p style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>Немає проектів</p>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Створи перший проект щоб організувати задачі</p>
          <button className="btn-primary" style={{ marginTop: '8px' }} onClick={() => setShowModal(true)}>
            + Створити проект
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          {projects.map(project => {
            const projectTasks = tasks.filter(t => t.project_id === project.id)
            const doneTasks = projectTasks.filter(t => t.status === 'done')
            const progress = projectTasks.length > 0 ? Math.round((doneTasks.length / projectTasks.length) * 100) : 0

            return (
              <div key={project.id} className="card" style={{ padding: '20px', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--shadow-md)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = 'var(--shadow-sm)')}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: project.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                      {project.emoji}
                    </div>
                    <div>
                      <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>{project.name}</p>
                      {project.description && (
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{project.description}</p>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button className="btn-ghost" style={{ padding: '0 6px', height: '26px', fontSize: '12px' }} onClick={() => openEdit(project.id)}>✏️</button>
                    <button className="btn-ghost" style={{ padding: '0 6px', height: '26px', fontSize: '12px', color: 'var(--danger)' }} onClick={() => deleteProject(project.id)}>🗑️</button>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{doneTasks.length}/{projectTasks.length} задач</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: project.color }}>{progress}%</span>
                  </div>
                  <div style={{ height: '6px', backgroundColor: 'var(--bg-sidebar)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${progress}%`, backgroundColor: project.color, borderRadius: 'var(--radius-full)', transition: 'width 0.3s' }} />
                  </div>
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
                {editId ? 'Редагувати проект' : 'Новий проект'}
              </h2>
              <button className="btn-ghost" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="input-label">НАЗВА ПРОЕКТУ *</label>
                <input className="input" placeholder="Назва проекту" autoFocus
                  value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleSave()} />
              </div>
              <div>
                <label className="input-label">ОПИС</label>
                <input className="input" placeholder="Короткий опис проекту"
                  value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div>
                <label className="input-label">ІКОНКА</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {EMOJIS.map(emoji => (
                    <button key={emoji} onClick={() => setForm(p => ({ ...p, emoji }))}
                      style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', border: `2px solid ${form.emoji === emoji ? 'var(--accent)' : 'var(--border)'}`, backgroundColor: form.emoji === emoji ? 'var(--accent-light)' : 'transparent', fontSize: '20px', cursor: 'pointer' }}>
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="input-label">КОЛІР</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {COLORS.map(color => (
                    <button key={color} onClick={() => setForm(p => ({ ...p, color }))}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: color, border: `3px solid ${form.color === color ? 'var(--text-primary)' : 'transparent'}`, cursor: 'pointer' }} />
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button className="btn-secondary" onClick={() => setShowModal(false)}>Скасувати</button>
                <button className="btn-primary" onClick={handleSave}>{editId ? 'Зберегти' : 'Створити'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}