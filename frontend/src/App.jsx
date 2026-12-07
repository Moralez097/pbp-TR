import AuthProvider from './auth/AuthProvider.jsx'
import { RouterProvider } from 'react-router-dom'
import { router } from './app/router.jsx'

// Memasang router di dalam penyedia sesi agar semua halaman dapat membaca status login.
export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
