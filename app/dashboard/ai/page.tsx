'use client'

import { useState, useRef, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { useRouter } from 'next/navigation'

interface Message {
  role: 'user' | 'assistant'
  content: string
  type?: 'text' | 'confirm-tasks'
  tasks?: GeneratedTask[]
  projectName?: string
}

interface GeneratedTask {
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  due_date: string
}

type FlowStep = 'idle' | 'waiting-project-name' | 'waiting-project-details' | 'waiting-deadline' | 'waiting-hours' | 'waiting-priority' | 'generating' | 'done'

const formatText = (text: string) => {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>')
}

export default function AIChatPage() {
  const { tasks, projects, addTask, addProject } = useApp()
  const router = useRouter()

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Привіт! Я твій AI-асистент для планування. 🤖

Я можу:
- Розбити велику задачу на підзадачі і створити проект
- Проаналізувати твої задачі та дати поради
- Допомогти розставити пріоритети

Напиши задачу яку хочеш розбити, або просто запитай мене про що завгодно!`,
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [flowStep, setFlowStep] = useState<FlowStep>('idle')
  const [flowData, setFlowData] = useState({
    taskTitle: '',
    projectDetails: '',
    deadline: '',
    hoursPerDay: '',
    priority: '',
  })

  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const context = {
    totalTasks: tasks.length,
    doneTasks: tasks.filter(t => t.status === 'done').length,
    overdueTasks: tasks.filter(t => t.due_date && t.status !== 'done' && new Date(t.due_date) < new Date()).length,
    completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) : 0,
    highPriorityTasks: tasks.filter(t => t.priority === 'high' && t.status !== 'done').length,
    projects: projects.map(p => p.name).join(', ') || 'немає',
  }

  const addMessage = (msg: Message) => setMessages(prev => [...prev, msg])

  const handleBreakdownFlow = async (userInput: string): Promise<boolean> => {
    const isBreakdownIntent =
      flowStep === 'idle' && (
        userInput.toLowerCase().includes('розбий') ||
        userInput.toLowerCase().includes('розбити') ||
        userInput.toLowerCase().includes('підзадач') ||
        userInput.toLowerCase().includes('проект') ||
        userInput.toLowerCase().includes('створи')
      )

    if (isBreakdownIntent) {
      addMessage({ role: 'user', content: userInput })
      setFlowStep('waiting-project-name')
      addMessage({
        role: 'assistant',
        content: `Чудово, створимо проект! 🎯\n\nКрок 1/4 — Як називається твій проект?\n\nНаприклад: "Редизайн сайту", "Підготовка до іспиту", "Запуск продукту"`
      })
      return true
    }

    if (flowStep === 'waiting-project-name') {
      setFlowData(prev => ({ ...prev, taskTitle: userInput }))
      setFlowStep('waiting-project-details')
      addMessage({ role: 'user', content: userInput })
      addMessage({
        role: 'assistant',
        content: `Проект "${userInput}" — звучить цікаво! ✨\n\nКрок 2/4 — Опиши детальніше що потрібно зробити в цьому проекті?\n\nЩо конкретно має бути виконано? Які є ключові завдання або етапи?`
      })
      return true
    }

    if (flowStep === 'waiting-project-details') {
      setFlowData(prev => ({ ...prev, projectDetails: userInput }))
      setFlowStep('waiting-deadline')
      addMessage({ role: 'user', content: userInput })
      addMessage({
        role: 'assistant',
        content: `Зрозуміло, записав! 📝\n\nКрок 3/4 — До якого числа потрібно завершити проект?\n\nВкажи дедлайн у форматі: ДД.ММ.РРРР\nНаприклад: 15.06.2026`
      })
      return true
    }

    if (flowStep === 'waiting-deadline') {
      const dateMatch = userInput.match(/(\d{2})\.(\d{2})\.(\d{4})/)
      if (!dateMatch) {
        addMessage({ role: 'user', content: userInput })
        addMessage({ role: 'assistant', content: 'Будь ласка, вкажи дату у форматі ДД.ММ.РРРР, наприклад: 15.06.2026' })
        return true
      }
      const deadline = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`
      setFlowData(prev => ({ ...prev, deadline }))
      setFlowStep('waiting-hours')
      addMessage({ role: 'user', content: userInput })
      addMessage({
        role: 'assistant',
        content: `Дедлайн: ${userInput} ✅\n\nКрок 4/4 — Скільки годин на день ти готовий витрачати на цей проект?\n\nНаприклад: 2 або 4`
      })
      return true
    }

    if (flowStep === 'waiting-hours') {
      const hours = parseInt(userInput)
      if (isNaN(hours) || hours < 1 || hours > 24) {
        addMessage({ role: 'user', content: userInput })
        addMessage({ role: 'assistant', content: 'Вкажи кількість годин числом від 1 до 24' })
        return true
      }
      setFlowData(prev => ({ ...prev, hoursPerDay: userInput }))
      setFlowStep('waiting-priority')
      addMessage({ role: 'user', content: userInput })
      addMessage({
        role: 'assistant',
        content: `${hours} год/день — зрозуміло! ✅\n\nОстаннє питання — який пріоритет цього проекту?\n\nОбери: високий, середній або низький`
      })
      return true
    }

    if (flowStep === 'waiting-priority') {
      const priorityMap: Record<string, string> = {
        'високий': 'high', 'high': 'high',
        'середній': 'medium', 'medium': 'medium',
        'низький': 'low', 'low': 'low',
      }
      const priority = priorityMap[userInput.toLowerCase().trim()]
      if (!priority) {
        addMessage({ role: 'user', content: userInput })
        addMessage({ role: 'assistant', content: 'Вкажи: високий, середній або низький' })
        return true
      }
      const updatedData = { ...flowData, priority }
      setFlowData(updatedData)
      setFlowStep('generating')
      addMessage({ role: 'user', content: userInput })
      addMessage({ role: 'assistant', content: 'Генерую підзадачі на основі твоїх даних... ⏳' })
      await generateTasks(updatedData)
      return true
    }

    return false
  }

  const generateTasks = async (data: typeof flowData) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{
            role: 'user',
            content: `Розбий проект на підзадачі.

Назва проекту: ${data.taskTitle}
Деталі: ${data.projectDetails}
Дедлайн: ${data.deadline}
Годин на день: ${data.hoursPerDay}
Пріоритет: ${data.priority}

Поверни ТІЛЬКИ валідний JSON масив без будь-якого тексту до або після:
[
  {
    "title": "Назва підзадачі",
    "description": "Короткий опис що конкретно треба зробити",
    "priority": "high|medium|low",
    "due_date": "YYYY-MM-DD"
  }
]

Створи 4-6 конкретних підзадач базуючись на деталях проекту. Розподіли дедлайни рівномірно між сьогодні та ${data.deadline}.`
          }],
          context,
        }),
      })
      const result = await response.json()
      const jsonMatch = result.content.match(/\[[\s\S]*\]/)
      if (!jsonMatch) throw new Error('Invalid JSON')
      const generatedTasks: GeneratedTask[] = JSON.parse(jsonMatch[0])

      setMessages(prev => {
        const newMessages = [...prev]
        newMessages[newMessages.length - 1] = {
          role: 'assistant',
          content: `Я розбив "${data.taskTitle}" на ${generatedTasks.length} підзадач! 🎉\n\nПерегляньте підзадачі і підтвердіть створення проекту:`,
          type: 'confirm-tasks',
          tasks: generatedTasks,
          projectName: data.taskTitle,
        }
        return newMessages
      })
      setFlowStep('done')
    } catch {
      addMessage({ role: 'assistant', content: 'Помилка при генерації. Спробуй ще раз.' })
      setFlowStep('idle')
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirmProject = (confirmedTasks: GeneratedTask[], projectName: string) => {
    const COLORS = ['#6366F1', '#EC4899', '#F59E0B', '#22C55E', '#3B82F6']
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)]
    const projectId = `project_${Date.now()}_${Math.random().toString(36).slice(2)}`

    addProject({
      name: projectName,
      description: flowData.projectDetails,
      color: randomColor,
      emoji: '🚀',
      id: projectId,
    } as any)

    confirmedTasks.forEach((task, index) => {
      setTimeout(() => {
        addTask({
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: 'todo',
          due_date: task.due_date,
          project_id: projectId,
        })
      }, index * 10)
    })

    addMessage({
      role: 'assistant',
      content: `Проект "${projectName}" створено з ${confirmedTasks.length} підзадачами! ✅\n\nПереходжу до розділу Проекти...`
    })

    setFlowStep('idle')
    setFlowData({ taskTitle: '', projectDetails: '', deadline: '', hoursPerDay: '', priority: '' })
    setTimeout(() => router.push('/dashboard/projects'), 1500)
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return
    const userInput = input.trim()
    setInput('')

    if (flowStep !== 'idle') {
      await handleBreakdownFlow(userInput)
      return
    }

    const isBreakdown =
      userInput.toLowerCase().includes('розбий') ||
      userInput.toLowerCase().includes('розбити') ||
      userInput.toLowerCase().includes('підзадач') ||
      userInput.toLowerCase().includes('проект') ||
      userInput.toLowerCase().includes('створи')

    if (isBreakdown) {
      await handleBreakdownFlow(userInput)
      return
    }

    addMessage({ role: 'user', content: userInput })
    setIsLoading(true)

    try {
      const apiMessages = [...messages, { role: 'user' as const, content: userInput }]
        .filter(m => m.type !== 'confirm-tasks')
        .map(m => ({ role: m.role, content: m.content }))

      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, context }),
      })
      const data = await response.json()
      addMessage({ role: 'assistant', content: data.content })
    } catch {
      addMessage({ role: 'assistant', content: 'Вибач, сталась помилка. Спробуй ще раз.' })
    } finally {
      setIsLoading(false)
    }
  }

  const quickPrompts = [
    '🎯 Створити новий проект',
    '📊 Проаналізуй мої задачі',
    '⚡ Що зробити першочергово?',
    '💡 Поради з продуктивності',
  ]

  const placeholders: Record<FlowStep, string> = {
    idle: 'Напиши повідомлення або задачу для розбивки...',
    'waiting-project-name': 'Введи назву проекту...',
    'waiting-project-details': 'Опиши що потрібно зробити...',
    'waiting-deadline': 'Введи дедлайн: ДД.ММ.РРРР',
    'waiting-hours': 'Скільки годин на день?',
    'waiting-priority': 'високий / середній / низький',
    generating: 'Генерую...',
    done: 'Напиши повідомлення...',
  }

  return (
    <div style={{ maxWidth: '800px', height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>

      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>AI-асистент</h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Персоналізована допомога з плануванням</p>
      </div>

      <div className="card" style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '16px' }}>
        {messages.map((msg, i) => (
          <div key={i}>
            <div style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '80%',
                padding: '12px 16px',
                borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                backgroundColor: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-sidebar)',
                color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                fontSize: '14px',
                lineHeight: '22px',
              }}
                dangerouslySetInnerHTML={{ __html: formatText(msg.content) }}
              />
            </div>

            {msg.type === 'confirm-tasks' && msg.tasks && msg.projectName && (
              <div className="card" style={{ marginTop: '12px', padding: '20px', border: '2px solid var(--accent)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '20px' }}>🚀</span>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{msg.projectName}</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {msg.tasks.map((task, ti) => (
                    <div key={ti} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 14px', backgroundColor: 'var(--bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '16px', flexShrink: 0 }}>
                        {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'}
                      </span>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>{task.title}</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>{task.description}</p>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          📅 {new Date(task.due_date).toLocaleDateString('uk-UA')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn-primary" style={{ flex: 1 }}
                    onClick={() => handleConfirmProject(msg.tasks!, msg.projectName!)}>
                    Створити проект з {msg.tasks.length} задачами ✅
                  </button>
                  <button className="btn-secondary"
                    onClick={() => {
                      setFlowStep('idle')
                      addMessage({ role: 'assistant', content: 'Окей, скасовано. Чим ще можу допомогти?' })
                    }}>
                    Скасувати
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ padding: '12px 16px', borderRadius: '14px 14px 14px 4px', backgroundColor: 'var(--bg-sidebar)', display: 'flex', gap: '4px', alignItems: 'center' }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: '6px', height: '6px', borderRadius: '50%',
                  backgroundColor: 'var(--text-muted)',
                  animation: `bounce 1s ease-in-out ${i * 0.2}s infinite`
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length === 1 && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {quickPrompts.map((prompt, i) => (
            <button key={i}
              onClick={() => setInput(prompt.replace(/^[^\s]+\s/, ''))}
              className="btn-secondary"
              style={{ height: '32px', padding: '0 14px', fontSize: '12px' }}>
              {prompt}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          className="input"
          placeholder={placeholders[flowStep]}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          disabled={isLoading}
        />
        <button
          className="btn-primary"
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          style={{ flexShrink: 0, width: '44px', padding: 0 }}>
          →
        </button>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  )
}