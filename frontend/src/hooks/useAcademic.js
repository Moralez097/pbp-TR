import { useEffect, useRef, useState } from 'react'

// Mengambil data untuk path API dan menyediakan data, error, status pemuatan, serta pemicu muat ulang.
export function useResource(request, path) {
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState(null)
  // Mengambil data saat path atau revisi berubah dan mengabaikan hasil yang sudah kedaluwarsa.
  useEffect(() => {
    if (!path) return
    let active = true
    request(path).then(
      (data) => { if (active) setResult({ path, revision, data }) },
      (error) => { if (active) setResult({ path, revision, error }) },
    )
    return () => { active = false }
  }, [request, path, revision])
  const current = result?.path === path && result?.revision === revision ? result : null
  return { data: current?.data, error: current?.error, loading: Boolean(path && !current),
    // Menaikkan revisi untuk meminta data baru dari path yang sama.
    reload: () => setRevision((value) => value + 1) }
}

// Menyediakan status bersama untuk aksi simpan, hapus, atau unggah di halaman akademik.
export function useAcademicAction() {
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState('')
  // Menjalankan operation sekali pada satu waktu, lalu memberi hasilnya ke onSuccess atau menyimpan error.
  async function run(operation, onSuccess) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError(null)
    setNotice('')
    try {
      const response = await operation()
      onSuccess?.(response)
      if (response?.message) setNotice(response.message)
    } catch (failure) {
      setError(failure)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return { run, busy, error, notice }
}

