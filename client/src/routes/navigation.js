import { LayoutDashboard, ClipboardList, UserRound, UsersRound, ChartNoAxesCombined, ClipboardCheck, Scale } from 'lucide-react'

export const roleNames = { STUDENT: 'Siswa', OPERATOR: 'Operator', ASSESSOR: 'Asesor', ADMIN: 'Admin' }
export const rolePaths = { STUDENT: '/siswa', OPERATOR: '/operator', ASSESSOR: '/asesor', ADMIN: '/admin' }

export const navigation = {
  STUDENT: [
    { label: 'Beranda', path: '/siswa', icon: LayoutDashboard, end: true },
    { label: 'Pengajuan Bantuan', path: '/siswa/pengajuan', icon: ClipboardList },
    { label: 'Profil', path: '/siswa/profil', icon: UserRound },
  ],
  OPERATOR: [
    { label: 'Beranda', path: '/operator', icon: LayoutDashboard, end: true },
    { label: 'Data Siswa', path: '/operator/siswa', icon: UsersRound },
    { label: 'Pengajuan Bantuan', path: '/operator/pengajuan', icon: ClipboardList },
  ],
  ASSESSOR: [
    { label: 'Beranda', path: '/asesor', icon: LayoutDashboard, end: true },
    { label: 'Ranking Penilaian', path: '/asesor/ranking', icon: ChartNoAxesCombined },
    { label: 'Pengajuan', path: '/asesor/pengajuan', icon: ClipboardList },
    { label: 'Survei', path: '/asesor/survei', icon: ClipboardCheck },
  ],
  ADMIN: [
    { label: 'Beranda', path: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Pengajuan', path: '/admin/pengajuan', icon: ClipboardList },
    { label: 'Ranking Penilaian', path: '/admin/ranking', icon: ChartNoAxesCombined },
    { label: 'Keputusan Akhir', path: '/admin/keputusan', icon: Scale },
  ],
}
