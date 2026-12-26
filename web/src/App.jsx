import {useState, useLayoutEffect, lazy, Suspense} from 'react'
import {motion, AnimatePresence, useReducedMotion} from 'framer-motion'
import {ScanLine, Gamepad2, BookOpen, Info} from 'lucide-react'
import {direction, languages, labels, translate} from './lib/i18n'
import Valley from './Valley'
import Check from './Check'
import Result from './Result'
import Learn from './Learn'
import About from './About'
const Game=lazy(()=>import('./Game'))
const tabs={check:ScanLine,game:Gamepad2,learn:BookOpen,about:Info}
export const spring={type:'spring', stiffness:380,damping:32}
export function Languages({lang,change,t}){
  return <div role="group" aria-label={t('language')} className="langs" dir="ltr">
    {languages.map((code,i)=><button key={code} lang={['en','ur-Latn','ur'][i]} aria-pressed={code===lang} onClick={()=>change(code)}>{labels[i]}</button>)}
  </div>
}
export default function App(){
  const [lang,change]=useState('en'), [tab,setTab]=useState('check')
  const [text,setText]=useState(''),[result,setResult]=useState(null)
  const t=translate(lang), reduced=useReducedMotion()
  const page=tab==='check'&&result?'result':tab
  useLayoutEffect(()=>{
    document.documentElement.dir=direction(lang)
    document.documentElement.lang=lang==='rur'?'ur-Latn':lang
  },[lang])
  useLayoutEffect(()=>{document.querySelector('.viewport')?.scrollTo(0,0);window.scrollTo(0,0);document.querySelector('main')?.focus({preventScroll:true})},[page])
  const props={lang,change,t}
  return <>
    <Valley page={page}/>
    <div className="viewport"><header><div className="bar">
      <button className="brand" dir="ltr" aria-label="Scam Shield" onClick={()=>{setTab('check');setResult(null)}}><img src="/shield.svg" alt=""/>Scam Shield</button>
      <Languages {...props}/>
    </div></header>
    <main data-page={page} tabIndex={-1}>
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={page} initial={reduced?false:{opacity:0,y:9}} animate={{opacity:1,y:0}} exit={reduced?{}:{opacity:0,y:-6}} transition={{duration:.15}}>
        <Suspense fallback={<div className="loading" role="status">…</div>}>
          {page==='check'&&<Check {...props} {...{text,setText,setResult}}/>}
          {page==='result'&&<Result {...props} result={result} reset={()=>{setResult(null);setText('')}}/>}
          {page==='game'&&<Game {...props}/>}
          {page==='learn'&&<Learn {...props}/>}
          {page==='about'&&<About {...props}/>}
        </Suspense>
      </motion.div>
    </AnimatePresence>
    </main></div>
    <nav className="dock">{Object.entries(tabs).map(([key,Icon])=>
      <motion.button key={key} aria-current={key===tab?'page':undefined} whileTap={reduced?{}:{scale:.96}} onClick={()=>{if(key===tab){document.querySelector('.viewport')?.scrollTo(0,0);window.scrollTo(0,0);if(result&&key==='check')setResult(null)}setTab(key)}}>
      {tab===key&&<motion.span className="activeTab" layoutId="nav-pill" transition={reduced?{duration:0}:spring}/>}
      <Icon size={21}/>{t(key)}</motion.button>)}</nav>
  </>
}
