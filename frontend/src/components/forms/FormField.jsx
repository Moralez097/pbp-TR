import { useId } from 'react'

// Menghubungkan label, petunjuk, dan pesan validasi dengan kontrol formulir.
export default function FormField({ label, hint, error, multiline, children, ...inputProps }) {
  const id = useId()
  const describedBy =
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  const props = {
    ...inputProps,
    id,
    'aria-describedby': describedBy,
    'aria-invalid': Boolean(error),
  }
  return (
    <div className="form-field">
      <label htmlFor={id}>
        {label}
        {inputProps.required && <span className="field-required"> (wajib)</span>}
      </label>
      {children ? <select {...props}>{children}</select> : multiline ? <textarea {...props} /> : <input {...props} />}
      {hint && (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
