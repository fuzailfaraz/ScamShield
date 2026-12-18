import { useSettings } from '../lib/settings'
import LEARN from '../data/learn.json'
import MESSAGES from '../data/gameMessages.json'

// Same card for every day, picked by the calendar day
const dayIndex = () => Math.floor(Date.now() / 86400000)

export default function Learn() {
  const { t } = useSettings()
  const scams = MESSAGES.filter((m) => m.label === 'scam')
  const today = scams[dayIndex() % scams.length]
  return (
    <section>
      <h2 className="head text-3xl font-bold mb-3">📚 {t('learnTitle')}</h2>
      <div className="glass rounded-xl3 p-4 mb-4" style={{ borderColor: '#FFC247' }}>
        <h3 className="head font-semibold text-sus">🗓️ {t('sotd')}</h3>
        <p className="mt-2" dir="auto">“{today.text}”</p>
        <p className="text-sm text-mute mt-2">💡 {today.why}</p>
      </div>
      <ul className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4" aria-label={t('learnTitle')}>
        {LEARN.map((c) => (
          <li key={c.code} className="snap-center shrink-0 w-[82%] max-w-xs glass rounded-xl3 p-4">
            <div className="text-4xl" aria-hidden>{c.icon}</div>
            <h3 className="head text-xl font-bold mt-1">{c.title}</h3>
            <h4 className="text-scam font-semibold mt-3">🚩 {t('redFlagsH')}</h4>
            <ul className="list-disc ml-5 text-sm space-y-1 mt-1">{c.flags.map((f) => <li key={f}>{f}</li>)}</ul>
            <h4 className="text-safe font-semibold mt-3">✅ {t('whatDo')}</h4>
            <ul className="list-disc ml-5 text-sm space-y-1 mt-1">{c.todo.map((f) => <li key={f}>{f}</li>)}</ul>
          </li>
        ))}
      </ul>
    </section>
  )
}
