import Link from 'next/link'

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
      
      {/* Nav */}
      <nav className="landing-nav">
        <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.5px' }}>
          Focus.
        </span>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/sign-in">
            <button className="btn-ghost">Увійти</button>
          </Link>
          <Link href="/sign-in">
            <button className="btn-primary">Почати безкоштовно</button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '120px 48px 80px', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', backgroundColor: 'var(--accent-light)', borderRadius: 'var(--radius-full)', marginBottom: '24px' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent)', display: 'inline-block' }} />
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent)' }}>Планування нового покоління</span>
        </div>
        <h1 style={{ fontSize: '64px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: '72px', marginBottom: '24px', maxWidth: '700px', letterSpacing: '-1px' }}>
          Організуй роботу.<br />
          <span style={{ color: 'var(--accent)' }}>Досягай більше.</span>
        </h1>
        <p style={{ fontSize: '18px', color: 'var(--text-secondary)', lineHeight: '28px', marginBottom: '48px', maxWidth: '480px' }}>
          Простий і потужний інструмент для управління задачами з AI-підтримкою. Фокусуйся на тому що важливо.
        </p>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/sign-in">
            <button className="btn-primary" style={{ height: '48px', padding: '0 32px', fontSize: '15px' }}>
              Спробувати безкоштовно →
            </button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 48px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '36px', fontWeight: 700, color: 'var(--text-primary)', textAlign: 'center', marginBottom: '16px', letterSpacing: '-0.5px' }}>
          Все що потрібно для продуктивності
        </h2>
        <p style={{ fontSize: '16px', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '56px' }}>
          Без зайвого. Тільки те що реально допомагає працювати.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
          {[
            { emoji: '✅', title: 'Задачі та проекти', desc: 'Створюй задачі, групуй їх у проекти, встановлюй пріоритети та дедлайни' },
            { emoji: '🤖', title: 'AI-асистент', desc: 'Розбивай великі задачі на підзадачі, отримуй поради щодо пріоритизації' },
            { emoji: '📊', title: 'Аналітика', desc: 'Відстежуй продуктивність, бачи скільки задач виконано і де є затримки' },
          ].map((f, i) => (
            <div key={i} className="card" style={{ padding: '28px' }}>
              <div style={{ fontSize: '32px', marginBottom: '16px' }}>{f.emoji}</div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '22px' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 48px', textAlign: 'center' }}>
        <div style={{ maxWidth: '560px', margin: '0 auto', padding: '56px', backgroundColor: 'var(--accent)', borderRadius: '20px' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 700, color: '#fff', marginBottom: '16px', letterSpacing: '-0.5px' }}>
            Готовий почати?
          </h2>
          <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.8)', marginBottom: '32px', lineHeight: '24px' }}>
            Безкоштовно. Без кредитної картки. Починай зараз.
          </p>
          <Link href="/sign-in">
            <button style={{ height: '48px', padding: '0 32px', backgroundColor: '#fff', color: 'var(--accent)', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '15px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
              Створити акаунт →
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '24px 48px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>Focus.</span>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>© 2026 Focus. Всі права захищені.</span>
      </footer>

    </div>
  )
}