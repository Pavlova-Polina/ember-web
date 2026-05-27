'use client'

import { useAuth, useUser } from '@clerk/nextjs'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import { AppProvider } from '../context/AppContext'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace('/sign-in')
  }, [isLoaded, isSignedIn, router])

  if (!isLoaded || !isSignedIn) return null

  const navItems = [
    { href: '/dashboard', label: 'Головна', icon: '🏠' },
    { href: '/dashboard/tasks', label: 'Мої задачі', icon: '✅' },
    { href: '/dashboard/projects', label: 'Проекти', icon: '📁' },
    { href: '/dashboard/ai', label: 'AI-асистент', icon: '🤖' },
    { href: '/dashboard/focus', label: 'Фокус-режим', icon: '🎯' },
    { href: '/dashboard/analytics', label: 'Аналітика', icon: '📊' },
  ]

  const initials = user?.firstName
    ? user.firstName[0] + (user.lastName?.[0] ?? '')
    : user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() ?? '?'

  const pageTitle = navItems.find(i => i.href === pathname)?.label ?? 
    (pathname === '/dashboard/settings' ? 'Налаштування' : 'Головна')

  return (
    <AppProvider>
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg)' }}>

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-logo">Focus.</div>

          <button
            onClick={() => router.push('/dashboard/tasks?new=true')}
            className="btn-primary"
            style={{ width: '100%', marginBottom: '8px' }}>
            + Нова задача
          </button>

          <div className="sidebar-section">Меню</div>

          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${pathname === item.href ? 'active' : ''}`}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}

          <div style={{ flex: 1 }} />

          {/* Settings link */}
          <Link
            href="/dashboard/settings"
            className={`sidebar-item ${pathname === '/dashboard/settings' ? 'active' : ''}`}
            style={{ marginBottom: '8px' }}>
            <span>⚙️</span>
            <span>Налаштування</span>
          </Link>

          {/* User */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '8px'
          }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              backgroundColor: 'var(--accent)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: '13px', fontWeight: 600, color: '#fff', flexShrink: 0
            }}>
              {initials}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.firstName ?? user?.emailAddresses?.[0]?.emailAddress}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.emailAddresses?.[0]?.emailAddress}
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div style={{ flex: 1, marginLeft: '240px', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

          {/* Header */}
          <header className="header">
            <h1 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {pageTitle}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button className="btn-ghost" onClick={() => router.push('/dashboard/settings')}>
                ⚙️ Налаштування
              </button>
            </div>
          </header>

          {/* Content */}
          <main style={{ flex: 1, padding: '28px' }}>
            {children}
          </main>

        </div>
      </div>
    </AppProvider>
  )
}