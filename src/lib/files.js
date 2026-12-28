// Hand a generated text file to the user. In a browser it is downloaded; the
// Android WebView can't download blobs, so there the file is written to the
// app cache and passed to the system share sheet (Drive, Files, mail…).

import { Capacitor } from '@capacitor/core'

export const isNative = () => Capacitor.isNativePlatform()

export async function saveTextFile(name, text, mime) {
  if (isNative()) {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([
      import('@capacitor/filesystem'),
      import('@capacitor/share'),
    ])
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
    try {
      await Share.share({ title: name, files: [uri] })
    } catch (e) {
      if (!/cancel/i.test(e?.message || '')) throw e // closing the sheet is fine
    }
    return
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
