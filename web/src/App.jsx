import { useState } from 'react'
import { useSettings } from './lib/settings'
import { USE_MOCK } from './lib/api'
import Check from './components/Check'
import Game from './components/Game'
import Learn from './components/Learn'
import About from './components/About'

const TABS = [['check', '🔍'], ['game', '🎮'], ['learn', '📚'], ['about', '🛡️']]

export default function App() {
  const { t, rtl } = useSettings()
  const [tab, setTab] = useState('check')
  return (
    <div className={`mx-auto max-w-md min-h-screen pb px-4 pt-4 md:max-w-xl${rtl ? ' rtl' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
      <header className="flex items-center justify-between mb-3">
        <h1 className="head text-xl font-bold">🛡️ Scam <span className="text-lime">Shield</span></h1>
        {USE_MOCK && <span className="text-[11px] px-2 py-1 rounded-full glass text-mute">{t('mock')}</span>}
      </header>
      <main aria-live="polite">
        {tab === 'check' && <Check />}
        {tab === 'game' && <Game />}
        {tab === 'learn' && <Learn />}
        {tab === 'about' && <About />}
      </main>
      <nav className="fixed bottom-0 inset-x-0 glass border-x-0 border-b-0 z-20" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} aria-label="Main">
        <div className="mx-auto max-w-md md:max-w-xl grid grid-cols-4">
          {TABS.map(([id, icon]) => (
            <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined} aria-label={t(id === 'check' ? 'tabCheck' : id)}
              className={`py-2 flex flex-col items-center text-xs head font-semibold ${tab === id ? 'text-lime' : 'text-mute'}`}>
              <span className="text-xl" aria-hidden>{icon}</span>{t(id === 'check' ? 'tabCheck' : id)}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
