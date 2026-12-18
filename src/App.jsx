import { useCallback, useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import BottomNav from './components/BottomNav.jsx'
import Landing from './pages/Landing.jsx'
import Home from './pages/Home.jsx'
import NameCheck from './pages/NameCheck.jsx'
import Mohar from './pages/Mohar.jsx'
import Diary from './pages/Diary.jsx'
import Verify from './pages/Verify.jsx'
import Khatra from './pages/Khatra.jsx'

export const ROUTES = ['landing', 'home', 'namecheck', 'mohar', 'diary', 'verify', 'khatra']

function readRoute() {
  const r = window.location.hash.replace(/^#/, '').split('?')[0]
  return ROUTES.includes(r) ? r : 'landing'
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  // Shared in-memory state (never written to storage):
  const [application, setApplication] = useState(null) // 'visa' | 'hec' | ...
  const [pendingSample, setPendingSample] = useState(false)
  const [nameRows, setNameRows] = useState(null) // Name Check rows survive page switches

  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((r) => {
    if (window.location.hash === '#' + r) setRoute(r)
    else window.location.hash = r
  }, [])

  const app = { route, go, application, setApplication, pendingSample, setPendingSample, nameRows, setNameRows }
  const landing = route === 'landing'

  return (
    <div className="flex min-h-dvh flex-col">
      <Header go={go} overlay={landing} />
      {landing ? (
        <main className="flex-1">
          <Landing app={app} />
        </main>
      ) : (
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-44">
          {route === 'home' && <Home app={app} />}
          {route === 'namecheck' && <NameCheck app={app} />}
          {route === 'mohar' && <Mohar app={app} />}
          {route === 'diary' && <Diary app={app} />}
          {route === 'verify' && <Verify app={app} />}
          {route === 'khatra' && <Khatra app={app} />}
        </main>
      )}
      <BottomNav route={route} go={go} />
    </div>
  )
}
