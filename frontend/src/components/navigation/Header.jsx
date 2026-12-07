import { memo } from 'react'
import { useAuth } from '../../auth/useAuth.js'
import { portals } from '../../app/navigation.js'
import { formatToday } from '../../utils/format.js'
import Icon from '../common/Icon.jsx'
import { useCurrentDate } from '../../hooks/useCurrentDate.js'

// Menampilkan informasi portal, tanggal, dan kontrol sesi di bagian atas halaman.
export default memo(function Header({ portal, onOpenMenu, menuButtonRef, menuOpen }) {
  const today = useCurrentDate()
  const { user, logout, busy } = useAuth()
  return (
    <header className="app-header">
      <div className="utility-bar">
        <button
          ref={menuButtonRef}
          className="menu-toggle"
          onClick={onOpenMenu}
          aria-label="Buka navigasi"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          <Icon name="menu" />
        </button>
        <time
          dateTime={new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(today)}
        >
          {formatToday(today)}
        </time>
        <button className="logout-action" type="button" onClick={logout} disabled={busy}>
          {busy ? 'Mengakhiri sesi…' : 'Logout'}
        </button>
      </div>
      <div className="identity-bar">
        <div>
          <p className="identity-kicker">Sistem Informasi Akademik</p>
          <p className="identity-title">Portal {portals[portal].label}</p>
          <p className="identity-note">
            {[user.identifier, user.name].filter(Boolean).join(' · ')}
          </p>
          {(user.faculty || user.program) && (
            <p className="identity-note">
              {[user.faculty, user.program].filter(Boolean).join(' · ')}
            </p>
          )}
          {user.creditLimit != null && (
            <p className="identity-note">Beban SKS maksimal: {user.creditLimit}</p>
          )}
        </div>
        <div className="period-label">
          <span>Periode kuliah</span>
          <strong>
            {user.period ? `Semester ${user.period.term} · ${user.period.year}` : 'Belum tersedia'}
          </strong>
        </div>
      </div>
    </header>
  )
})
