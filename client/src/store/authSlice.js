import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/services/api'
import { getToken, setToken } from '@/utils/session'

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const response = await api.post('/auth/login', credentials, { skipAuth: true })
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.userMessage || 'Gagal masuk.')
  }
})

export const restoreSession = createAsyncThunk('auth/restore', async (_, { rejectWithValue }) => {
  const token = getToken()
  if (!token) return null
  try {
    const response = await api.get('/auth/me')
    if (getToken() !== token) return rejectWithValue({ stale: true })
    return response.data.data.user
  } catch (error) {
    if (getToken() !== token) return rejectWithValue({ stale: true })
    return rejectWithValue({ status: error.response?.status, message: error.userMessage })
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'checking', error: null, sessionMessage: null, restoreRequestId: null },
  reducers: {
    logout(state, action) {
      setToken(null)
      state.user = null
      state.status = 'idle'
      state.error = null
      state.sessionMessage = action.payload || null
      state.restoreRequestId = null
    },
    clearAuthError(state) { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.status = 'loading'; state.error = null; state.sessionMessage = null })
      .addCase(login.fulfilled, (state, action) => {
        setToken(action.payload.token)
        state.user = action.payload.user
        state.status = 'authenticated'
      })
      .addCase(login.rejected, (state, action) => { state.status = 'idle'; state.error = action.payload || 'Gagal masuk.' })
      .addCase(restoreSession.pending, (state, action) => { state.status = 'checking'; state.error = null; state.restoreRequestId = action.meta.requestId })
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (state.restoreRequestId !== action.meta.requestId) return
        state.restoreRequestId = null
        state.user = action.payload
        state.status = action.payload ? 'authenticated' : 'idle'
      })
      .addCase(restoreSession.rejected, (state, action) => {
        if (state.restoreRequestId !== action.meta.requestId) return
        state.restoreRequestId = null
        if (action.payload?.stale) { state.status = 'idle'; return }
        state.user = null
        if (action.payload?.status === 401) {
          setToken(null)
          state.status = 'idle'
          state.sessionMessage = 'Sesi Anda telah berakhir. Silakan masuk kembali.'
        } else {
          state.status = 'restore-error'
          state.error = action.payload?.message || 'Tidak dapat memeriksa sesi.'
        }
      })
  },
})

export const { logout, clearAuthError } = authSlice.actions
export default authSlice.reducer
