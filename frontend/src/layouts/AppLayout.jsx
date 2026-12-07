import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { config } from '../app/config.js'
import Sidebar from '../components/navigation/Sidebar.jsx'
import Header from '../components/navigation/Header.jsx'
import Icon from '../components/common/Icon.jsx'

// Menyusun header, navigasi, dan konten halaman untuk portal pengguna yang sudah masuk.
export default function AppLayout() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const portal = user.role
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawer = useRef(null)
  const menuButton = useRef(null)
  const main = useRef(null)
  // Menutup panel navigasi yang dipakai pada layar kecil.
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  // Membuka panel navigasi yang dipakai pada layar kecil.
  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  // Menyelaraskan status state dengan dialog navigasi browser.
  useEffect(() => {
    if (drawerOpen && !drawer.current.open) drawer.current.showModal()
    if (!drawerOpen && drawer.current.open) drawer.current.close()
  }, [drawerOpen])
  // Memantau perubahan ukuran layar dan melepas listener saat layout dibongkar.
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    // Menutup panel navigasi saat layar beralih ke ukuran desktop.
    const handleChange = () => {
      if (media.matches) setDrawerOpen(false)
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])
  // Memperbarui judul, fokus, dan posisi gulir setiap kali rute berubah.
  useEffect(() => {
    const heading = main.current?.querySelector('h1')
    document.title = `${heading?.textContent ?? 'SIAKAD'} · SIAKAD`
    heading?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Lewati ke konten
      </a>
      <aside className="desktop-sidebar">
        <Sidebar portal={portal} />
      </aside>
      <dialog
        ref={drawer}
        id="mobile-navigation"
        className="mobile-drawer"
        aria-label="Menu navigasi"
        onCancel={(event) => {
          // Menutup dialog dari state ketika pengguna menekan Escape.
          event.preventDefault()
          closeDrawer()
        }}
        onClick={(event) => {
          // Menutup dialog saat pengguna mengklik area luar panel.
          if (event.target === event.currentTarget) closeDrawer()
        }}
      >
        <div className="drawer-inner">
          <button className="drawer-close" aria-label="Tutup navigasi" onClick={closeDrawer}>
            <Icon name="close" />
          </button>
          <Sidebar portal={portal} onNavigate={closeDrawer} />
        </div>
      </dialog>
      <div className="workspace">
        <Header
          portal={portal}
          onOpenMenu={openDrawer}
          menuButtonRef={menuButton}
          menuOpen={drawerOpen}
        />
        {config.useMock && (
          <div className="preview-bar">
            <p>Mode demonstrasi</p>
          </div>
        )}
        <main id="main-content" ref={main} tabIndex={-1}>
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>
            SIAKAD <span aria-hidden="true">/</span> PBP 2026
          </span>
        </footer>
      </div>
    </div>
  )
}
