import { useEffect, useId, useRef } from 'react'
import Button from './Button.jsx'

// Menampilkan konfirmasi sebelum tindakan dijalankan dan menjaga fokus keyboard.
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Lanjutkan',
  onConfirm,
  onClose,
}) {
  const ref = useRef(null)
  const id = useId()
  // Membuka atau menutup dialog sesuai prop open dan menangani fokus.
  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className="confirm-dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => {
        // Meneruskan pembatalan dari keyboard ke penangan dialog.
        event.preventDefault()
        onClose()
      }}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <p id={`${id}-description`}>{description}</p>
      <div className="form-actions">
        <Button variant="secondary" autoFocus onClick={onClose}>
          Batal
        </Button>
        <Button onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  )
}
