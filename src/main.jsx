import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/noto-nastaliq-urdu/400.css' // self-hosted: works offline, no Google request
import '@fontsource-variable/archivo/wdth.css' // display: width axis for condensed + stamp-wide
import '@fontsource-variable/atkinson-hyperlegible-next' // body: built for legibility
import './index.css'
import App from './App.jsx'
import { I18nProvider } from './lib/i18n.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
)
