import { useState } from 'react'
import { useSettings } from '../lib/settings'
import { COLORS } from './Gauge'

// Shows the ORIGINAL message with highlight spans (JS string offsets). Tap a span to see why.
export default function Highlighted({ text, highlights, flags, verdict }) {
  const { t, lang } = useSettings()
  const [open, setOpen] = useState(null)
  const spans = [...highlights].filter((h) => h.start < h.end && h.end <= text.length).sort((a, b) => a.start - b.start)
  const parts = []
  let pos = 0
  spans.forEach((h, i) => {
    if (h.start < pos) return
    if (h.start > pos) parts.push(<span key={`p${i}`}>{text.slice(pos, h.start)}</span>)
    parts.push(
      <button key={`h${i}`} onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}
        className="inline rounded px-0.5 font-semibold underline decoration-dotted underline-offset-4 align-baseline"
        style={{ background: `${COLORS[verdict]}${Math.round(30 + h.weight * 60).toString(16).padStart(2, '0')}`, minHeight: 0 }}>
        {text.slice(h.start, h.end)}
      </button>)
    pos = h.end
  })
  if (pos < text.length) parts.push(<span key="end">{text.slice(pos)}</span>)
  const shown = open !== null ? spans[open] : null
  const key = lang === 'ur' ? 'label_ur' : lang === 'rur' ? 'label_rur' : 'label_en'
  return (
    <div>
      <p className="whitespace-pre-wrap break-words leading-8" dir="auto">{parts}</p>
      {spans.length > 0 && <p className="text-xs text-mute mt-2">{t('tapWord')}</p>}
      {shown && (
        <div className="glass rounded-2xl p-3 mt-2 text-sm" role="status">
          <b>“{text.slice(shown.start, shown.end)}”</b> · {t('risk')} {Math.round(shown.weight * 100)}%
          <div className="text-mute mt-1">{t('why')}: {flags.filter((f) => !shown.codes || shown.codes.includes(f.code)).map((f) => f[key]).join(' · ') || t('modelWord')}</div>
        </div>
      )}
    </div>
  )
}
