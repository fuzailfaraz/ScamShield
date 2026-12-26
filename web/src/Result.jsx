import {useRef,useState} from 'react'
import {motion,useReducedMotion} from 'framer-motion'
import {ShieldCheck,Flag,Share2,Download,X,ScanLine} from 'lucide-react'
import Gauge from './Gauge'
import Scene from './Scene'
import Highlighted from './Highlighted'
import {saveCard} from './lib/shareCard'
import {report, USE_MOCK} from './lib/api'
import lines from '../config/helplines.json'

export default function Result({result,t,lang,reset}){
  const {verdict,score,flags,advice,text}=result
  const reduced=useReducedMotion(), dialog=useRef()
  const [mode,setMode]=useState(''),[allowed,allow]=useState(false),[repStatus,setRepStatus]=useState('')
  const pta=lines.pta_sms?.short_code||lines.PTA||'9000'
  const nccia=lines.nccia?.helpline||lines.NCCIA||'1799'
  function show(key){setMode(key);allow(false);setRepStatus('');dialog.current.showModal()}
  async function sendReport(){
    try{
      await report(text)
      setRepStatus(USE_MOCK?'nothing':'reportSent')
    }catch{
      setRepStatus('reportDisabled')
    }
    setMode('sent')
  }
  return <div className={'spread result '+verdict}>
    <Scene page={verdict} t={t}>
      {USE_MOCK&&<div className="demoLabel">{t('demo')}</div>}
      <h1>{t(verdict)}</h1>
      <p>{t('disclaimer')}</p>
    </Scene>
    <motion.section className="card verdict" layoutId={reduced?undefined:'message'}>
      <div className="summary">
        <Gauge {...{t,score}}/>
        <div><h2><ShieldCheck size={21}/>{t('advice')}</h2><p>{advice||t(verdict+'Advice')}</p></div>
      </div>
      <Highlighted {...result} t={t}/>
      {!!flags.length&&<div className="flags">{flags.map(f=>typeof f==='string'?<span key={f}>{t(f+'Flag')}</span>:<span key={f.code}>{f['label_'+lang]||f.label_en||f.code}</span>)}</div>}
      <div className="actions">
        <button className="secondary" onClick={()=>show('share')}><Share2 size={18}/>{t('share')}</button>
        <button className="secondary" onClick={()=>show('report')}><Flag size={18}/>{t('report')}</button>
      </div>
      <button className="primary" onClick={reset}><ScanLine size={20}/>{t('again')}</button>
    </motion.section>
    <dialog ref={dialog} aria-labelledby="dialogTitle">
      <div className="row mb-4"><h2 id="dialogTitle">{t(mode==='share'?'share':'report')}</h2><button aria-label={t('close')} onClick={()=>dialog.current.close()}><X/></button></div>
      {mode==='share'?<>
        <p>{t('excluded')}</p>
        <button className="primary mt-6" onClick={()=>saveCard({label:t(verdict),score,demo:USE_MOCK?t('demo'):'Scam Shield',lang})}><Download size={19}/>{t('download')}</button>
      </>:<>
        <p>{t('lines')}</p>
        <div className="numbers" dir="ltr"><a href={'sms:'+pta}>PTA {pta}</a><a href={'tel:'+nccia}>NCCIA {nccia}</a></div>
        {mode==='sent'?<p role="status">{t(repStatus||'nothing')}</p>:<>
          <label className="flex gap-3 items-center mb-5"><input type="checkbox" checked={allowed} onChange={e=>allow(e.target.checked)}/>{t('optin')}</label>
          <button className="primary" disabled={!allowed} onClick={sendReport}>{t(USE_MOCK?'simulate':'sendReport')}</button>
        </>}
      </>}
    </dialog>
  </div>
}
