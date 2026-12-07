import Button from '../common/Button.jsx'

// Menjelaskan kondisi saat daftar atau informasi belum tersedia.
export function EmptyState({
  title = 'Belum ada data',
  description = 'Data akan tampil di sini setelah tersedia.',
  action,
}) {
  return (
    <div className="state">
      <span className="state-line" aria-hidden="true" />
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  )
}
// Menampilkan masalah pengambilan data beserta tindakan opsional untuk mencoba kembali.
export function ErrorState({
  title = 'Data belum dapat dimuat',
  message = 'Terjadi kendala. Silakan coba lagi.',
  onRetry,
}) {
  return (
    <div className="state state--error" role="alert">
      <span className="eyebrow">Terjadi kendala</span>
      <h2>{title}</h2>
      <p>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  )
}
// Mengumumkan pesan status kepada pengguna dan pembaca layar.
export function StatusMessage({ children }) {
  return (
    <p className="status-message" role="status">
      {children}
    </p>
  )
}
