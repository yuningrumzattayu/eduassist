import axios from 'axios'
import { getToken } from '@/utils/session'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token && !config.skipAuth) config.headers.Authorization = `Bearer ${token}`
  return config
})

const fallbackMessages = {
  401: 'Sesi Anda telah berakhir. Silakan masuk kembali.',
  403: 'Anda tidak memiliki izin untuk mengakses halaman ini.',
  404: 'Data yang diminta tidak ditemukan.',
  409: 'Permintaan tidak dapat diproses karena kondisi data telah berubah.',
  500: 'Terjadi kesalahan pada server. Silakan coba lagi.',
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    if (status === 401 && !error.config?.skipAuth) {
      const sentToken = error.config?.headers?.Authorization?.replace(/^Bearer\s+/i, '')
      if (sentToken && sentToken === getToken()) {
        window.dispatchEvent(new CustomEvent('eduassist:session-expired', { detail: sentToken }))
      }
    }
    error.userMessage = error.response?.data?.message || fallbackMessages[status] ||
      (status >= 500 ? fallbackMessages[500] : 'Tidak dapat terhubung ke server. Periksa koneksi Anda.')
    return Promise.reject(error)
  },
)

export default api
