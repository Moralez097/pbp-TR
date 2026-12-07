import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { ErrorState } from '../../components/feedback/States.jsx'

// Menampilkan umpan balik saat router gagal menyiapkan suatu halaman.
export default function RouteErrorPage() {
  const error = useRouteError()
  return (
    <main className="fatal-error">
      <h1>SIAKAD</h1>
      <ErrorState
        message={
          isRouteErrorResponse(error) && error.status === 404
            ? 'Halaman tidak ditemukan.'
            : 'Halaman mengalami kendala. Muat ulang untuk mencoba kembali.'
        }
        onRetry={() => window.location.reload()}
      />
      <a href="/admin">Kembali ke beranda</a>
    </main>
  )
}
