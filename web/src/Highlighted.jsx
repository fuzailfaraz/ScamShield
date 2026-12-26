import {useState} from 'react'
export default function Highlighted({text,highlights,t}){
  const [selected,select]=useState(null), [hover,setHover]=useState(null)
  const current=hover??selected
  // Offsets from the preview use UTF-16 code units, exactly like String.slice.
  let cursor=0
  const chunks=highlights.map(({start,end,weight},i)=>{
    const prefix=text.slice(cursor,start)
    cursor=end
    return <span key={start}>{prefix}<button className="highlight" type="button" aria-pressed={current===i}
      style={{'--weight':weight,animationDelay:i*110+'ms'}}
      onClick={()=>select(selected===i?null:i)} onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(null)}
      onFocus={()=>setHover(i)} onBlur={()=>setHover(null)}
      onKeyDown={e=>{if(e.key==='Escape'){select(null);setHover(null)}}}
      aria-describedby="hint">{text.slice(start,end)}</button></span>
  })
  return <>
    <div className="quoted" dir="auto">{chunks}{text.slice(cursor)}</div>
    {highlights.length>0&&<div id="hint" role="status" className="hint">{current===null?t('why'):highlights[current].code?t(highlights[current].code+'Tip'):t('modelTip')}</div>}
  </>
}
