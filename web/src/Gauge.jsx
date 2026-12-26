import {motion,useSpring,useTransform,useReducedMotion} from 'framer-motion'
import {useEffect} from 'react'
function point(angle,r){
  const a=(angle-90)*Math.PI/180
  return [110+r*Math.sin(a),104-r*Math.cos(a)]
}
export default function Gauge({score,t}){
  const reduced=useReducedMotion()
  const dial=useSpring(reduced?score:0,{stiffness:78,damping:15,mass:1})
  useEffect(()=>{if(reduced)dial.jump(score);else dial.set(score)},[score,dial,reduced])
  const num=useTransform(dial,v=>Math.max(0,Math.min(100,Math.round(v))))
  const rotate=useTransform(dial,[0,100],[-90,90])
  const length=useTransform(dial,[0,100],[0,1])
  return <div className="gauge" role="img" aria-label={t('risk')+' '+score+'/100'}>
    <svg viewBox="0 0 220 132" aria-hidden="true">
      <defs>
        <linearGradient id="track" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#c9d5ce"/><stop offset=".6" stopColor="#edf1ed"/><stop offset="1" stopColor="#d6dfd9"/>
        </linearGradient>
      </defs>
      <path d="M18 104 A92 92 0 0 1 202 104" fill="none" stroke="url(#track)" strokeWidth="16" strokeLinecap="round"/>
      <motion.path d="M18 104 A92 92 0 0 1 202 104" fill="none" stroke="var(--signal)" strokeWidth="12" strokeLinecap="round" style={{pathLength:length}}/>
      <motion.path d="M18 104 A92 92 0 0 1 202 104" fill="none" stroke="white" opacity=".38" strokeWidth="2" transform="translate(0 -3)" strokeLinecap="round" style={{pathLength:length}}/>
      {Array.from({length:41},(_,i)=>{
        const [x,y]=point(i*4.5,80),[x2,y2]=point(i*4.5,i%4?76:71)
        return <line key={i} x1={x} y1={y} x2={x2} y2={y2} stroke="#879791" strokeWidth={i%4?1:2}/>
      })}
      <motion.g style={{rotate,originX:'110px',originY:'104px',transformBox:'view-box'}}>
        <path d="M110 28l-7 -19a7 7 0 1 1 14 0z" fill="#122f2d" stroke="white" strokeWidth="1.5"/>
        <circle cx="110" cy="8" r="2.75" fill="white"/>
      </motion.g>
      <text x="18" y="129">0</text><text x="201" y="129">100</text>
    </svg>
    <motion.strong dir="ltr">{num}</motion.strong><span>{t('risk')}</span>
  </div>
}
