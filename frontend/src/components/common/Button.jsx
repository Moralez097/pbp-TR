// Meneruskan atribut tombol HTML dan menerapkan variasi tampilan yang dipilih.
export default function Button({
  variant = 'primary',
  busy = false,
  disabled = false,
  children,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`button button--${variant} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy ? 'Memproses…' : children}
    </button>
  )
}
