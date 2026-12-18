import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n.js'

export default function OfflineBadge() {
  const { t } = useI18n()
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return (
    <p role="status" className={`text-xs font-bold ${online ? 'text-tag' : 'text-seal-dark'}`}>
      {online ? t('offline_ok') : t('offline_now')}
    </p>
  )
}
