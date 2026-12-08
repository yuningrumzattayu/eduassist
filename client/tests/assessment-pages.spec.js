import { test, expect } from '@playwright/test'

async function login(page, email) {
  await page.goto('/login')
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill('KelasDemo2026!')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Beranda', exact: true })).toBeVisible()
}

test('assessor melihat dashboard, ranking dan validasi rekomendasi', async ({ page }) => {
  await login(page, 'assessor@demo.eduassist.test')
  await expect(page.getByText('Perlu survei', { exact: true })).toBeVisible()
  await page.goto('/asesor/ranking')
  await page.getByLabel('Filter tahun ajaran').fill('8629/8630')
  await page.getByRole('button', { name: 'Terapkan' }).click()
  await expect(page.getByRole('cell', { name: '8629/8630' })).toBeVisible()
  await page.getByRole('link', { name: 'Detail penilaian' }).click()
  await expect(page.getByRole('heading', { name: 'Rekomendasi assessor' })).toBeVisible()
  await page.getByRole('button', { name: 'Simpan rekomendasi' }).click()
  await expect(page.getByRole('alert')).toContainText('Pilih rekomendasi dan isi catatan')
  await expect(page.getByRole('heading', { name: 'Catat survei rumah' })).toHaveCount(0)
})

test('admin membaca keputusan dan survei yang telah selesai tanpa aksi ulang', async ({ page }) => {
  await login(page, 'admin@demo.eduassist.test')
  await page.goto('/admin/pengajuan/16')
  await expect(page.getByRole('heading', { name: 'Hasil survei rumah' })).toBeVisible()
  await expect(page.locator('.status-badge').first()).toHaveText('Disetujui')
  await expect(page.getByRole('button', { name: 'Simpan keputusan' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Simpan rekomendasi' })).toHaveCount(0)
  await page.goto('/admin/ranking')
  await expect(page.getByRole('heading', { name: 'Ranking Penilaian' })).toBeVisible()
})

test('detail penilaian tetap dapat dibaca pada layar mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page, 'assessor@demo.eduassist.test')
  await page.goto('/asesor/pengajuan/17')
  await expect(page.getByRole('heading', { name: 'Detail penilaian' })).toBeVisible()
  await expect(page.getByRole('progressbar', { name: 'Pendapatan per kapita' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
