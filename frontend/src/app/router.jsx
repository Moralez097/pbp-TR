import { createBrowserRouter } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'
import HomePage from '../pages/HomePage.jsx'
import ModulePage from '../pages/ModulePage.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import NotFoundPage from '../pages/errors/NotFoundPage.jsx'
import RouteErrorPage from '../pages/errors/RouteErrorPage.jsx'
import { portals, passwordModule } from './navigation.js'
import { GuestOnly, RequireSession, RolePage } from '../auth/RouteAccess.jsx'

import StudentPage from '../pages/student/StudentPage.jsx'
import AcademicPage from '../pages/admin/AcademicPage.jsx'
import AdminBills from '../pages/admin/AdminBills.jsx'
import MasterPage from '../pages/admin/MasterPage.jsx'
import { masterModules } from '../pages/admin/modules.js'
import { config } from './config.js'
import PasswordPage from '../pages/auth/PasswordPage.jsx'
import LecturerPage from '../pages/lecturer/LecturerPage.jsx'

const academicModules = {'/admin/kartu-studi': 'kst', '/admin/tugas': 'tugas', '/admin/penilaian': 'nilai'}

const studentFeatures = {
  '/registrasi': 'courses', '/kartu-studi': 'kst', '/hasil-studi': 'results', '/jadwal-kuliah': 'schedule',
  '/transkrip-nilai': 'transcript', '/tagihan': 'bills', '/keaktifan': 'pkm',
  '/keaktifan/pengajuan': 'proposal', '/tugas': 'tasks',
}
const classModule = { title: 'Kelas Tersedia', group: 'Registrasi', description: 'Kelas mata kuliah pada semester aktif.' }

// Membentuk rute modul dari konfigurasi portal dan menerapkan pembatasan peran pada tiap halaman.
const roleModules = Object.entries(portals).flatMap(([role, portal]) =>
  portal.modules.map((module) => ({
    path: module.path,
    element: (
      <RolePage role={role}>
        {role === 'admin' && !config.useMock && masterModules[module.path] ? (
          <MasterPage key={module.path} module={module} spec={masterModules[module.path]} />
        ) : role === 'admin' && !config.useMock && module.path === '/admin/tagihan' ? (
          <AdminBills />
        ) : (
          role === 'admin' && !config.useMock && academicModules[module.path]
            ? <AcademicPage key={module.path} module={module} kind={academicModules[module.path]} />
            : role === 'mahasiswa' && !config.useMock && studentFeatures[module.path]
              ? <StudentPage key={module.path} module={module} kind={studentFeatures[module.path]} />
              : role === 'dosen' && !config.useMock ? <LecturerPage /> : <ModulePage module={module} />
        )}
      </RolePage>
    ),
  })),
)

export const router = createBrowserRouter([
  {
    element: <RequireSession />,
    children: [
      {
        element: <AppLayout />,
        errorElement: <RouteErrorPage />,
        children: [
          {
            path: '/',
            element: (
              <RolePage role="mahasiswa" redirectHome>
                <HomePage portal="mahasiswa" />
              </RolePage>
            ),
          },
          {
            path: '/admin',
            element: (
              <RolePage role="admin">
                <HomePage portal="admin" />
              </RolePage>
            ),
          },
          {
            path: '/dosen',
            element: (
              <RolePage role="dosen">
                <HomePage portal="dosen" />
              </RolePage>
            ),
          },
          ...roleModules,
          {
            path: passwordModule.path,
            element: <PasswordPage />,
          },
          {
            path: '/registrasi/:kodeMK',
            element: (
              <RolePage role="mahasiswa">
                {config.useMock ? <ModulePage module={classModule} /> : <StudentPage module={classModule} kind="classes" />}
              </RolePage>
            ),
          },
          {
            path: '/dosen/kelas/:id',
            element: (
              <RolePage role="dosen">
                {config.useMock
                  ? <ModulePage module={{ title: 'Detail Kelas Ampuan', group: 'Perkuliahan', description: 'Peserta, RPS, presensi, dan nilai.' }} />
                  : <LecturerPage detail />}
              </RolePage>
            ),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthLayout />,
        errorElement: <RouteErrorPage />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
    ],
  },
])
