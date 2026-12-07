import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import { portals } from '../../app/navigation.js'

// Membuat tautan navigasi dari daftar modul yang tersedia bagi peran pengguna.
export default memo(function Sidebar({ portal, onNavigate }) {
  const current = portals[portal]
  const groups = [...new Set(current.modules.map((item) => item.group))]
  return (
    <div className="sidebar-content">
      <NavLink
        className="brand"
        to={current.home}
        onClick={onNavigate}
        aria-label="SIAKAD, beranda"
      >
        <strong>SIAKAD</strong>
      </NavLink>
      <div className="sidebar-portal">Portal {current.label}</div>
      <nav aria-label={`Navigasi ${current.label}`}>
        <NavLink end to={current.home} className="nav-link" onClick={onNavigate}>
          <span aria-hidden="true">›</span>Beranda
        </NavLink>
        {groups.map((group) => (
          <div className="nav-group" key={group}>
            <p>{group}</p>
            {current.modules
              .filter((item) => item.group === group)
              .map((item) => (
                <NavLink
                  end
                  to={item.path}
                  key={item.path}
                  className="nav-link"
                  onClick={onNavigate}
                >
                  <span aria-hidden="true">›</span>
                  {item.title}
                </NavLink>
              ))}
          </div>
        ))}
        <div className="nav-group">
          <p>Informasi</p>
          {
            <NavLink to="/ganti-password" className="nav-link" onClick={onNavigate}>
              <span aria-hidden="true">›</span>Ganti Password
            </NavLink>
          }
        </div>
      </nav>
      <div className="sidebar-foot">
        <span className="small-label">Sistem Informasi Akademik</span>
        <p>
          Proyek Pemrograman
          <br />
          Berorientasi Platform
        </p>
      </div>
    </div>
  )
})
