import {useState,useEffect,useRef} from 'react'
import {motion,useMotionValue,useTransform,useReducedMotion} from 'framer-motion'
import {X, Check, MessageCircleMore, Flame, RotateCcw} from 'lucide-react'
import Scene from './Scene'
import messages from './data/gameMessages.json'

function Question({lang,t,item,answer,choose,advance,index}){
  const reduced=useReducedMotion()
  const x=useMotionValue(0)
  const rotate=useTransform(x,[-180,180],[-12,12])
  const tilt=useTransform(x,[-180,180],[22,-22])
  const left=useTransform(x,[-90,-12],[1,0])
  const right=useTransform(x,[12,90],[0,1])
  const answered=answer!==null
  return <>
    <div className="deck">
      {[2,1].map(n=>index+n<messages.length&&<div className="card under" key={n} style={{transform:'translateY('+n*12+'px) scaleX('+(1-.055*n)+')'}}/>)}
      <motion.div className="swipe" initial={reduced?false:{y:16,scale:.95,rotateX:-13}} animate={{y:0,scale:1,rotateX:0}} transition={{type:'spring',stiffness:240,damping:22}} style={{x,rotate:reduced?0:rotate,rotateY:reduced?0:tilt,touchAction:'pan-y'}}
        drag={answered?false:'x'} dragConstraints={{left:0,right:0}} dragElastic={.8} dragSnapToOrigin dragTransition={{bounceStiffness:480,bounceDamping:38}}
        onDragEnd={(_,info)=>{if(Math.abs(info.offset.x)>65)choose(info.offset.x<0)}}>
        <motion.div className="flip" animate={{rotateY:answered&&!reduced?180:0}} transition={reduced?{duration:0}:{type:"spring",stiffness:165,damping:19}}>
          <div className="card face" aria-hidden={answered} style={{visibility:reduced&&answered?'hidden':'visible'}}>
            <div className="gameBadge"><MessageCircleMore size={32}/></div>
            <p>{item[lang]}</p>
            {!answered&&<><motion.b className="stamp bad" style={{opacity:left}}>{t('left')}</motion.b>
            <motion.b className="stamp good" style={{opacity:right}}>{t('right')}</motion.b></>}
          </div>
          {answered&&<div className="card face reverse" style={{transform:reduced?'none':'rotateY(180deg)'}} role="status">
            <h2>{t(item.scam===answer?'correct':'wrong')}</h2>
            <span className={item.scam?'bad':'good'}>{t(item.scam?'left':'right')}</span>
            <p>{t(item.reason)}</p>
          </div>}
        </motion.div>
      </motion.div>
    </div>
    {!answered?<div className="actions" dir="ltr">
      <button className="secondary bad" onClick={()=>choose(true)}><X/>{t('left')}</button>
      <button className="secondary good" onClick={()=>choose(false)}><Check/>{t('right')}</button>
    </div>:<button className="primary" onClick={advance}>{t(index===messages.length-1?'finish':'next')}</button>}
  </>
}
export default function Game({lang,t}){
  const [index,setIndex]=useState(0),[answer,setAnswer]=useState(null),[streak,run]=useState(0),[score,setScore]=useState(0)
  const item=messages[index], reduced=useReducedMotion()
  const pop=useRef(null)
  useEffect(()=>()=>pop.current?.reset(),[])
  function choose(value){
    if(answer!==null)return
    setAnswer(value)
    if(value!==item.scam){run(0);return}
    run(streak+1);setScore(score+1)
    if(!reduced)import('canvas-confetti').then(({default:confetti})=>{ pop.current=confetti;confetti({particleCount:48,spread:65,ticks:95,origin:{y:.58},colors:['#07594f','#f8b641','#6cb6a6'],disableForReducedMotion:true})})
  }
  return <section className="spread game">
    <Scene page="game" t={t} action={answer!==null?index+1:0} hit={answer?-1:1}>
      <h1>{t('gameTitle')}</h1><p>{t('swipe')}</p>
    </Scene>
    <div className="playPane">
    {item?<>
      <div className="row progress"><b dir="ltr">{index+1} / {messages.length}</b><span className="flex items-center gap-2"><Flame key={streak} size={18}/>{t('streak')} {streak}</span></div>
      <div className="track">{messages.map((_,i)=><div key={i} className={i<=index?'filled':''}/>)}</div>
      <Question key={index} {...{lang,t,item,index,choose,answer}} advance={()=>{setAnswer(null);setIndex(index+1)}}/>
    </>:<div className="card mt-8"><h2>{t('done')}</h2><h1 dir="ltr" className="my-8">{score} / {messages.length}</h1><button className="primary" onClick={()=>{run(0);setScore(0);setIndex(0)}}><RotateCcw size={20}/>{t('retry')}</button></div>}
    </div>
  </section>
}
