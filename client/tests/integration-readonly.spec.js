import { test, expect } from '@playwright/test'

const roles = [
  { email: '0260000001@demo.eduassist.test', base: '/siswa' },
  { email: 'operator@demo.eduassist.test', base: '/operator' },
  { email: 'assessor@demo.eduassist.test', base: '/asesor' },
  { email: 'admin@demo.eduassist.test', base: '/admin' },
]
async function login(page, email) {
  await page.goto('/login')
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill('KelasDemo2026!')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Beranda', exact: true })).toBeVisible()
}

for (const role of roles) {
  for (const mobile of [false, true]) {
    test(`menu ${role.base} ${mobile ? 'mobile' : 'desktop'}`, async ({ page }) => {
      if (mobile) await page.setViewportSize({ width: 390, height: 844 })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await login(page, role.email)
      if (mobile) await page.getByRole('button', { name: 'Buka menu navigasi' }).click()
      const nav = page.getByRole('navigation', { name: 'Navigasi utama' })
      const links = await nav.locator('a').evaluateAll(elements => elements.map(element => ({ href: element.getAttribute('href'), text: element.textContent.trim() })))
      for (const [index, link] of links.entries()) {
        if (mobile && index > 0) await page.getByRole('button', { name: 'Buka menu navigasi' }).click()
        await nav.getByRole('link', { name: link.text, exact: true }).click()
        await expect(page).toHaveURL(new RegExp(link.href + '$'))
        await expect(page.getByRole('main').locator('h1')).toBeVisible()
        await expect(page.getByText('Halaman dalam persiapan')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(mobile ? 390 : 1280)
      }
      expect(errors).toEqual([])
    })
  }
}

test('ranking kosong dan pesan kesalahan jaringan pada dashboard', async ({ page }) => {
  await login(page, 'assessor@demo.eduassist.test')
  await page.goto('/asesor/ranking')
  await page.getByLabel('Filter tahun ajaran').fill('uji-kosong-0909')
  await page.getByRole('button', { name: 'Terapkan' }).click()
  await expect(page.getByText('Belum ada penilaian')).toBeVisible()
  await page.route('**/api/v1/dashboard/summary', route => route.fulfill({
    status: 500, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Gangguan simulasi' }),
  }))
  await page.goto('/asesor')
  await expect(page.getByRole('alert')).toContainText('Gangguan simulasi')
  await expect(page.getByRole('button', { name: 'Coba lagi' })).toBeVisible()
  await page.unroute('**/api/v1/dashboard/summary')
  await page.getByRole('button', { name: 'Coba lagi' }).click()
  await expect(page.getByText('Total pengajuan', { exact: true })).toBeVisible()
})

test('loading menunggu respons pengajuan sebenarnya', async ({ page }) => {
  await login(page, '0260000001@demo.eduassist.test')
  await page.route('**/api/v1/applications?**', async route => {
    await new Promise(resolve => setTimeout(resolve, 700))
    await route.continue()
  })
  await page.goto('/siswa/pengajuan')
  await expect(page.getByRole('status')).toContainText('Memuat pengajuan')
  await expect(page.getByRole('heading', { name: 'Daftar pengajuan' })).toBeVisible()
  await expect(page.getByRole('status')).toHaveCount(0)
})

test('submit ganda diblokir selama request tertunda', async ({ page }) => {
  await login(page, '0260000001@demo.eduassist.test')
  let posts = 0
  await page.route('**/api/v1/applications', async route => {
    if (route.request().method() !== 'POST') return route.continue()
    posts += 1
    await new Promise(resolve => setTimeout(resolve, 800))
    await route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Konflik simulasi' }) })
  })
  await page.goto('/siswa/pengajuan/baru')
  await page.getByLabel('Tahun ajaran').fill('2099/2100')
  await page.getByLabel('Pendapatan keluarga per bulan (Rp)').fill('1500000')
  await page.getByLabel('Jumlah anggota keluarga').fill('5')
  await page.getByLabel('Jumlah tanggungan').fill('3')
  await page.getByLabel('Kondisi pekerjaan orang tua').selectOption('INFORMAL')
  await page.getByLabel('Kondisi tempat tinggal').selectOption('RENT')
  await page.getByLabel('Nama dokumen SKTM').fill('sktm-simulasi.pdf')
  await page.getByRole('button', { name: 'Kirim pengajuan' }).click()
  await expect(page.getByRole('button', { name: 'Menyimpan...' })).toBeDisabled()
  await expect(page.getByRole('alert')).toContainText('Konflik simulasi')
  expect(posts).toBe(1)
})

test('API baca menegakkan role dan ownership tanpa membocorkan hash', async ({ request }) => {
  const base = 'http://localhost:3000/api/v1'
  const identities = {}
  for (const role of roles) {
    const response = await request.post(base + '/auth/login', { data: { email: role.email, password: 'KelasDemo2026!' } })
    expect(response.status()).toBe(200)
    const payload = await response.json()
    expect(JSON.stringify(payload)).not.toMatch(/password|\\$2[aby]\\$/i)
    identities[role.base] = { Authorization: 'Bearer ' + payload.data.token }
  }
  const checks = [
    ['/auth/me', '/siswa'], ['/students/me', '/siswa'], ['/students', '/operator'],
    ['/applications', '/siswa'], ['/applications', '/operator'], ['/applications/16', '/siswa'],
    ['/applications/16/assessment', '/asesor'], ['/applications/16/survey', '/admin'],
    ['/assessments/rankings', '/asesor'], ['/dashboard/summary', '/admin'],
  ]
  for (const [path, role] of checks) {
    const response = await request.get(base + path, { headers: identities[role] })
    expect(response.status(), path).toBe(200)
    expect(JSON.stringify(await response.json()), path).not.toMatch(/"password"|"passwordHash"|\\$2[aby]\\$/i)
  }
  expect((await request.get(base + '/students', { headers: identities['/siswa'] })).status()).toBe(403)
  expect((await request.get(base + '/assessments/rankings', { headers: identities['/operator'] })).status()).toBe(403)
  expect((await request.get(base + '/applications/2', { headers: identities['/siswa'] })).status()).toBe(403)
  expect((await request.get(base + '/dashboard/summary')).status()).toBe(401)
})
