import { test, expect } from '@playwright/test'

const accounts = [
  { email: '0260000001@demo.eduassist.test', path: '/siswa', title: 'Siswa' },
  { email: 'operator@demo.eduassist.test', path: '/operator', title: 'Operator' },
  { email: 'assessor@demo.eduassist.test', path: '/asesor', title: 'Asesor' },
  { email: 'admin@demo.eduassist.test', path: '/admin', title: 'Admin' },
]

for (const account of accounts) {
  test(`login, pemulihan sesi, pembatasan role, dan logout: ${account.title}`, async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto('/login')
    await page.getByLabel('Email', { exact: true }).fill(account.email)
    await page.getByLabel('Password', { exact: true }).fill('KelasDemo2026!')
    await page.getByRole('button', { name: 'Masuk', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(account.path + '$'), { timeout: 15000 })
    await expect(page.getByRole('heading', { name: 'Beranda', exact: true })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Beranda', exact: true })).toBeVisible()
    const restricted = account.path === '/admin' ? '/siswa' : '/admin'
    await page.goto(restricted)
    await expect(page).toHaveURL(/tidak-diizinkan/)
    await page.getByRole('link', { name: /Kembali ke beranda/ }).click()
    await page.getByRole('button', { name: 'Keluar', exact: true }).click()
    await page.getByRole('button', { name: 'Ya, keluar' }).click()
    await expect(page).toHaveURL(/login/)
    await page.goto(account.path)
    await expect(page).toHaveURL(/login/)
    expect(errors).toEqual([])
  })
}

test('layout mobile membuka dan menutup navigasi', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/login')
  await page.getByLabel('Email', { exact: true }).fill(accounts[0].email)
  await page.getByLabel('Password', { exact: true }).fill('KelasDemo2026!')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(/siswa$/)
  await page.getByRole('button', { name: 'Buka menu navigasi' }).click()
  await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Pengajuan Bantuan', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Halaman dalam persiapan' })).toBeVisible()
})

test('token invalid mengarahkan kembali ke login', async ({ page }) => {
  await page.goto('/login')
  await page.evaluate(() => localStorage.setItem('eduassist.token', 'token-invalid'))
  await page.goto('/siswa')
  await expect(page).toHaveURL(/login/)
  await expect(page.getByRole('alert')).toContainText('Sesi Anda telah berakhir')
})
