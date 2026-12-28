// Generate every app icon from resources/icon.png (never redrawn or stretched):
// favicon, PWA icons, Windows .ico, Android launcher icons and splash screens.
//   npm run icons
import sharp from 'sharp'
import pngToIco from 'png-to-ico'
import { readdirSync, existsSync, writeFileSync } from 'node:fs'

const SRC = 'resources/icon.png'
const RES = 'android/app/src/main/res'
const CREAM = '#fdf5e6' // average colour of the icon's border

const { width, height } = await sharp(SRC).metadata()
if (width !== height) throw new Error(`${SRC} non è quadrata (${width}×${height}): non la deformo.`)
if (width < 1024) throw new Error(`${SRC} è ${width}px, servono almeno 1024px.`)

const icon = (size) => sharp(SRC).resize(size, size).png().toBuffer()

// The icon centred on a cream canvas: its own background is the same cream.
async function onCanvas(w, h, iconSize, out) {
  await sharp({ create: { width: w, height: h, channels: 3, background: CREAM } })
    .composite([{ input: await icon(iconSize) }])
    .png()
    .toFile(out)
}

// --- web / PWA / Windows ---
await sharp(SRC).resize(192, 192).png().toFile('public/pwa-192.png')
await sharp(SRC).resize(512, 512).png().toFile('public/pwa-512.png')
await sharp(SRC).resize(180, 180).png().toFile('public/apple-touch-icon.png')
await onCanvas(512, 512, 460, 'public/pwa-maskable-512.png')
writeFileSync('public/favicon.ico', await pngToIco(await Promise.all([16, 32, 48].map(icon))))
writeFileSync('nihongo.ico', await pngToIco(await Promise.all([16, 32, 48, 64, 128, 256].map(icon))))

// --- Android launcher icons ---
const DENSITY = { ldpi: 0.75, mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
for (const [d, k] of Object.entries(DENSITY)) {
  const dir = `${RES}/mipmap-${d}`
  const px = Math.round(48 * k)
  await sharp(SRC).resize(px, px).png().toFile(`${dir}/ic_launcher.png`)
  const circle = Buffer.from(`<svg width="${px}" height="${px}"><circle cx="${px / 2}" cy="${px / 2}" r="${px / 2}"/></svg>`)
  await sharp(await icon(px)).ensureAlpha().composite([{ input: circle, blend: 'dest-in' }]).png().toFile(`${dir}/ic_launcher_round.png`)
  // Adaptive foreground: 108dp canvas; at 88% the drawing stays inside the
  // 66dp safe circle of every launcher mask.
  const fg = Math.round(108 * k)
  await onCanvas(fg, fg, Math.round(fg * 0.88), `${dir}/ic_launcher_foreground.png`)
}

// --- Android splash screens (same sizes as the existing files) ---
let splashes = 0
for (const dir of readdirSync(RES)) {
  const file = `${RES}/${dir}/splash.png`
  if (!existsSync(file)) continue
  const m = await sharp(file).metadata()
  const { width: w, height: h } = m
  const tmp = await sharp({ create: { width: w, height: h, channels: 3, background: CREAM } })
    .composite([{ input: await icon(Math.round(Math.min(w, h) * 0.5)) }])
    .png()
    .toBuffer()
  writeFileSync(file, tmp)
  splashes++
}
console.log(`Icone generate da ${SRC} (${width}×${height}), ${splashes} splash.`)
