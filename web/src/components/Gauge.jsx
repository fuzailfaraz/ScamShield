import { animate, useMotionValue, useTransform, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useSettings } from '../lib/settings'

export const COLORS = { scam: '#FF3B5C', suspicious: '#FFC247', safe: '#3DFFB0' }

// Half-circle Scam-o-meter that animates to the score
export default function Gauge({ score, verdict }) {
  const { reduce, t } = useSettings()
  const mv = useMotionValue(0)
  const [shown, setShown] = useState(0)
  const dash = useTransform(mv, (v) => `${(v / 100) * 251.3} 251.3`)
  useEffect(() => {
    const c = animate(mv, score, { duration: reduce ? 0 : 1.1, type: 'spring', bounce: 0.2, onUpdate: (v) => setShown(Math.round(v)) })
    return c.stop
  }, [score, reduce, mv])
  return (
    <div className="relative w-56 mx-auto" role="img" aria-label={`${t('risk')} ${score} / 100`}>
      <svg viewBox="0 0 200 110" className="w-full">
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="var(--line)" strokeWidth="16" strokeLinecap="round" />
        <motion.path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={COLORS[verdict]} strokeWidth="16" strokeLinecap="round" style={{ strokeDasharray: dash }} />
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center">
        <div className="head text-4xl font-bold" style={{ color: COLORS[verdict] }}>{shown}</div>
        <div className="text-xs text-mute">{t('risk')} / 100</div>
      </div>
    </div>
  )
}
