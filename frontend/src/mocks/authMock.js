// All identities and credentials below are fictional and exclusive to mock mode.
const period = { id_semester: 1, periode: 1, tahun_ajaran: '2026/2027' }
const program = { prodi: 'Teknik Informatika', fakultas: 'Teknologi Informasi' }
const accounts = {
  'demo.admin': { id_user: 1, role: 'admin' },
  'demo.mahasiswa': {
    id_user: 2,
    role: 'mahasiswa',
    profil: { ...program, nama: 'Nara Pratama', nim: 'DEMO001', batas_sks_maks: 20 },
  },
  'demo.dosen': {
    id_user: 3,
    role: 'dosen',
    profil: { ...program, nama: 'Rani Wicaksana', nid: 'DEMODO01' },
  },
}
const sessions = new Map()
// Membentuk respons JSON simulasi dengan status HTTP yang dipilih.
const json = (data, status = 200) => Response.json(data, { status })

// Menyimulasikan endpoint autentikasi dengan data demo saat mode mock aktif.
export async function mockAuthFetch(url, { method, headers, body, signal }) {
  await new Promise((resolve) => setTimeout(resolve, 220))
  signal.throwIfAborted()
  const path = new URL(url).pathname
  if (method === 'POST' && path.endsWith('/auth/login')) {
    const { username, password } = JSON.parse(body)
    if (!Object.hasOwn(accounts, username) || password !== 'SiakadDemo2!') {
      return json({ errors: { username: ['Username atau password tidak sesuai.'] } }, 422)
    }
    const user = { ...accounts[username], username, semester_aktif: period }
    const token = `siakad-demo-${crypto.randomUUID()}`
    sessions.set(token, user)
    return json({ message: 'Login berhasil.', token, user })
  }

  const token = headers.get('Authorization')?.replace(/^Bearer /, '')
  if (method === 'GET' && path.endsWith('/auth/me')) {
    return sessions.has(token) ? json({ user: sessions.get(token) }) : json({}, 401)
  }
  if (method === 'POST' && path.endsWith('/auth/logout')) {
    return sessions.delete(token) ? json({ message: 'Logout berhasil.' }) : json({}, 401)
  }
  return json({}, 404)
}
