// Menampilkan ikon vektor untuk tindakan atau navigasi berdasarkan name.
export default function Icon({ name, ...props }) {
  const paths = {
    menu: 'M4 6h16M4 12h16M4 18h16',
    close: 'm6 6 12 12M18 6 6 18',
    arrow: 'M5 12h14m-5-5 5 5-5 5',
    chevron: 'm9 5 7 7-7 7',
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  )
}
