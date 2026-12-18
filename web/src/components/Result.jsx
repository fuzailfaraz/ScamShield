import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import Gauge, { COLORS } from './Gauge'
import Highlighted from './Highlighted'
import { useSettings } from '../lib/settings'
import { report } from '../lib/api'
import { shareResult } from '../lib/shareCard'
import helplines from '../../config/helplines.json'

const TYPES = {
  prize: '🎁 Prize', account_block: '🔒 Account block', parcel_fee: '📦 Parcel fee', wrong_transfer: '💸 Wrong transfer',
  fake_job: '💼 Fake job', otp_theft: '🔑 OTP theft', impersonation: '🎭 Impersonation', other: '⚠️ Other',
}

export default function Result({ data, text, onAgain, lang }) {
  const { t, reduce } = useSettings()
  const [rep, setRep] = useState('idle') // idle | ask | sending | done | fail
  const [note, setNote] = useState('')
  const v = data.verdict
  const flagKey = lang === 'ur' ? 'label_ur' : lang === 'rur' ? 'label_rur' : 'label_en'

  useEffect(() => {
    if (v === 'scam') navigator.vibrate?.([120, 60, 120])
    if (v === 'safe' && !reduce) confetti({ particleCount: 90, spread: 70, origin: { y: 0.35 }, colors: ['#3DFFB0', '#C6FF3D', '#7C5CFF'], disableForReducedMotion: true })
  }, [v, reduce])

  const anim = reduce ? '' : v === 'scam' ? 'anim-shake' : v === 'suspicious' ? 'anim-wobble' : ''
  const line = v === 'scam' ? t('scamLine') : v === 'suspicious' ? t('susLine') : t('safeLine')

  async function sendReport() {
    setRep('sending')
    try { await report(text); setRep('done') } catch { setRep('fail') }
  }
  async function share() { const ok = await shareResult(v, data.score, data.scam_type); if (!ok) { setNote(t('shareBtnFail')); setTimeout(() => setNote(''), 4000) } }

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }} className="space-y-3">
      <div className={`glass rounded-xl3 p-5 text-center ${anim}`} style={{ borderColor: COLORS[v] }}>
        <h2 className="head text-2xl font-bold" style={{ color: COLORS[v] }}>{t(v === 'suspicious' ? 'suspicious' : v)}</h2>
        <Gauge score={data.score} verdict={v} />
        <p className="mt-2">{line}</p>
        {data.scam_type !== 'none' && (
          <span className="inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold bg-violet/30 border border-violet/60">{t('type')}: {TYPES[data.scam_type] ?? data.scam_type}</span>
        )}
      </div>

      <div className="glass rounded-2xl p-4">
        <h3 className="head font-semibold mb-2">{t('yourMsg')}</h3>
        <Highlighted text={text} highlights={data.highlights} flags={data.flags} verdict={v} />
      </div>

      {data.flags.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <h3 className="head font-semibold mb-2">{t('redFlags')}</h3>
          <ul className="flex flex-wrap gap-2">
            {data.flags.map((f) => <li key={f.code} className="px-3 py-1 rounded-full text-sm border" style={{ borderColor: COLORS[v], background: `${COLORS[v]}22` }}>🚩 {f[flagKey]}</li>)}
          </ul>
        </div>
      )}

      <div className="glass rounded-2xl p-4">
        <h3 className="head font-semibold mb-2">✅ {t('todo')}</h3>
        <ul className="space-y-2">
          {data.advice.map((a, i) => <li key={i} className="flex gap-2"><span aria-hidden>☑️</span><span dir="auto">{a}</span></li>)}
        </ul>
        {v !== 'safe' && (
          <div className="mt-3 text-sm text-mute border-t border-line pt-3">
            <b className="text-ink">{t('helplines')}</b>
            <p>{t('ptaLine')} <b className="text-ink">{helplines.pta_sms.short_code}</b></p>
            <p>{t('nccLine')} <a className="text-lime underline" href={`tel:${helplines.nccia.helpline}`}>{helplines.nccia.helpline}</a></p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button onClick={share} className="rounded-xl2 py-3 font-semibold bg-violet text-white">📤 {t('share')}</button>
        <button onClick={onAgain} className="rounded-xl2 py-3 font-semibold glass">{t('again')}</button>
      </div>
      {note && <p className="text-sm text-sus text-center" role="status">{note}</p>}

      {rep === 'idle' && <button onClick={() => setRep('ask')} className="w-full text-sm text-mute underline">🚩 {t('report')}</button>}
      {rep === 'ask' && (
        <div className="glass rounded-2xl p-3 text-sm">
          <p>{t('reportAsk')}</p>
          <div className="flex gap-2 mt-2">
            <button onClick={sendReport} className="px-4 rounded-full bg-lime text-black font-semibold">{t('yes')}</button>
            <button onClick={() => setRep('idle')} className="px-4 rounded-full glass">{t('no')}</button>
          </div>
        </div>
      )}
      {rep === 'sending' && <p className="text-sm text-mute text-center">…</p>}
      {rep === 'done' && <p className="text-sm text-safe text-center" role="status">{t('reported')}</p>}
      {rep === 'fail' && <p className="text-sm text-sus text-center" role="alert">{t('errServer')}</p>}
      <p className="text-xs text-mute text-center">{t('disclaimer')}</p>
    </motion.section>
  )
}
