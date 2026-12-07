import { useEffect, useRef } from 'react'
import { Link, Outlet } from 'react-router-dom'

// Menampilkan kerangka halaman publik seperti login dan menyelaraskan judul tab.
export default function AuthLayout() {
  const main = useRef(null)
  // Menyetel judul tab browser ketika layout autentikasi ditampilkan.
  useEffect(() => {
    document.title = 'Login · SIAKAD'
    main.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [])
  return (
    <div className="auth-shell">
      <header>
        <Link to="/login" className="brand">
          <strong>SIAKAD</strong>
        </Link>
      </header>
      <main id="main-content" ref={main}>
        <Outlet />
      </main>
      <footer>Sistem Informasi Akademik · PBP 2026</footer>
    </div>
  )
}
