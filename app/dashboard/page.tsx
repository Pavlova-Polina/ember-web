'use client'

import { useUser } from '@clerk/nextjs'
import { useApp } from '../context/AppContext'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const { user } = useUser()
  const { tasks, projects } = useApp()
  const router = useRouter()

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Доброго ранку'
    if (hour < 18) return 'Доброго дня'
    return 'Доброго вечора'
  }

  const name = user?.firstName ?? user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] ?? ''

  const today = new Date().toDateString()
  const todayTasks = tasks.filter(t => {
    if (!t.due_date) return false
    return new Date(t.due_date).toDateString() === today
  })

  const doneTasks = tasks.filter(t => t.status === 'done')
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'done') return false
    return new Date(t.due_date) < new Date(new Date().toDateString())
  })

  const stats = [
    { label: 'Задач сьогодні', value: todayTasks.length, icon: '📋', color: 'var(--accent)' },
    { label: 'Виконано', value: doneTasks.length, icon: '✅', color: 'var(--success)' },
    { label: 'Прострочено', value: overdueTasks.length, icon: '⚠️', color: 'var(--danger)' },
    { label: 'Проектів', value: projects.length, icon: '📁', color: 'var(--warning)' },
  ]

  return (
    <div style={{ maxWidth: '900px' }}>

      {/* Greeting */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
          {greeting()}, {name} 👋
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
          {new Date().toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '36px' }}>
        {stats.map((s, i) => (
          <div key={i} className="card" style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '22px' }}>{s.icon}</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: s.color }}>{s.value}</span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

        {/* Today tasks */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Задачі на сьогодні</h2>
            <Link href="/dashboard/tasks" style={{ fontSize: '13px', color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>Всі →</Link>
          </div>
          {todayTasks.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 0', gap: '8px' }}>
              <span style={{ fontSize: '36px' }}>📋</span>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', textAlign: 'center' }}>Немає задач на сьогодні</p>
              <button className="btn-ghost" style={{ marginTop: '8px', color: 'var(--accent)' }}
                onClick={() => router.push('/dashboard/tasks?new=true')}>
                + Додати задачу
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {todayTasks.slice(0, 4).map(task => (
                <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{
                    width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
                    backgroundColor: task.priority === 'high' ? 'var(--danger)' : task.priority === 'medium' ? 'var(--warning)' : 'var(--success)'
                  }} />
                  <p style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500, flex: 1, textDecoration: task.status === 'done' ? 'line-through' : 'none' }}>
                    {task.title}
                  </p>
                </div>
              ))}
              {todayTasks.length > 4 && (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '4px' }}>
                  +{todayTasks.length - 4} ще
                </p>
              )}
            </div>
          )}
        </div>

        {/* Projects */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>Проекти</h2>
            <Link href="/dashboard/projects" style={{ fontSize: '13px', color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>Всі →</Link>
          </div>
          {projects.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 0', gap: '8px' }}>
              <span style={{ fontSize: '36px' }}>📁</span>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', textAlign: 'center' }}>Немає активних проектів</p>
              <button className="btn-ghost" style={{ marginTop: '8px', color: 'var(--accent)' }}
                onClick={() => router.push('/dashboard/projects')}>
                + Створити проект
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {projects.slice(0, 4).map(project => {
                const projectTasks = tasks.filter(t => t.project_id === project.id)
                const donePTasks = projectTasks.filter(t => t.status === 'done')
                const progress = projectTasks.length > 0 ? Math.round((donePTasks.length / projectTasks.length) * 100) : 0
                return (
                  <div key={project.id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '18px' }}>{project.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>{project.name}</p>
                        <span style={{ fontSize: '11px', color: project.color, fontWeight: 600 }}>{progress}%</span>
                      </div>
                      <div style={{ height: '4px', backgroundColor: 'var(--bg-sidebar)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${progress}%`, backgroundColor: project.color, borderRadius: 'var(--radius-full)' }} />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>

      {/* AI tip */}
      <div style={{ marginTop: '24px', padding: '20px 24px', backgroundColor: 'var(--accent-light)', borderRadius: 'var(--radius-lg)', border: '1px solid #C7D2FE', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        <span style={{ fontSize: '24px', flexShrink: 0 }}>🤖</span>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent)', marginBottom: '4px' }}>AI-підказка дня</p>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '20px' }}>
            {overdueTasks.length > 0
              ? `У тебе є ${overdueTasks.length} прострочених задач. Розглянь їх першочергово або перенеси дедлайн.`
              : tasks.length === 0
              ? 'Починай день з найважливішої задачі. Техніка «їж жабу» допомагає уникнути відкладання важливих справ на потім.'
              : `Сьогодні ${todayTasks.length > 0 ? `${todayTasks.length} задач на сьогодні` : 'немає задач з дедлайном сьогодні'}. Виконано ${doneTasks.length} з ${tasks.length} задач загалом.`
            }
          </p>
        </div>
        <Link href="/dashboard/ai">
          <button className="btn-ghost" style={{ color: 'var(--accent)', flexShrink: 0 }}>Спитати AI →</button>
        </Link>
      </div>

    </div>
  )
}