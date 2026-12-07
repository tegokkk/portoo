import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'

// Run from any directory with: node scripts/render-social-preview.mjs
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.goto(new URL('./social-preview.html', import.meta.url).href)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map(image => image.decode()))
    if (document.documentElement.scrollWidth > 1200 || document.documentElement.scrollHeight > 630) {
      throw new Error('Social preview overflows the 1200 x 630 canvas')
    }
  })
  await page.screenshot({ path: fileURLToPath(new URL('../public/og-image.png', import.meta.url)) })
  console.log('Rendered public/og-image.png (1200 x 630).')
} finally {
  await browser.close()
}
