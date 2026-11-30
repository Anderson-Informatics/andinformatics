import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const headers = readFileSync('.output/public/_headers', 'utf8')
const csp = headers.match(/Content-Security-Policy: (.+)/)?.[1]

test('production page hydrates and opens panels under its generated CSP', async ({ page }) => {
  const errors: string[] = []
  page.on('console', message => { if (message.type() === 'error' && /Content Security Policy|violates|Refused to/.test(message.text())) errors.push(message.text()) })
  page.on('pageerror', error => errors.push(error.message))
  await page.route('http://localhost:4318/**', async route => {
    const response = await route.fetch()
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp! } })
  })
  await page.goto('http://localhost:4318/')
  await page.getByRole('button', { name: 'Get in touch' }).first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Close panel' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.getByRole('button', { name: 'Privacy', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Your privacy' })).toBeVisible()
  expect(errors).toEqual([])
})
