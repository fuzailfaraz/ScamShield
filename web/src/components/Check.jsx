import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { predict, ApiError } from '../lib/api'
import { useSettings } from '../lib/settings'
import Result from './Result'

const MAX = 1000
const EXAMPLES = [
  ['🎁 Lucky draw', 'Mubarak ho! Aap ka Jeeto Pakistan mein 25 lakh ka inaam nikla hai. Claim ke liye 5000 fee easypaisa karein.'],
  ['🏦 Bank block', 'Dear customer, aap ka HBL account block ho jayega. Abhi apna OTP is number pe bhejein.'],
  ['📦 Parcel fee', 'Aap ka parcel custom mein ruka hai. Delivery fee 350 yahan jama karein: http://tcs-track.xyz'],
  ['💸 Easypaisa galti se', 'Bhai ghalti se 5000 rupay aap ke easypaisa mein chale gaye, please wapas bhej dein.'],
  ['💼 Fake job', 'Ghar bethe rozana 3000 kamayein! Registration fee 500 bhej kar abhi join karein.'],
]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function useTyping(list, on) {
  const [txt, setTxt] = useState('')
  useEffect(() => {
    if (!on) return setTxt(list[0])
    let i = 0, n = 0, dir = 1, timer
    const tick = () => {
      const w = list[i]
      n += dir
      setTxt(w.slice(0, n))
      if (dir === 1 && n >= w.length) { dir = -1; timer = setTimeout(tick, 1400); return }
      if (dir === -1 && n <= 0) { dir = 1; i = (i + 1) % list.length }
      timer = setTimeout(tick, dir === 1 ? 55 : 25)
    }
    timer = setTimeout(tick, 400)
    return () => clearTimeout(timer)
  }, [list, on])
  return txt
}

export default function Check() {
  const { t, lang, reduce } = useSettings()
  const [text, setText] = useState('')
  const [phase, setPhase] = useState('idle') // idle | scanning | result | error
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [hint, setHint] = useState('')
  const taRef = useRef(null)
  const placeholder = useTyping(t('placeholder'), !reduce && !text)
  const asked = useRef('')

  async function run() {
    const msg = text.trim()
    if (!msg) { setHint(t('errEmpty')); taRef.current?.focus(); return }
    if (msg.length > MAX) { setHint(t('errLong')); return }
    setHint(''); setPhase('scanning'); asked.current = msg
    try {
      const [res] = await Promise.all([predict(msg, lang), sleep(reduce ? 0 : 1500)])
      setData(res); setPhase('result')
    } catch (e) {
      const k = e instanceof ApiError ? e.kind : 'server'
      setErr(k === 'timeout' ? t('errTimeout') : k === 'rate' ? t('errRate') : k === 'offline' ? t('errOffline') : k === 'invalid' ? t('errLong') : t('errServer'))
      setPhase('error')
    }
  }
  const reset = () => { setPhase('idle'); setData(null) }

  if (phase === 'result') return <Result data={data} text={asked.current} onAgain={() => { setText(''); reset() }} lang={lang} />

  return (
    <section>
      <h2 className="head text-3xl font-bold leading-tight">{t('title')}</h2>
      <p className="text-mute mt-1 mb-4">{t('sub')}</p>

      <div className="glass rounded-xl3 p-3 relative overflow-hidden">
        <label htmlFor="msg" className="sr-only">{t('yourMsg')}</label>
        <textarea id="msg" ref={taRef} value={text} onChange={(e) => { setText(e.target.value); setHint('') }} maxLength={MAX + 200}
          placeholder={placeholder} rows={7} disabled={phase === 'scanning'} dir="auto"
          className="w-full bg-transparent resize-none outline-none text-base p-2 placeholder:text-mute/70" />
        {phase === 'scanning' && !reduce && <div className="scanline" aria-hidden />}
        <div className="flex items-center justify-between text-xs text-mute px-1">
          <span className={text.length > MAX ? 'text-scam font-semibold' : ''}>{text.length} / {MAX}</span>
          <span className="flex gap-2">
            <button type="button" className="px-3 rounded-full glass" onClick={async () => { try { setText((await navigator.clipboard.readText()).slice(0, MAX + 200)) } catch { taRef.current?.focus() } }}>{t('paste')}</button>
            <button type="button" className="px-3 rounded-full glass" onClick={() => { setText(''); taRef.current?.focus() }}>{t('clear')}</button>
          </span>
        </div>
      </div>
      {hint && <p role="alert" className="text-sus text-sm mt-2">{hint}</p>}

      <motion.button whileTap={reduce ? undefined : { scale: 0.96 }} onClick={run} disabled={phase === 'scanning'}
        className="mt-4 w-full rounded-xl2 py-4 text-lg font-bold head bg-lime text-black disabled:opacity-60 shadow-[0_0_30px_rgba(198,255,61,.35)]">
        {phase === 'scanning' ? t('scanning') : t('checkBtn')}
      </motion.button>

      <AnimatePresence>
        {phase === 'error' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert"
            className="glass rounded-2xl p-4 mt-3 border-scam/50 text-center">
            <p>{err}</p>
            <button onClick={run} className="mt-2 px-5 rounded-full bg-violet text-white font-semibold">{t('retry')}</button>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-xs text-mute mt-4 mb-2">{t('examples')}</p>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map(([label, msg]) => (
          <button key={label} onClick={() => { setText(msg); setHint(''); setPhase('idle') }} className="px-3 rounded-full glass text-sm">{label}</button>
        ))}
      </div>
      <p className="text-center text-sm text-mute mt-6">{t('privacy')}</p>
    </section>
  )
}
