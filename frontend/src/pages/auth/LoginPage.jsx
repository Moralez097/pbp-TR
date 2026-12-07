import { useState } from 'react'
import PageHeader from '../../components/common/PageHeader.jsx'
import FormField from '../../components/forms/FormField.jsx'
import Button from '../../components/common/Button.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { config } from '../../app/config.js'

// Menampilkan formulir masuk dan umpan balik dari proses autentikasi.
export default function LoginPage() {
  const { login, busy, notice } = useAuth()
  const [fields, setFields] = useState({})
  const [message, setMessage] = useState('')

  // Membaca kredensial dari formulir, meminta login, dan menampilkan kesalahan bila gagal.
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const username = data.get('username').trim()
    const password = data.get('password')
    const errors = {}
    if (!username) errors.username = 'Isi username.'
    if (!password) errors.password = 'Isi password.'
    setFields(errors)
    setMessage('')
    if (Object.keys(errors).length) {
      form.elements.namedItem(Object.keys(errors)[0]).focus()
      return
    }

    try {
      await login({ username, password })
    } catch (error) {
      const fieldErrors = {}
      for (const name of ['username', 'password']) {
        if (Array.isArray(error.fields?.[name]) && typeof error.fields[name][0] === 'string') {
          fieldErrors[name] = error.fields[name][0]
        }
      }
      setFields(fieldErrors)
      setMessage(
        Object.keys(fieldErrors).length
          ? 'Login belum berhasil. Periksa isian Anda.'
          : error.message,
      )
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Akses SIAKAD"
        title="Masuk ke ruang akademik"
        description="Gunakan username dan password akun SIAKAD Anda."
      />
      {notice && (
        <p className="login-notice" role="status">
          {notice}
        </p>
      )}
      <section className="content-panel guide-section">
        {config.useMock && (
          <p className="login-notice">Mode demonstrasi. Gunakan akun fiktif dari README.</p>
        )}
        <form onSubmit={submit} noValidate aria-busy={busy}>
          {message && (
            <p className="login-notice field-error" role="alert">
              {message}
            </p>
          )}
          <FormField
            name="username"
            label="Username"
            required
            autoComplete="username"
            error={fields.username}
            readOnly={busy}
          />
          <FormField
            name="password"
            label="Password"
            required
            type="password"
            autoComplete="current-password"
            error={fields.password}
            readOnly={busy}
          />
          <Button type="submit" busy={busy}>
            Masuk
          </Button>
        </form>
      </section>
    </>
  )
}
