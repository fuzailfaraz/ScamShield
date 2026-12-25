import { useSettings, } from '../lib/settings'
import { LANGS } from '../lib/i18n'
import helplines from '../../config/helplines.json'

const Toggle = ({ label, on, onClick }) => (
  <button role="switch" aria-checked={on} onClick={onClick} className="flex items-center justify-between w-full py-2">
    <span>{label}</span>
    <span className={`w-12 h-7 rounded-full p-1 transition ${on ? 'bg-lime' : 'bg-line'}`}><span className={`block w-5 h-5 rounded-full bg-white transition ${on ? 'translate-x-5' : ''}`} /></span>
  </button>
)

export default function About() {
  const { t, lang, light, reduce, large, set } = useSettings()
  return (
    <section className="space-y-3">
      <h2 className="head text-3xl font-bold">🛡️ {t('aboutTitle')}</h2>
      <div className="glass rounded-2xl p-4">
        <h3 className="head font-semibold mb-2">{t('how')}</h3>
        <ol className="space-y-2">{['how1', 'how2', 'how3'].map((k, i) => <li key={k} className="flex gap-3"><span className="w-7 h-7 shrink-0 rounded-full bg-violet text-white grid place-items-center head font-bold">{i + 1}</span>{t(k)}</li>)}</ol>
      </div>
      <div className="glass rounded-2xl p-4"><p>🔒 {t('notStored')}</p><p className="text-mute text-sm mt-2">{t('disclaimer')}</p></div>
      <div className="glass rounded-2xl p-4">
        <h3 className="head font-semibold mb-1">{t('settings')}</h3>
        <div role="group" aria-label="Language" className="flex gap-2 my-2">
          {LANGS.map(([id, label]) => <button key={id} onClick={() => set({ lang: id })} aria-pressed={lang === id} className={`flex-1 rounded-full font-semibold ${lang === id ? 'bg-lime text-black' : 'glass'}`}>{label}</button>)}
        </div>
        <Toggle label={`🌙 ${t('dark')}`} on={!light} onClick={() => set({ light: !light })} />
        <Toggle label={`🎞️ ${t('reduce')}`} on={reduce} onClick={() => set({ reduce: !reduce })} />
        <Toggle label={`🔠 ${t('large')}`} on={large} onClick={() => set({ large: !large })} />
      </div>
      <div className="glass rounded-2xl p-4 text-sm">
        <h3 className="head font-semibold mb-1">{t('helplines')}</h3>
        <p>{t('ptaLine')} <b>{helplines.pta_sms.short_code}</b></p>
        <p>{t('nccLine')} <b>{helplines.nccia.helpline}</b></p>
      </div>
      <div className="glass rounded-2xl p-4 text-sm text-mute">
        <h3 className="head font-semibold text-ink mb-1">{t('credits')}</h3>
        <p>Scam Shield: NLP course project by Fuzail, Ali and Ahmed.</p>
        <p className="mt-1">Training data: Roman Urdu Phishing SMS Dataset, Ghufran Siddiq, Zenodo, DOI 10.5281/zenodo.21810885, CC BY 4.0, plus volunteer-written and synthetic messages.</p>
      </div>
    </section>
  )
}
