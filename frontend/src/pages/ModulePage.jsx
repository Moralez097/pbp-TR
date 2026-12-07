import PageHeader from '../components/common/PageHeader.jsx'
import { EmptyState } from '../components/feedback/States.jsx'

// Menampilkan tampilan sementara untuk modul yang belum dihubungkan dalam mode pratinjau.
export default function ModulePage({ module }) {
  return (
    <>
      <PageHeader eyebrow={module.group} title={module.title} description={module.description} />
      <section className="content-panel">
        <div className="panel-toolbar">
          <h2>Ruang informasi</h2>
          <span className="small-label">Belum terhubung</span>
        </div>
        <EmptyState
          title="Modul belum tersedia"
          description="Navigasi dan tampilan dasar sudah disiapkan. Data serta tindakan pengelolaan akan tersedia pada tahap pengembangan modul ini."
        />
      </section>
      <p className="page-footnote">Tidak ada data yang dimuat atau diubah pada pratinjau ini.</p>
    </>
  )
}
