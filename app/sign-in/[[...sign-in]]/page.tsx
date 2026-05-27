'use client'

import { SignIn } from '@clerk/nextjs'
import Link from 'next/link'

export default function SignInPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Link href="/" style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.5px', cursor: 'pointer', textDecoration: 'none', marginBottom: '32px' }}>
        Focus.
      </Link>
      <SignIn
        forceRedirectUrl="/dashboard"
        appearance={{
          variables: {
            colorPrimary: '#6366F1',
            colorBackground: '#FFFFFF',
            colorText: '#09090B',
            colorTextSecondary: '#71717A',
            colorInputBackground: '#FAFAFA',
            colorInputText: '#09090B',
            borderRadius: '10px',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
          },
          elements: {
            rootBox: { width: '100%', maxWidth: '400px' },
            card: { boxShadow: '0 4px 16px rgba(0,0,0,0.08)', border: '1px solid #E4E4E7', borderRadius: '14px' },
            formButtonPrimary: { backgroundColor: '#6366F1', borderRadius: '10px', fontSize: '14px', fontWeight: 600 },
            formFieldInput: { borderRadius: '10px', border: '1.5px solid #E4E4E7', backgroundColor: '#FAFAFA' },
            footerActionLink: { color: '#6366F1' },
          }
        }}
      />
    </div>
  )
}