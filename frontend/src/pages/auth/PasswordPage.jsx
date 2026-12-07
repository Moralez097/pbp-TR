import { config } from '../../app/config.js'
import { passwordModule } from '../../app/navigation.js'
import { useAuth } from '../../auth/useAuth.js'
import { useAcademicAction } from '../../hooks/useAcademic.js'
import { ActionFeedback } from '../../components/common/AcademicData.jsx'
import Button from '../../components/common/Button.jsx'
import FormField from '../../components/forms/FormField.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import ModulePage from '../ModulePage.jsx'

// Menentukan tampilan penggantian kata sandi berdasarkan mode API.
export default function PasswordPage() {
  const { apiRequest } = useAuth()
  if (config.useMock) return <ModulePage module={passwordModule} />
  return <>
    <PageHeader eyebrow={passwordModule.group} title={passwordModule.title} description={passwordModule.description} />
    <section className="content-panel guide-section"><PasswordForm request={apiRequest} /></section>
  </>
}

// Mengirim kata sandi lama dan baru ke API menggunakan sesi pengguna.
function PasswordForm({ request }) {
  const action = useAcademicAction()
  return <>
    <ActionFeedback action={action} />
    <form onSubmit={(event) => {
      // Mengubah input formulir menjadi data permintaan penggantian kata sandi.
      event.preventDefault()
      const form = event.currentTarget
      const body = Object.fromEntries(new FormData(form))
      void action.run(() => request('/auth/password', { method: 'PUT', body }), () => form.reset())
    }}>
      <FormField label="Password lama" name="password_lama" type="password" autoComplete="current-password" required />
      <FormField label="Password baru" name="password_baru" type="password" autoComplete="new-password" minLength={8} required />
      <FormField label="Konfirmasi password baru" name="password_baru_confirmation" type="password"
        autoComplete="new-password" minLength={8} required />
      <Button type="submit" busy={action.busy}>Simpan password</Button>
    </form>
  </>
}

