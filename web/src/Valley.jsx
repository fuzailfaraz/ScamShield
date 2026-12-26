import {useReducedMotion} from 'framer-motion'
import {useEffect,useRef} from 'react'

function Cloud({x,y,w}){
  return <svg className="cloud" viewBox="0 0 240 96" style={{left:x,top:y,width:w}}>
    <defs><linearGradient id={'cloud'+y.slice(0,-1)} x2="0" y2="1">
      <stop stopColor="white"/><stop offset="1" stopColor="#fffffa" stopOpacity=".26"/>
    </linearGradient></defs>
    <path d="M1 79Q5 55 36 57C44 20 80 25 87 31C122 -22 188 9 185 52C217 45 230 57 239 81Q120 107 1 79" fill={'url(#cloud'+y.slice(0,-1)+')'}/>
  </svg>
}
function Hill({front=false}){
  return <svg className={front?'ridge near':'ridge far'} viewBox="0 0 1440 540" preserveAspectRatio="none">
    {front?<g>
      <defs>
        <linearGradient id="field" x2=".6" y2=".79"><stop stopColor="#f4f7a8"/><stop offset=".5" stopColor="#b6df88"/><stop offset="1" stopColor="#88cf94"/></linearGradient>
        <linearGradient id="bank" x1=".7" y1="0" x2=".36" y2="1"><stop stopColor="#d6f09b"/><stop offset=".7" stopColor="#84c996"/><stop offset="1" stopColor="#59ad8b"/></linearGradient>
        <linearGradient id="meadow" x2=".18" y2="1"><stop stopColor="#c9ed92"/><stop offset=".6" stopColor="#91d18e"/><stop offset="1" stopColor="#70b995"/></linearGradient>
        <radialGradient id="haze"><stop stopColor="#ffffd7"/><stop offset="1" stopColor="#ffffee" stopOpacity="0"/></radialGradient>
      </defs>
      <path fill="url(#field)" d="M-20 242 Q174 255 333 365 T844 460 L1100 560H-20Z"/>
      <path fill="url(#bank)" d="M1450 217 Q1252 222 990 379 T322 560 H1450Z"/>
      <path fill="url(#meadow)" d="M-20 342 Q196 304 511 422 T1270 550 H-20Z"/>
      <path fill="url(#field)" d="M1450 306 Q1344 338 1211 416 Q1111 482 793 560 H1450Z"/>
      <ellipse cx="710" cy="315" rx="670" ry="273" fill="url(#haze)" opacity=".85"/>
    </g>:<g>
      <defs>
        <linearGradient id="mist" x2="0" y2=".75"><stop stopColor="#88cec9"/><stop offset="1" stopColor="#e8f6dd"/></linearGradient>
        <linearGradient id="stone" x2=".14" y2="1"><stop stopColor="#c3e9e1"/><stop offset=".65" stopColor="#e5f5e6"/></linearGradient>
      </defs>
      <path d="M0 67L65 103 145 31Q163 11 183 30L249 108 289 79 441 207 558 170 697 256 817 221 992 100 1074 131 1250 6 1323 77 1384 23 1440 73V540H0Z" fill="url(#stone)"/>
      <path fill="#f6fff4" opacity=".81" d="M98 73L145 31Q163 11 183 30L228 83 189 63 176 69 160 51 135 69 132 58ZM1187 51L1250 6 1304 59 1267 47 1258 54 1237 36 1218 48 1222 37Z"/>
      <path fill="url(#mist)" opacity=".72" d="M-10 78 Q70 22 247 183 T524 253 Q719 205 914 246 T1247 181 Q1413 49 1460 92 V555H-10Z"/>
      <path fill="url(#mist)" d="M-10 161Q81 148 235 256 T575 325 Q628 340 915 335 T1452 148V555H-10Z"/>
    </g>}
  </svg>
}
function Trees({side}){
  return <svg className={'grove '+side} overflow="visible" viewBox="0 0 360 400">
    <defs>
      <radialGradient id={side+'leaves'} cx=".31" cy=".15" r=".9">
        <stop stopColor="#c0e477"/><stop offset=".42" stopColor="#73c477"/><stop offset=".86" stopColor="#319674"/><stop offset="1" stopColor="#328a6b"/>
      </radialGradient>
      <radialGradient id={side+'shadow'}><stop stopColor="#417c53" stopOpacity=".6"/><stop offset="1" stopColor="#448560" stopOpacity="0"/></radialGradient>
      <linearGradient id={side+'bark'}><stop stopColor="#ac8751"/><stop offset="1" stopColor="#625139"/></linearGradient>
    </defs>
    {[[155,163,.4],[226,195,.29],[38,181,.98],[103,219,.68],[286,329,.33]].map(([x,y,s],i)=><g key={i} transform={'translate('+x+' '+y+') scale('+s+')'}>
      <ellipse cx="26" cy="0" rx="96" ry="12" fill={'url(#'+side+'shadow)'}/>
      <rect x="-9" y="-76" width="18" height="76" rx="7" fill={'url(#'+side+'bark)'}/>
      <path d="M-54 -76 C-54 -127 -27 -215 0 -215 C30 -215 55 -123 55 -76 C55 -17 -54 -17 -54 -76" fill={'url(#'+side+'leaves)'}/>
    </g>)}
    {[[14,339,1.25],[69,347,.73],[1,402,1.45],[124,399,1],[196,412,.65]].map(([x,y,s],i)=><ellipse key={i} cx={x} cy={y} rx={s*62} ry={s*58} fill={'url(#'+side+'leaves)'}/>)}
    {Array.from({length:21},(_,i)=>{
      const x=10+(i*113)%332,y=280+(i*75)%131
      return <g key={i} transform={'translate('+x+' '+y+') scale('+(i%3*.25+.52)+')'}>
        <path d="M0 0 q-12 -3 -15 -16 q14 4 15 16 q1 -13 13 -17 q-3 14 -13 17" fill="#519d5a" opacity=".82"/>
        {i%4===0&&<><path d="M0 0v-24" stroke="#489158" strokeWidth="3"/><circle cy="-25" r="8" fill="white"/><circle cy="-25" r="4" fill="#ffaa32"/></>}
      </g>
    })}
  </svg>
}
export default function Valley({page}){
  const ref=useRef(),reduced=useReducedMotion()
  useEffect(()=>{
    if(reduced)return
    const move=e=>ref.current?.style.setProperty('--shift',((e.clientX/innerWidth-.5)*20).toFixed(1)+'px')
    window.addEventListener('pointermove',move)
    return ()=>window.removeEventListener('pointermove',move)
  },[reduced])
  return <div ref={ref} className={'valley theme-'+page} aria-hidden="true">
    <div className="sky"/>
    <Cloud x="-3%" y="13%" w="18%"/><Cloud x="35%" y="21%" w="11%"/><Cloud x="78%" y="9%" w="23%"/>
    <svg className="birds" viewBox="0 0 130 68">
      <g fill="none" stroke="#488c8a" strokeWidth="3.2" strokeLinecap="round">
        <path d="M8 36q13 -2 20 7q3 -10 16 -14M64 18q9 0 14 6q3 -9 12 -10M80 51q8 -1 13 6q2 -6 11 -9"/>
      </g>
    </svg>
    <Hill/><Hill front/>
    <Trees side="west"/><Trees side="east"/>
  </div>
}
