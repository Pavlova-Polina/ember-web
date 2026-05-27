'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

export type Priority = 'high' | 'medium' | 'low'
export type Status = 'todo' | 'in_progress' | 'done'

export interface Task {
  id: string
  title: string
  description?: string
  priority: Priority
  status: Status
  due_date?: string
  project_id?: string
  created_at: number
}

export interface Project {
  id: string
  name: string
  description?: string
  color: string
  emoji: string
}

interface AppContextType {
  tasks: Task[]
  projects: Project[]
  addTask: (task: Omit<Task, 'id' | 'created_at'>) => void
  updateTask: (id: string, task: Partial<Task>) => void
  deleteTask: (id: string) => void
  addProject: (project: Omit<Project, 'id'>) => void
  updateProject: (id: string, project: Partial<Project>) => void
  deleteProject: (id: string) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [projects, setProjects] = useState<Project[]>([])

  const addTask = (task: Omit<Task, 'id' | 'created_at'>) => {
    setTasks(prev => [...prev, {
      ...task,
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      created_at: Date.now()
    }])
  }

  const updateTask = (id: string, task: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...task } : t))
  }

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const addProject = (project: Omit<Project, 'id'>) => {
    setProjects(prev => [...prev, {
      ...project,
      id: `project_${Date.now()}_${Math.random().toString(36).slice(2)}`
    }])
  }

  const updateProject = (id: string, project: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...project } : p))
  }

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  return (
    <AppContext.Provider value={{ tasks, projects, addTask, updateTask, deleteTask, addProject, updateProject, deleteProject }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}