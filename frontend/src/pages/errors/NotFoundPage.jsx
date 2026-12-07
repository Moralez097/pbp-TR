import { Link } from 'react-router-dom'
import PageHeader from '../../components/common/PageHeader.jsx'

// Menampilkan pesan ketika URL tidak cocok dengan rute aplikasi.
export default function NotFoundPage() {
  return (
    <div className="not-found">
      <PageHeader
        eyebrow="404 / Halaman tidak ditemukan"
        title="Halaman ini tidak tersedia"
        description="Periksa kembali alamat atau pilih menu pada navigasi."
      />
      <Link className="button button--primary" to="/admin">
        Ke beranda administrasi
      </Link>
    </div>
  )
}
