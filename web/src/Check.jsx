import Scene from './Scene'
import Token from './Tokens'
import {useRef, useState, useEffect} from 'react'
import {motion, useReducedMotion} from 'framer-motion'
import {Clipboard, X, ScanLine, LockKeyhole, LoaderCircle} from 'lucide-react'

import {examples} from './lib/mock'
import {predict, ApiError} from './lib/api'
import {spring} from './App'

export default function Check({t,lang,text,setText,setResult}){
  const [error,notify]=useState(''), [busy,scan]=useState(false)
  const [action,showResponse]=useState(0)
  const input=useRef(), timer=useRef(), reduced=useReducedMotion()
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function update(value){
    notify(value.length>1000?'limit':'')
    if(value.length<=1000)setText(value)
  }
  async function paste(){
    try{
      const value=await navigator.clipboard.readText()
      if(!value)throw Error()
      update(value)
    }catch{notify('clip')}
    input.current?.focus()
  }
  function tryExample(key){
    showResponse(a=>a+1)
    update(examples[key][lang])
    input.current.scrollTop=0
    if(!reduced)input.current.animate([
      {opacity:.4, transform:'perspective(600px) rotateX(-18deg) translateY(14px)'},
      {opacity:1, transform:'perspective(600px) rotateX(0deg) translateY(0)'}
    ],{duration:360, easing:'cubic-bezier(.18,.78,.19,1)'})
  }
  async function submit(e){
    e.preventDefault()
    if(!text.trim()){notify('empty');input.current.focus();return}
    if(busy)return
    notify('')
    scan(true)
    const minWait=new Promise(r=>timer.current=setTimeout(r,reduced?180:650))
    try{
      const [res]=await Promise.all([predict(text,lang),minWait])
      setResult({text,...res})
    }catch(err){
      notify(err instanceof ApiError?err.code:'server')
    }finally{
      scan(false)
    }
  }
  return <section className="spread">
    <Scene page="check" t={t} action={action} scanning={busy}>
      <h1>{t('title')}<span>{t('accent')}</span></h1>
      <p>{t('sub')}</p>
    </Scene>
    <motion.form className="card scanner" layoutId={reduced?undefined:'message'} onSubmit={submit} transition={spring} aria-busy={busy}>
      <div className="row">
        <label htmlFor="msg" className="flex items-center gap-2"><Token kind="message"/>{t('message')}</label>
        <button type="button" className="paste" disabled={busy} onClick={text?()=>{update('');input.current.focus()}:paste}>
          {text?<X size={16}/>:<Clipboard size={16}/>}{t(text?'clear':'paste')}
        </button>
      </div>
      <div className="entry">
        <textarea id="msg" ref={input} readOnly={busy} spellCheck="false" autoComplete="off" maxLength={1000} placeholder={t('placeholder')} value={text} dir={text?'auto':undefined}
          onChange={e=>update(e.target.value)} onPaste={e=>{if(e.clipboardData.getData('text').length+text.length-e.target.selectionEnd+e.target.selectionStart>1000){e.preventDefault();notify('limit')}}}/>
        <div className="count" dir="ltr">{text.length} / 1000</div>
        {busy&&<div className="beam"/>}
      </div>
      {error&&<p className="error" role="alert">{t(error)}</p>}
      <div className="examples"><span>{t('examples')}</span>
        <div className="choices">
        {['bank','prize','otp'].map(key=>
          <motion.button key={key} type="button" className="chip" whileTap={reduced?{}:{scale:.93}} transition={spring} disabled={busy} aria-pressed={text===examples[key][lang]} onClick={()=>tryExample(key)}>
            <Token kind={key}/>{t(key)}
          </motion.button>)}
        </div>
      </div>
      <motion.button className="primary" disabled={busy} whileTap={reduced?{}:{scale:.985}} transition={spring}>
        {busy?<LoaderCircle className="animate-spin" size={22}/>:<ScanLine size={23}/>}{t(busy?'scanning':'action')}
      </motion.button>
    <div className="privacy"><LockKeyhole size={15}/>{t('private')}</div>
    </motion.form>
  </section>
}
