'use client'

import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import Link from 'next/link'

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд']

export default function AnalyticsPage() {
  const { tasks } = useApp()
  const [period, setPeriod] = useState<'week' | 'month'>('week')

  const now = new Date()
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() - now.getDay() + 1)
  startOfWeek.setHours(0, 0, 0, 0)

  const doneTasks = tasks.filter(t => t.status === 'done')
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'done') return false
    return new Date(t.due_date) < new Date(new Date().toDateString())
  })

  const completionRate = tasks.length > 0 ? Math.round((doneTasks.length / tasks.length) * 100) : 0

  const highTasks = tasks.filter(t => t.priority === 'high')
  const mediumTasks = tasks.filter(t => t.priority === 'medium')
  const lowTasks = tasks.filter(t => t.priority === 'low')

  const weekActivity = DAYS.map((_, i) => {
    const day = new Date(startOfWeek)
    day.setDate(startOfWeek.getDate() + i)
    const nextDay = new Date(day)
    nextDay.setDate(day.getDate() + 1)
    return tasks.filter(t => {
      const d = new Date(t.created_at)
      return d >= day && d < nextDay
    }).length
  })

  const maxActivity = Math.max(...weekActivity, 1)

  const stats = [
    { label: 'Виконано задач', value: doneTasks.length.toString(), color: 'var(--success)', icon: '✅' },
    { label: 'Продуктивних днів', value: weekActivity.filter(v => v > 0).length.toString(), color: 'var(--accent)', icon: '🔥' },
    { label: 'Всього задач', value: tasks.length.toString(), color: 'var(--warning)', icon: '📋' },
    { label: 'Прострочено', value: overdueTasks.length.toString(), color: 'var(--danger)', icon: '⚠️' },
  ]

  return (
    <div style={{ maxWidth: '900px' }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>Аналітика</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Відстежуй свою продуктивність</p>
        </div>
        <div style={{ display: 'flex', gap: '4px', backgroundColor: 'var(--bg-sidebar)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
          {(['week', 'month'] as const).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              style={{
                padding: '6px 16px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
                fontSize: '13px', fontWeight: 500, fontFamily: 'Inter, sans-serif',
                backgroundColor: period === p ? 'var(--bg-card)' : 'transparent',
                color: period === p ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: period === p ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.15s'
              }}>
              {p === 'week' ? 'Тиждень' : 'Місяць'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' }}>
        {stats.map((s, i) => (
          <div key={i} className="card" style={{ padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '20px' }}>{s.icon}</span>
            </div>
            <p style={{ fontSize: '28px', fontWeight: 700, color: s.color, marginBottom: '4px' }}>{s.value}</p>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

        {/* Activity chart */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '24px' }}>
            Активність за тиждень
          </h2>
          {tasks.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '120px' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Немає даних</p>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '120px' }}>
              {weekActivity.map((val, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>{val > 0 ? val : ''}</span>
                  <div style={{
                    width: '100%', borderRadius: 'var(--radius-sm)',
                    backgroundColor: val > 0 ? 'var(--accent)' : 'var(--bg-sidebar)',
                    height: `${(val / maxActivity) * 90}%`,
                    minHeight: '4px', transition: 'height 0.3s',
                  }} />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{DAYS[i]}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Priority breakdown */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '24px' }}>
            Розподіл по пріоритету
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { label: 'Високий', color: 'var(--danger)', done: highTasks.filter(t => t.status === 'done').length, total: highTasks.length },
              { label: 'Середній', color: 'var(--warning)', done: mediumTasks.filter(t => t.status === 'done').length, total: mediumTasks.length },
              { label: 'Низький', color: 'var(--success)', done: lowTasks.filter(t => t.status === 'done').length, total: lowTasks.length },
            ].map((item, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</span>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{item.done}/{item.total}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--bg-sidebar)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: item.total > 0 ? `${(item.done / item.total) * 100}%` : '0%',
                    backgroundColor: item.color,
                    borderRadius: 'var(--radius-full)',
                    transition: 'width 0.3s'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Completion rate */}
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '24px' }}>
            Відсоток виконання
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '12px', padding: '16px 0' }}>
            <div style={{ position: 'relative', width: '120px', height: '120px' }}>
              <svg width="120" height="120" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg-sidebar)" strokeWidth="12" />
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--accent)" strokeWidth="12"
                  strokeDasharray={`${2 * Math.PI * 50}`}
                  strokeDashoffset={`${2 * Math.PI * 50 * (1 - completionRate / 100)}`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  style={{ transition: 'stroke-dashoffset 0.5s' }}
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{completionRate}%</span>
              </div>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center' }}>
              {doneTasks.length} з {tasks.length} задач виконано
            </p>
          </div>
        </div>

        {/* AI insight */}
        <div className="card" style={{ padding: '24px', backgroundColor: 'var(--accent-light)', border: '1px solid #C7D2FE' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--accent)', marginBottom: '16px' }}>
            🤖 AI-інсайт
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '22px', marginBottom: '16px' }}>
            {tasks.length === 0
              ? 'Додай перші задачі щоб отримати персоналізований аналіз своєї продуктивності та рекомендації від AI.'
              : completionRate >= 70
              ? `Чудова робота! Ти виконав ${completionRate}% задач. ${overdueTasks.length > 0 ? `Зверни увагу на ${overdueTasks.length} прострочених задач.` : 'Так тримати!'}`
              : completionRate >= 30
              ? `Ти на правильному шляху! Виконано ${doneTasks.length} з ${tasks.length} задач. ${overdueTasks.length > 0 ? `Є ${overdueTasks.length} прострочених задач — варто їх вирішити першочергово.` : ''}`
              : `Є куди рости! Спробуй починати день з найважливіших задач. Зараз виконано лише ${completionRate}% задач.`
            }
          </p>
          <Link href="/dashboard/ai">
            <button className="btn-primary" style={{ width: '100%' }}>
              Отримати AI-аналіз →
            </button>
          </Link>
        </div>

      </div>
    </div>
  )
}