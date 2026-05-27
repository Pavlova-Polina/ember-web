'use client'

import { useUser, useClerk } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Theme = 'light' | 'dark' | 'system'
type Language = 'uk' | 'en'

export default function SettingsPage() {
  const { user } = useClerk()
  const { signOut } = useClerk()
  const router = useRouter()

  const [theme, setTheme] = useState<Theme>('light')
  const [language, setLanguage] = useState<Language>('uk')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteInput, setDeleteInput] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [firstName, setFirstName] = useState(user?.firstName ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleSaveProfile = async () => {
    if (!user) return
    setIsSaving(true)
    try {
      await user.update({ firstName })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 2000)
    } catch {
      console.error('Failed to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.replace('/')
  }

  const handleDeleteAccount = async () => {
    if (deleteInput !== 'ВИДАЛИТИ') return
    setIsDeleting(true)
    try {
      await user?.delete()
      router.replace('/')
    } catch {
      console.error('Failed to delete account')
    } finally {
      setIsDeleting(false)
    }
  }

  const sections = [
    { id: 'profile', label: 'Профіль', icon: '👤' },
    { id: 'appearance', label: 'Зовнішній вигляд', icon: '🎨' },
    { id: 'language', label: 'Мова', icon: '🌐' },
    { id: 'account', label: 'Акаунт', icon: '⚙️' },
  ]

  const [activeSection, setActiveSection] = useState('profile')

  return (
    <div style={{ maxWidth: '800px' }}>

      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>Налаштування</h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Керуй своїм акаунтом та перевагами</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '24px' }}>

        {/* Sidebar */}
        <div className="card" style={{ padding: '8px', height: 'fit-content' }}>
          {sections.map(s => (
            <button key={s.id} onClick={() => setActiveSection(s.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: 'none',
                cursor: 'pointer', fontSize: '14px', fontFamily: 'Inter, sans-serif',
                fontWeight: activeSection === s.id ? 600 : 400,
                backgroundColor: activeSection === s.id ? 'var(--accent-light)' : 'transparent',
                color: activeSection === s.id ? 'var(--accent)' : 'var(--text-secondary)',
                textAlign: 'left', transition: 'all 0.15s',
              }}>
              <span>{s.icon}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="card" style={{ padding: '28px' }}>

          {/* Profile */}
          {activeSection === 'profile' && (
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '24px' }}>Профіль</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
                <div style={{
                  width: '64px', height: '64px', borderRadius: '50%',
                  backgroundColor: 'var(--accent)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '24px', fontWeight: 700, color: '#fff'
                }}>
                  {firstName?.[0]?.toUpperCase() ?? '?'}
                </div>
                <div>
                  <p style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{firstName || 'Без імені'}</p>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{user?.emailAddresses?.[0]?.emailAddress}</p>
                </div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label className="input-label">ІМ'Я</label>
                <input className="input" value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  placeholder="Твоє ім'я" />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label className="input-label">ЕЛЕКТРОННА ПОШТА</label>
                <input className="input" value={user?.emailAddresses?.[0]?.emailAddress ?? ''} disabled
                  style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Пошту не можна змінити</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button className="btn-primary" onClick={handleSaveProfile} disabled={isSaving}>
                  {isSaving ? 'Збереження...' : 'Зберегти зміни'}
                </button>
                {saveSuccess && <span style={{ fontSize: '13px', color: 'var(--success)', fontWeight: 500 }}>✓ Збережено!</span>}
              </div>
            </div>
          )}

          {/* Appearance */}
          {activeSection === 'appearance' && (
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '24px' }}>Зовнішній вигляд</h2>
              <label className="input-label">ТЕМА</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '8px' }}>
                {[
                  { value: 'light', label: 'Світла', icon: '☀️', preview: '#FAFAFA' },
                  { value: 'dark', label: 'Темна', icon: '🌙', preview: '#1A1A1A' },
                  { value: 'system', label: 'Системна', icon: '💻', preview: 'linear-gradient(135deg, #FAFAFA 50%, #1A1A1A 50%)' },
                ].map(t => (
                  <button key={t.value} onClick={() => setTheme(t.value as Theme)}
                    style={{
                      padding: '16px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                      border: `2px solid ${theme === t.value ? 'var(--accent)' : 'var(--border)'}`,
                      backgroundColor: theme === t.value ? 'var(--accent-light)' : 'transparent',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                      transition: 'all 0.15s',
                    }}>
                    <div style={{ width: '48px', height: '32px', borderRadius: '6px', background: t.preview, border: '1px solid var(--border)' }} />
                    <span style={{ fontSize: '16px' }}>{t.icon}</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: theme === t.value ? 'var(--accent)' : 'var(--text-secondary)', fontFamily: 'Inter' }}>{t.label}</span>
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '16px' }}>
                Темна тема буде доступна в наступному оновленні
              </p>
            </div>
          )}

          {/* Language */}
          {activeSection === 'language' && (
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '24px' }}>Мова інтерфейсу</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { value: 'uk', label: 'Українська', flag: '🇺🇦' },
                  { value: 'en', label: 'English', flag: '🇬🇧' },
                ].map(lang => (
                  <button key={lang.value} onClick={() => setLanguage(lang.value as Language)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '14px',
                      padding: '14px 16px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                      border: `2px solid ${language === lang.value ? 'var(--accent)' : 'var(--border)'}`,
                      backgroundColor: language === lang.value ? 'var(--accent-light)' : 'transparent',
                      transition: 'all 0.15s', textAlign: 'left',
                    }}>
                    <span style={{ fontSize: '24px' }}>{lang.flag}</span>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: language === lang.value ? 'var(--accent)' : 'var(--text-primary)', fontFamily: 'Inter' }}>{lang.label}</p>
                    </div>
                    {language === lang.value && (
                      <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontSize: '16px' }}>✓</span>
                    )}
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '16px' }}>
                Англійська мова буде доступна в наступному оновленні
              </p>
            </div>
          )}

          {/* Account */}
          {activeSection === 'account' && (
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '24px' }}>Акаунт</h2>

              {/* Sign out */}
              <div style={{ padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Вийти з акаунту</p>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Ти будеш перенаправлений на головну сторінку</p>
                  </div>
                  <button className="btn-secondary" onClick={handleSignOut}>
                    Вийти
                  </button>
                </div>
              </div>

              {/* Delete account */}
              <div style={{ padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)', backgroundColor: '#FFF5F5' }}>
                <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--danger)', marginBottom: '4px' }}>Небезпечна зона</p>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Видалення акаунту — незворотна дія. Всі твої дані будуть видалені назавжди.
                </p>
                {!showDeleteConfirm ? (
                  <button onClick={() => setShowDeleteConfirm(true)}
                    style={{ padding: '8px 16px', backgroundColor: 'transparent', color: 'var(--danger)', border: '1.5px solid var(--danger)', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter' }}>
                    Видалити акаунт
                  </button>
                ) : (
                  <div>
                    <p style={{ fontSize: '13px', color: 'var(--text-primary)', marginBottom: '10px', fontWeight: 500 }}>
                      Введи ВИДАЛИТИ для підтвердження:
                    </p>
                    <input className="input" value={deleteInput}
                      onChange={e => setDeleteInput(e.target.value)}
                      placeholder="ВИДАЛИТИ"
                      style={{ marginBottom: '12px', borderColor: 'var(--danger)' }} />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={handleDeleteAccount}
                        disabled={deleteInput !== 'ВИДАЛИТИ' || isDeleting}
                        style={{
                          padding: '8px 16px', backgroundColor: deleteInput === 'ВИДАЛИТИ' ? 'var(--danger)' : 'var(--text-muted)',
                          color: '#fff', border: 'none', borderRadius: 'var(--radius-md)',
                          fontSize: '13px', fontWeight: 600, cursor: deleteInput === 'ВИДАЛИТИ' ? 'pointer' : 'not-allowed',
                          fontFamily: 'Inter', opacity: isDeleting ? 0.6 : 1
                        }}>
                        {isDeleting ? 'Видалення...' : 'Підтвердити'}
                      </button>
                      <button onClick={() => { setShowDeleteConfirm(false); setDeleteInput('') }} className="btn-secondary">
                        Скасувати
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}