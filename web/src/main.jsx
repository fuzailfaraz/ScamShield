import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import './index.css'
import App from './App'
import { SettingsProvider } from './lib/settings'

createRoot(document.getElementById('root')).render(
  <SettingsProvider><App /></SettingsProvider>,
)
