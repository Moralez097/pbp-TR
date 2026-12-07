const messages = {
  401: 'Sesi tidak valid atau telah berakhir. Silakan masuk kembali.',
  403: 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
  404: 'Layanan yang diminta belum tersedia.',
  422: 'Periksa kembali isian Anda.',
  500: 'Layanan sedang mengalami gangguan. Silakan coba lagi.',
}

export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

// Membuat pengirim HTTP dengan alamat dasar, transport, dan batas waktu yang sama.
export function createHttpClient({ baseUrl, transport = fetch, timeout = 10_000 }) {
  // Mengirim data JSON atau FormData, menyertakan token bila ada, lalu membaca JSON atau PDF.
  return async function request(path, { method = 'GET', body, token, expectJson = true, responseType = 'json' } = {}) {
    const multipart = body instanceof FormData
    const accept = responseType === 'pdf' ? 'application/pdf, application/json' : 'application/json'
    const headers = new Headers({ Accept: accept })
    if (token) headers.set('Authorization', `Bearer ${token}`)
    if (body !== undefined && !multipart) headers.set('Content-Type', 'application/json')
    const signal = AbortSignal.timeout(timeout)
    let response
    let data
    try {
      response = await transport(baseUrl + path, {
        method,
        headers,
        credentials: 'omit',
        redirect: 'error',
        signal,
        body: body === undefined || multipart ? body : JSON.stringify(body),
      })
      const contentType = response.headers.get('content-type')?.toLowerCase() ?? ''
      if (response.ok && responseType === 'pdf' && contentType.split(';')[0].trim() === 'application/pdf') {
        return await response.blob()
      }
      if (contentType.includes('json')) {
        try {
          data = await response.json()
        } catch (error) {
          if (signal.aborted || !(error instanceof SyntaxError)) throw error
        }
      }
    } catch {
      throw new ApiError(
        0,
        signal.aborted
          ? 'Layanan terlalu lama merespons. Silakan coba lagi.'
          : 'Tidak dapat terhubung ke layanan. Periksa koneksi dan coba lagi.',
      )
    }

    if (!response.ok) {
      const status = response.status
      const fields =
        status === 422 && data?.errors && typeof data.errors === 'object' ? data.errors : {}
      throw new ApiError(
        status,
        messages[status] ?? (status >= 500 ? messages[500] : 'Permintaan tidak berhasil.'),
        fields,
      )
    }
    if (responseType === 'pdf') throw new ApiError(502, 'Respons server bukan dokumen PDF.')
    if (response.status === 204 || !expectJson) return data
    if (data === undefined) throw new ApiError(502, 'Format respons API tidak sesuai.')
    return data
  }
}
