import {useState} from 'react'
import lessons from './data/learn.json'
import {ChevronDown} from 'lucide-react'
import Scene from './Scene'
import Token from './Tokens'
export default function Learn({t,lang}){
  const [open,select]=useState(0), [action,turn]=useState(0)
  return <section className="spread learn">
    <Scene page="learn" t={t} action={action}><h1>{t('learnTitle')}</h1><p>{t('learnSub')}</p></Scene>
    <div className="card lessons">{lessons.map(({id,...lesson},i)=>
      <div className="lesson" key={id}>
        <button aria-expanded={open===i} aria-controls={'topic-'+id} onClick={()=>{turn(n=>n+1);select(open===i?-1:i)}}>
          <Token kind={id}/>{t(id+'Flag')}<ChevronDown size={19}/>
        </button>
        <p id={'topic-'+id} hidden={open!==i}>{t(id+'Tip')} {lesson[lang]}</p>
      </div>
    )}</div>
  </section>
}
