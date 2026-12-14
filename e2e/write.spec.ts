import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

async function newText(page: Page, title: string) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByRole('button', { name: 'Neuer Text' }).click()
  await page.getByLabel('Titel des Texts').fill(title)
  return page.getByRole('textbox', { name: 'Text', exact: true })
}

test('Tippen, Einfügen von aussen gesperrt, grosse Einfügung vermerkt', async ({ page }) => {
  const box = await newText(page, 'Aufsatz')
  await box.click()
  await page.keyboard.type('Mein erster Satz.', { delay: 20 })
  await page.keyboard.press('Backspace')
  await page.keyboard.type('!')
  // Einfügen von aussen: Paste-Ereignis mit fremdem Text
  await box.evaluate((el) => {
    const data = new DataTransfer()
    data.setData('text/plain', 'Ein Text aus einer KI, der eingefügt werden soll.')
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
  })
  await expect(page.getByText('Einfügen von aussen ist gesperrt.', { exact: false })).toBeVisible()
  await expect(box).toHaveValue('Mein erster Satz!')
  // Grosse Einfügung ohne Einfügen-Befehl (z. B. eine Erweiterung schreibt Text hinein)
  await page.keyboard.insertText(' Und hier kommt ein langer Block auf einmal.')
  await expect(page.getByText('Grosse Einfügung auf einmal erkannt.', { exact: false })).toBeVisible()
  await expect(page.locator('.stats-line')).toContainText('1 grosse Einfügung')
})

test('Zertifikat ausstellen, herunterladen und prüfen; Änderungen werden erkannt', async ({ page }) => {
  const box = await newText(page, 'Brief')
  await box.click()
  await page.keyboard.type('Liebe Anna, danke für alles.', { delay: 10 })
  await page.getByRole('link', { name: 'Zertifikat' }).click()
  await expect(page.getByText('Dein Zertifikat ist bereit.', { exact: false })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Brief' })).toBeVisible()
  // Urkunde: Verlaufskurve und drei Zahlen; alle Kennzahlen erst nach Aufklappen
  await expect(page.getByRole('img', { name: 'Wie der Text gewachsen ist' })).toBeVisible()
  await expect(page.locator('.highlights')).toContainText('Vermerkekeine')
  await expect(page.getByText('Aktive Schreibzeit')).toBeHidden()
  await page.getByText('Für Prüfende', { exact: false }).click()
  await expect(page.getByText('Aktive Schreibzeit')).toBeVisible()
  const dl = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Zertifikat herunterladen' }).click()
  expect((await dl).suggestedFilename()).toBe('brief-zertifikat.json')
  const json = readFileSync((await (await dl).path())!, 'utf8')
  // Als Puffer übergeben: Pfade mit Umlauten (Testordner) nimmt setInputFiles nicht zuverlässig
  const asFile = (content: string) => ({ name: 'zertifikat.json', mimeType: 'application/json', buffer: Buffer.from(content) })

  await page.goto('/#/pruefen')
  await expect(page.getByRole('heading', { name: 'Zertifikat prüfen' })).toBeVisible()
  await page.locator('input[type=file]').setInputFiles(asFile(json))
  await expect(page.getByText('Echt: Das Zertifikat wurde', { exact: false })).toBeVisible()
  await expect(page.locator('.final-text')).toHaveText('Liebe Anna, danke für alles.')

  // Verlauf abspielen: vom Anfang bis zum ganzen Text
  await page.getByRole('button', { name: 'Abspielen' }).click()
  await expect(page.locator('.replay-text')).toHaveText('Liebe Anna, danke für alles.', { timeout: 10_000 })

  // Text nachträglich geändert
  const cert = JSON.parse(json)
  await page.locator('input[type=file]').setInputFiles(asFile(JSON.stringify({ ...cert, text: 'Liebe Anna, danke für gar nichts.' })))
  await expect(page.getByText('Text und Schreibverlauf passen nicht zusammen', { exact: false })).toBeVisible()
})
