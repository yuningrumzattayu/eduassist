import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate } from 'react-router'
import { ArrowRight, Eye, EyeOff, GraduationCap, ShieldCheck, ClipboardCheck, ChartNoAxesCombined } from 'lucide-react'
import { login } from '@/store/authSlice'
import { rolePaths } from '@/routes/navigation'
import Brand from '@/components/Brand'
import { Button } from '@/components/ui/button'

export default function LoginPage() {
  const dispatch = useDispatch()
  const { user, status, error, sessionMessage } = useSelector((state) => state.auth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  if (user) return <Navigate to={rolePaths[user.role] || '/tidak-diizinkan'} replace />

  function handleSubmit(event) {
    event.preventDefault()
    dispatch(login({ email, password }))
  }

  return <div className="login-page">
    <div className="login-top"><Brand /><span>PLATFORM BANTUAN PENDIDIKAN</span></div>
    <main className="login-main">
      <section className="login-intro">
        <span className="login-tag"><span className="online-dot" /> SISTEM INFORMASI SEKOLAH</span>
        <h1>Kesempatan belajar<br /><em>untuk setiap siswa.</em></h1>
        <p>Kelola proses bantuan pendidikan dengan lebih tertata, mulai dari pengajuan hingga tindak lanjut.</p>
        <div className="intro-features">
          <div><ClipboardCheck size={19} /><span>Pengajuan lebih teratur</span></div>
          <div><ChartNoAxesCombined size={19} /><span>Penilaian yang transparan</span></div>
          <div><ShieldCheck size={19} /><span>Akses sesuai peran</span></div>
        </div>
      </section>
      <section className="login-card" aria-labelledby="login-title">
        <span className="login-card-icon"><GraduationCap size={26} /></span>
        <h2 id="login-title">Masuk ke EduAssist</h2>
        <p>Gunakan akun sekolah Anda untuk melanjutkan.</p>
        {(error || sessionMessage) && <div className="login-error" role="alert">{error || sessionMessage}</div>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" placeholder="nama@sekolah.sch.id" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label htmlFor="password">Password</label>
          <div className="password-wrap"><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
          <Button type="submit" disabled={status === 'loading'} className="login-submit">{status === 'loading' ? 'Sedang masuk...' : 'Masuk'} <ArrowRight size={18} /></Button>
        </form>
        <div className="login-help"><ShieldCheck size={16} /><span>Akses disesuaikan dengan peran akun Anda.</span></div>
      </section>
    </main>
    <footer className="login-footer"><span>© EduAssist · Bantuan pendidikan</span><span>Dirancang untuk mendukung administrasi sekolah</span></footer>
  </div>
}
