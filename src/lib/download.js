// Download a Blob without any network. Works on Android Chrome and desktop;
// on old iOS Safari (no <a download>), opens the file in a new tab instead.

export function supportsDownloadAttr() {
  return typeof document !== 'undefined' && 'download' in document.createElement('a')
}

export function isIOS() {
  if (typeof navigator === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

/** Returns 'downloaded' | 'opened' so the UI can show the right hint. */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  if (supportsDownloadAttr()) {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    return isIOS() ? 'opened' : 'downloaded'
  }
  window.open(url, '_blank')
  setTimeout(() => URL.revokeObjectURL(url), 60000)
  return 'opened'
}

/** Share sheet (iOS "Save Image") if available; else normal download. */
export async function saveOrShare(blob, filename) {
  try {
    const file = new File([blob], filename, { type: blob.type })
    if (isIOS() && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file] })
      return 'shared'
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancelled'
  }
  return downloadBlob(blob, filename)
}
