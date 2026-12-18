import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { makeT } from './i18n'

// Only settings, XP, streaks and badges are stored. Never message text.
const KEY = 'scamshield.settings.v1'
const DEFAULTS = { lang: 'rur', light: false, reduce: false, large: false, xp: 0, bestStreak: 0, badges: [], counts: {} }
const Ctx = createContext(null)

function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return DEFAULTS }
}

export function SettingsProvider({ children }) {
  const [s, setS] = useState(() => {
    const v = load()
    if (!localStorage.getItem(KEY) && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) v.reduce = true
    return v
  })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode */ } }, [s])
  useEffect(() => {
    const el = document.documentElement
    el.classList.toggle('light', s.light)
    el.classList.toggle('reduce', s.reduce)
    el.classList.toggle('large', s.large)
    el.lang = s.lang === 'ur' ? 'ur' : 'en'
    if (s.lang === 'ur') import('@fontsource/noto-nastaliq-urdu/400.css') // Urdu font only loads when needed
  }, [s])
  const value = useMemo(() => ({ ...s, set: (patch) => setS((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) })), t: makeT(s.lang), rtl: s.lang === 'ur' }), [s])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useSettings = () => useContext(Ctx)
