import {useEffect,useRef} from 'react'
import {useReducedMotion} from 'framer-motion'
import {falcon} from './lib/falcon'

const illustrations={
  check:'/art/check.webp',game:'/art/game.webp',learn:'/art/learn.webp',
  about:'/art/about.webp',scam:'/art/scam.webp',suspicious:'/art/suspicious.webp'
}

export default function Falcon({page,t,action=0,hit=0,scanning=false}){
  const canvas=useRef(), controls=useRef()
  const reduced=useReducedMotion()
  useEffect(()=>{
    const node=canvas.current, box=node.parentNode
    let model,frame,previous=0,start=0,pressed=-5000,scan=-5000,visible=true
    let tx=0,ty=0,x=0,y=0,feedback=0
    function point(e){
      const rect=box.getBoundingClientRect()
      tx=Math.max(-1,Math.min(1,(e.clientX-rect.left-rect.width/2)/(rect.width*.76)))
      ty=Math.max(-1,Math.min(1,(e.clientY-rect.top-rect.height/2)/rect.height))
    }
    function reset(){tx=ty=0}
    function tick(now){
      if(!model||!visible||document.hidden)return
      const p=reduced?1:Math.min(1,(now-pressed)/910)
      const s=reduced?1:Math.min(1,(now-scan)/1070)
      if(!start)start=now
      const elapsed=now-start
      if(!reduced)frame=requestAnimationFrame(tick)
      if(!reduced&&now-previous<30&&elapsed>1200&&p===1&&s===1&&Math.abs(x-tx)+Math.abs(y-ty)<.04)return
      const blend=1-Math.exp(-Math.min(70,now-previous)*.012)
      x+=(tx-x)*blend;y+=(ty-y)*blend;previous=now
      const intro=reduced?0:Math.exp(-elapsed/150)*Math.cos(elapsed/89)
      model.frame(reduced?0:elapsed/1000,x,y,p,s*s*(3-2*s),intro,feedback*Math.sin(p*Math.PI))
      box.dataset.ready='true'
    }
    function resume(){
      cancelAnimationFrame(frame)
      if(visible&&model&&!document.hidden)frame=requestAnimationFrame(tick)
    }
    function resize(){model?.resize();resume()}
    function init(){
      try{model=falcon(node,page);resize()}catch{box.dataset.ready='false'}
    }
    function lose(e){e.preventDefault();cancelAnimationFrame(frame);model=null;box.dataset.ready='false'}
    controls.current={tap(n=0){pressed=performance.now();feedback=n;resume()},scan(){scan=performance.now();resume()}}
    const vis=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()})
    const size=new ResizeObserver(resize)
    size.observe(node);vis.observe(node)
    if(!reduced){
      window.addEventListener('pointermove',point)
      document.addEventListener('pointerleave',reset)
      window.addEventListener('pointerup',reset)
    }
    document.addEventListener('visibilitychange',resume)
    node.addEventListener('webglcontextlost',lose)
    node.addEventListener('webglcontextrestored',init)
    init()
    return ()=>{
      cancelAnimationFrame(frame)
      vis.disconnect();size.disconnect()
      window.removeEventListener('pointermove',point)
      document.removeEventListener('pointerleave',reset)
      window.removeEventListener('pointerup',reset)
      document.removeEventListener('visibilitychange',resume)
      node.removeEventListener('webglcontextlost',lose)
      node.removeEventListener('webglcontextrestored',init)
      model?.dispose()
    }
  },[page,reduced])
  useEffect(()=>{if(action)controls.current?.tap(hit)},[action,hit])
  useEffect(()=>{if(scanning)controls.current?.scan()},[scanning])
  return <div className={'falcon '+page} key={page}>
    <div className="ground"/>
    <img src={illustrations[page]||illustrations.check} alt="" className="still"/>
    <canvas ref={canvas} width="500" height="400" aria-hidden="true"/>
    {!reduced&&<button type="button" aria-label={t('spin')} className="greet" onClick={e=>{
      controls.current?.tap()
      const parent=e.currentTarget.parentNode
      if(parent.dataset.ready!=='true')parent.animate([{transform:'translateY(0)'},{transform:'translateY(-10px) rotate(-6deg)'},{transform:'translateY(0)'}],{duration:500})
    }}/>}
  </div>
}
