import { useEffect, useState } from 'react'

// Menyediakan tanggal untuk tampilan dengan pembaruan berkala.
export function useCurrentDate() {
  const [date, setDate] = useState(() => new Date())
  // Memperbarui tanggal tiap menit dan menghentikan timer ketika komponen dilepas.
  useEffect(() => {
    const timer = window.setInterval(() => setDate(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  return date
}
