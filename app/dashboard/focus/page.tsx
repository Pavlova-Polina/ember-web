'use client'

import { useState, useEffect, useRef } from 'react'
import { useApp } from '../../context/AppContext'
import { useRouter } from 'next/navigation'
import type { Task } from '../../context/AppContext'

export default function FocusPage() {
  const { tasks, updateTask } = useApp()
  const router = useRouter()

  const activeTasks = tasks.filter(t => t.status !== 'done')

  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [seconds, setSeconds] = useState(25 * 60)
  const [phase, setPhase] = useState<'focus' | 'break'>('focus')
  const [completed, setCompleted] = useState(false)
  const [notes, setNotes] = useState('')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const focusTime = 25 * 60
  const breakTime = 5 * 60
  const totalSeconds = phase === 'focus' ? focusTime : breakTime
  const progress = ((totalSeconds - seconds) / totalSeconds) * 100
  const circumference = 2 * Math.PI * 120

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!)
            setIsRunning(false)
            if (phase === 'focus') {
              setCompleted(true)
            } else {
              setPhase('focus')
              setSeconds(focusTime)
              setCompleted(true)
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isRunning, phase])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
  }

  const handleReset = () => {
    setIsRunning(false)
    setSeconds(phase === 'focus' ? focusTime : breakTime)
    setCompleted(false)
  }

  const handleComplete = () => {
    if (!selectedTask) return
    updateTask(selectedTask.id, { status: 'done' })
    setSelectedTask(null)
    setIsRunning(false)
    setSeconds(focusTime)
    setPhase('focus')
    setCompleted(false)
    setNotes('')
  }

  const handleSkipToBreak = () => {
    setIsRunning(false)
    setPhase('break')
    setSeconds(breakTime)
    setCompleted(false)
  }

  const handleContinue = () => {
    setIsRunning(false)
    setSeconds(focusTime)
    setPhase('focus')
    setCompleted(true)
  }

  if (!selectedTask) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
            🎯 Фокус-режим
          </h1>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
            Обери одну задачу і зосередься на ній повністю
          </p>
        </div>

        {activeTasks.length === 0 ? (
          <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
            <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>🎉</span>
            <p style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
              Всі задачі виконано!
            </p>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Час відпочити або додати нові задачі
            </p>
            <button className="btn-primary" onClick={() => router.push('/dashboard/tasks?new=true')}>
              + Додати задачу
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px', textAlign: 'center' }}>
              {activeTasks.length} активних задач
            </p>
            {activeTasks.map(task => (
              <button key={task.id} onClick={() => setSelectedTask(task)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  padding: '20px 24px', borderRadius: 'var(--radius-lg)',
                  border: '2px solid var(--border)', backgroundColor: 'var(--bg-card)',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                  boxShadow: 'var(--shadow-sm)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--accent)'
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border)'
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
                }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: 'var(--radius-md)', flexShrink: 0,
                  backgroundColor: task.priority === 'high' ? '#FEE2E2' : task.priority === 'medium' ? '#FFFBEB' : '#F0FDF4',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px'
                }}>
                  {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    {task.title}
                  </p>
                  {task.description && (
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{task.description}</p>
                  )}
                  {task.due_date && (
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      📅 {new Date(task.due_date).toLocaleDateString('uk-UA')}
                    </p>
                  )}
                </div>
                <span style={{ fontSize: '20px', color: 'var(--text-muted)' }}>→</span>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, backgroundColor: '#0F0F0F',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', zIndex: 1000, padding: '24px'
    }}>

      <button onClick={() => { setSelectedTask(null); handleReset() }}
        style={{
          position: 'absolute', top: '24px', left: '24px',
          background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff',
          padding: '8px 16px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
          fontSize: '13px', fontFamily: 'Inter', display: 'flex', alignItems: 'center', gap: '6px'
        }}>
        ← Вийти
      </button>

      <div style={{
        position: 'absolute', top: '24px', right: '24px',
        padding: '6px 14px', borderRadius: 'var(--radius-full)',
        backgroundColor: phase === 'focus' ? 'rgba(99,102,241,0.3)' : 'rgba(34,197,94,0.3)',
        color: phase === 'focus' ? '#A5B4FC' : '#86EFAC',
        fontSize: '12px', fontWeight: 600, letterSpacing: '1px'
      }}>
        {phase === 'focus' ? '🎯 ФОКУС' : '☕ ПЕРЕРВА'}
      </div>

      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '8px', letterSpacing: '1px', textTransform: 'uppercase' }}>
          {phase === 'focus' ? 'Зараз працюєш над' : 'Заслужена перерва після'}
        </p>
        <h2 style={{ fontSize: '28px', fontWeight: 700, color: '#fff', maxWidth: '500px', lineHeight: '36px' }}>
          {selectedTask.title}
        </h2>
      </div>

      <div style={{ position: 'relative', width: '280px', height: '280px', marginBottom: '48px' }}>
        <svg width="280" height="280" viewBox="0 0 280 280" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="140" cy="140" r="120" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
          <circle cx="140" cy="140" r="120" fill="none"
            stroke={phase === 'focus' ? '#6366F1' : '#22C55E'}
            strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (circumference * progress) / 100}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: '56px', fontWeight: 700, color: '#fff', fontFamily: 'Inter', letterSpacing: '-2px' }}>
            {formatTime(seconds)}
          </span>
          <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
            {phase === 'focus' ? 'залишилось' : 'перерва'}
          </span>
        </div>
      </div>

      {completed ? (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <p style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>
            🎉 Час вийшов!
          </p>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.6)' }}>Задачу виконано?</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button onClick={handleComplete}
              style={{ padding: '12px 28px', backgroundColor: '#22C55E', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '15px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter' }}>
              ✅ Так, виконано!
            </button>
            <button onClick={handleSkipToBreak}
              style={{ padding: '12px 28px', backgroundColor: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '15px', cursor: 'pointer', fontFamily: 'Inter' }}>
              ☕ Взяти перерву
            </button>
            <button onClick={() => { setCompleted(false); setIsRunning(false); setSeconds(focusTime) }}
              style={{ padding: '12px 28px', backgroundColor: 'rgba(99,102,241,0.3)', color: '#A5B4FC', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '15px', cursor: 'pointer', fontFamily: 'Inter' }}>
              🔄 Ще 25 хвилин
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button onClick={handleReset}
            style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontSize: '18px', cursor: 'pointer' }}>
            ↺
          </button>
          <button onClick={isRunning ? () => setIsRunning(false) : () => setIsRunning(true)}
            style={{
              width: '80px', height: '80px', borderRadius: '50%',
              backgroundColor: phase === 'focus' ? '#6366F1' : '#22C55E',
              border: 'none', color: '#fff', fontSize: '28px', cursor: 'pointer',
              boxShadow: `0 0 32px ${phase === 'focus' ? 'rgba(99,102,241,0.5)' : 'rgba(34,197,94,0.5)'}`,
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
            {isRunning ? '⏸' : '▶'}
          </button>
          <button onClick={phase === 'focus' ? handleSkipToBreak : handleContinue}
            style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontSize: '18px', cursor: 'pointer' }}>
            ⏭
          </button>
        </div>
      )}

      {!completed && (
        <div style={{ position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: '480px', padding: '0 24px' }}>
          <textarea
            placeholder="Нотатки під час роботи..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            style={{
              width: '100%', minHeight: '60px', padding: '12px 16px',
              backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 'var(--radius-md)', fontSize: '13px', fontFamily: 'Inter',
              color: '#fff', outline: 'none', resize: 'none', boxSizing: 'border-box'
            }}
          />
        </div>
      )}
    </div>
  )
}