import { GraduationCap } from 'lucide-react'

export default function Brand({ light = false }) {
  return <div className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-icon"><GraduationCap size={22} strokeWidth={2.2} /></span><span>EduAssist<small>ADMINISTRASI BANTUAN</small></span></div>
}
