import { test, expect } from '@playwright/test'

async function login(page, email) {
  await page.goto('/login')
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill('KelasDemo2026!')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Beranda', exact: true })).toBeVisible()
}

test('profil siswa, validasi form, dan riwayat', async ({ page }) => {
  await login(page, '0260000001@demo.eduassist.test')
  await page.goto('/siswa/profil')
  await expect(page.getByText('0260000001', { exact: true })).toBeVisible()
  await page.goto('/siswa/pengajuan/baru')
  await page.getByRole('button', { name: 'Kirim pengajuan' }).click()
  await expect(page.getByText('Isi tahun ajaran, maksimal 255 karakter.')).toBeVisible()
  await expect(page.getByText('Isi nama dokumen SKTM, maksimal 255 karakter.')).toBeVisible()
  await page.goto('/siswa/pengajuan')
  await page.getByLabel('Filter tahun ajaran').fill('2026/2027')
  await page.getByRole('button', { name: 'Terapkan' }).click()
  await expect(page.getByRole('cell', { name: '2026/2027' })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Diajukan' })).toBeVisible()
})

test('operator melihat data siswa, ringkasan dan memfilter pengajuan', async ({ page }) => {
  await login(page, 'operator@demo.eduassist.test')
  await expect(page.getByText('Total siswa', { exact: true })).toBeVisible()
  await page.goto('/operator/siswa')
  await expect(page.getByRole('cell', { name: '0260000001', exact: true })).toBeVisible()
  await page.goto('/operator/pengajuan')
  await page.getByLabel('Cari nama atau NISN').fill('0260000001')
  await page.getByLabel('Filter status').selectOption('SUBMITTED')
  await page.getByLabel('Filter tahun ajaran').fill('2026/2027')
  await page.getByRole('button', { name: 'Terapkan' }).click()
  await expect(page.getByRole('cell', { name: '2026/2027' })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Diajukan' })).toBeVisible()
})
