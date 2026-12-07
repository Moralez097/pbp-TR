import { config } from '../app/config.js'
import { useAuth } from '../auth/useAuth.js'
import { Link } from 'react-router-dom'
import { academicModules, masterModules, portals } from '../app/navigation.js'
import PageHeader from '../components/common/PageHeader.jsx'
import Icon from '../components/common/Icon.jsx'

// Menyusun beranda dan pintasan modul berdasarkan portal yang sedang aktif.
export default function HomePage({ portal }) {
  const { user } = useAuth()
  const current = portals[portal]
  const isAdmin = portal === 'admin'
  const items = isAdmin ? masterModules : current.modules
  return (
    <>
      <PageHeader
        eyebrow={`Beranda / ${current.label}`}
        title={current.title}
        description={
          isAdmin
            ? 'Kelola fondasi data dan proses perkuliahan dalam satu ruang kerja.'
            : 'Akses informasi dan kegiatan perkuliahan melalui menu berikut.'
        }
      />
      <div className="overview-layout">
        <section className="module-directory" aria-labelledby="directory-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{isAdmin ? '01 / Fondasi akademik' : 'Ruang akademik'}</p>
              <h2 id="directory-title">{isAdmin ? 'Data master' : 'Menu perkuliahan'}</h2>
            </div>
            <span className="small-label">{items.length} modul</span>
          </div>
          <p className="section-description">
            {isAdmin
              ? 'Mulai dari data induk, lalu hubungkan mahasiswa, pengampu, dan kelas.'
              : 'Pilih modul untuk melihat ruang informasi yang tersedia.'}
          </p>
          <div className="directory-grid">
            {items.map((item, index) => (
              <Link className="directory-item" to={item.path} key={item.path}>
                <span className="item-number">{String(index + 1).padStart(2, '0')}</span>
                <span>
                  <strong>{item.title}</strong>
                  <span className="item-description">{item.description}</span>
                </span>
                <Icon name="arrow" />
              </Link>
            ))}
          </div>
          {config.useMock && <div className="section-note">
            <span className="note-rule" aria-hidden="true" />
            <p>
              Data akademik belum terhubung. Halaman modul saat ini menampilkan kerangka informasi.
            </p>
          </div>}
        </section>
        <aside className="context-panel" aria-label="Informasi ruang kerja">
          <p className="eyebrow">Ruang kerja</p>
          <h2>
            Terhubung dalam <br />
            satu alur.
          </h2>
          <p className="context-intro">
            Data master menjadi dasar pencatatan studi, tugas, dan hasil perkuliahan.
          </p>
          <ol className="workflow">
            <li>
              <span>01</span>
              <div>
                <strong>Siapkan data</strong>
                <p>Fakultas, program studi, dan identitas akademik.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>Susun perkuliahan</strong>
                <p>Periode, mata kuliah, dan jadwal kelas.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>Catat proses studi</strong>
                <p>KST, penugasan, dan nilai mahasiswa.</p>
              </div>
            </li>
          </ol>
          <div className="context-foot">
            <p className="small-label">{portal === 'mahasiswa' ? 'Identitas mahasiswa' : 'Semester aktif'}</p>
            <strong>{portal === 'mahasiswa' ? user.name : user.period?.year ?? 'Belum tersedia'}</strong>
            {portal === 'mahasiswa' && <p>{[user.identifier, user.program, user.period && user.period.year + ' / ' + user.period.term].filter(Boolean).join(' · ')}</p>}
          </div>
        </aside>
      </div>
      {isAdmin && (
        <section className="academic-section" aria-labelledby="academic-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">02 / Proses perkuliahan</p>
              <h2 id="academic-title">Administrasi studi</h2>
            </div>
          </div>
          <div className="academic-links">
            {academicModules.map((item, index) => (
              <Link to={item.path} key={item.path}>
                <span className="small-label">0{index + 1}</span>
                <strong>
                  {item.title}
                  <Icon name="arrow" />
                </strong>
                <p>{item.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
