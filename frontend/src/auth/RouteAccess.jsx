import { Navigate, Outlet, Link } from 'react-router-dom'
import { portals } from '../app/navigation.js'
import PageHeader from '../components/common/PageHeader.jsx'
import { useAuth } from './useAuth.js'

// Mengarahkan pengunjung yang belum masuk ke halaman login.
export function RequireSession() {
  const { user } = useAuth()
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

// Mengalihkan pengguna yang sudah masuk ke beranda sesuai perannya.
export function GuestOnly() {
  const { user } = useAuth()
  return user ? <Navigate to={portals[user.role].home} replace /> : <Outlet />
}

// Membuka children hanya untuk role yang sesuai dan menangani akses lintas portal.
export function RolePage({ role, children, redirectHome = false }) {
  const { user } = useAuth()
  if (user.role === role) return children
  const home = portals[user.role].home
  if (redirectHome) return <Navigate to={home} replace />
  return (
    <>
      <PageHeader
        eyebrow="403 / Akses ditolak"
        title="Akses ditolak"
        description="Halaman ini tidak tersedia untuk peran akun Anda."
      />
      <Link className="button button--primary" to={home}>
        Kembali ke beranda
      </Link>
    </>
  )
}
