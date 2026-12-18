import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useSettings } from '../lib/settings'
import MESSAGES from '../data/gameMessages.json'

const BADGES = [
  ['otp_ninja', '🥷', 'OTP Ninja', 'otp', 5], ['lucky_slayer', '🎰', 'Lucky Draw Slayer', 'prize', 4], ['parcel_detective', '🕵️', 'Parcel Detective', 'parcel', 3],
]
const SECS = 15
const ROUND = 10
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

function Card({ msg, onAnswer, disabled, reduce }) {
  const x = useMotionValue(0)
  const rot = useTransform(x, [-200, 200], [-14, 14])
  const scamOp = useTransform(x, [-120, -20], [1, 0])
  const safeOp = useTransform(x, [20, 120], [0, 1])
  return (
    <motion.div drag={disabled || reduce ? false : 'x'} dragSnapToOrigin dragElastic={0.7} style={{ x, rotate: rot }}
      onDragEnd={(_, i) => { if (i.offset.x > 110) onAnswer('safe'); else if (i.offset.x < -110) onAnswer('scam') }}
      className="glass rounded-xl3 p-5 min-h-[220px] flex items-center relative select-none touch-pan-y">
      <motion.span style={{ opacity: scamOp }} className="absolute top-3 left-4 text-scam font-bold head">SCAM</motion.span>
      <motion.span style={{ opacity: safeOp }} className="absolute top-3 right-4 text-safe font-bold head">SAFE</motion.span>
      <p className="text-lg leading-relaxed" dir="auto">{msg.text}</p>
    </motion.div>
  )
}

export default function Game() {
  const { t, xp, bestStreak, badges, counts, set, reduce } = useSettings()
  const [deck, setDeck] = useState(null)
  const [i, setI] = useState(0)
  const [fb, setFb] = useState(null) // {ok, why, timeUp}
  const [left, setLeft] = useState(SECS)
  const [streak, setStreak] = useState(0)
  const [hits, setHits] = useState(0)
  const [gain, setGain] = useState(0)
  const answered = useRef(false)
  const msg = deck?.[i]

  function start() { setDeck(shuffle(MESSAGES).slice(0, ROUND)); setI(0); setFb(null); setStreak(0); setHits(0); setGain(0); setLeft(SECS); answered.current = false }

  function answer(choice) {
    if (!msg || answered.current) return
    answered.current = true
    const ok = choice === msg.label
    const s = ok ? streak + 1 : 0
    const add = ok ? 10 + Math.min(s, 5) * 2 : 0
    setStreak(s); setFb({ ok, why: msg.why, timeUp: choice === null }); setGain((g) => g + add)
    if (ok) { setHits((h) => h + 1); navigator.vibrate?.(30) } else navigator.vibrate?.([80, 40, 80])
    set((p) => {
      const c = { ...p.counts }
      if (ok) c[msg.type] = (c[msg.type] || 0) + 1
      const earned = BADGES.filter(([id, , , type, need]) => (c[type] || 0) >= need && !p.badges.includes(id)).map(([id]) => id)
      return { xp: p.xp + add, bestStreak: Math.max(p.bestStreak, s), counts: c, badges: [...p.badges, ...earned] }
    })
  }
  const next = () => { answered.current = false; setFb(null); setLeft(SECS); setI((n) => n + 1) }

  useEffect(() => {
    if (!msg || fb) return
    if (left <= 0) { answer(null); return }
    const id = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(id)
  }, [left, fb, msg]) // eslint-disable-line

  const finished = deck && i >= deck.length
  useEffect(() => { if (finished && hits >= 8 && !reduce) confetti({ particleCount: 120, spread: 80, origin: { y: 0.4 } }) }, [finished]) // eslint-disable-line
  const level = Math.floor(xp / 100) + 1
  const bar = useMemo(() => xp % 100, [xp])

  const Stats = (
    <div className="glass rounded-2xl p-3 mb-3">
      <div className="flex justify-between text-sm head"><span>⭐ {t('xp')} {xp}</span><span>🔥 {t('streak')} {streak} (best {bestStreak})</span><span>Lv {level}</span></div>
      <div className="h-2 rounded-full bg-line mt-2 overflow-hidden" role="progressbar" aria-valuenow={bar} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-lime transition-all" style={{ width: `${bar}%` }} /></div>
    </div>
  )
  const BadgeRow = (
    <div className="glass rounded-2xl p-3 mt-3">
      <h3 className="head font-semibold mb-2">🏅 {t('badges')}</h3>
      <ul className="grid grid-cols-3 gap-2 text-center text-xs">
        {BADGES.map(([id, icon, name]) => (
          <li key={id} className={`rounded-xl p-2 border border-line ${badges.includes(id) ? 'bg-lime/15' : 'opacity-50'}`}>
            <div className="text-2xl" aria-hidden>{badges.includes(id) ? icon : '🔒'}</div>{name}
            {!badges.includes(id) && <div className="sr-only">{t('locked')}</div>}
          </li>))}
      </ul>
    </div>
  )

  if (!deck || finished) return (
    <section>
      <h2 className="head text-3xl font-bold">🎮 {t('gameTitle')}</h2>
      <p className="text-mute mb-3">{t('gameSub')}</p>
      {Stats}
      {finished && <div className="glass rounded-2xl p-4 text-center mb-3"><div className="head text-xl">{t('done')}</div><div className="text-3xl head text-lime">{hits} / {deck.length}</div><div className="text-mute">+{gain} XP</div></div>}
      <button onClick={start} className="w-full rounded-xl2 py-4 text-lg font-bold head bg-lime text-black">{finished ? t('playAgain') : t('start')}</button>
      {BadgeRow}
    </section>
  )

  return (
    <section>
      {Stats}
      <div className="flex justify-between text-sm text-mute mb-2"><span>{t('round')} {i + 1}/{deck.length}</span><span aria-live="off">⏱️ {left}s</span></div>
      <div className="h-1.5 rounded-full bg-line mb-3 overflow-hidden"><div className="h-full bg-violet" style={{ width: `${(left / SECS) * 100}%`, transition: 'width 1s linear' }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={msg.id} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
          <Card msg={msg} onAnswer={answer} disabled={!!fb} reduce={reduce} />
        </motion.div>
      </AnimatePresence>
      {!fb ? (
        <div className="grid grid-cols-2 gap-3 mt-4">
          <button onClick={() => answer('scam')} className="rounded-xl2 py-4 font-bold head bg-scam text-white">{t('scamBtn')}</button>
          <button onClick={() => answer('safe')} className="rounded-xl2 py-4 font-bold head bg-safe text-black">{t('safeBtn')}</button>
        </div>
      ) : (
        <div className="glass rounded-2xl p-4 mt-4" role="status" style={{ borderColor: fb.ok ? '#3DFFB0' : '#FF3B5C' }}>
          <b className="head">{fb.timeUp ? t('timeUp') : fb.ok ? t('right') : t('wrong')}</b>
          <span className="text-mute"> {msg.label === 'scam' ? '🚨 Scam' : '✅ Safe'}</span>
          <p className="mt-1">{fb.why}</p>
          <button onClick={next} className="mt-3 w-full rounded-xl2 py-3 font-bold bg-violet text-white">{t('next')}</button>
        </div>
      )}
    </section>
  )
}
