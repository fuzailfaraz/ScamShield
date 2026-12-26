import {Languages} from './App'
import Scene from './Scene'
import Token from './Tokens'
export default function About({t,...props}){
  return <section className="spread about">
    <Scene page="about" t={t} action={props.lang}><h1>{t('aboutTitle')}</h1><p>{t('purpose')}</p></Scene>
    <div className="card aboutInfo">
      {['privacy','method','language'].map(kind=><div key={kind}>
        <h2><Token kind={kind}/>{t(kind)}</h2>
        {kind==='language'?<Languages t={t} {...props}/>:<p>{t(kind+'Text')}</p>}
      </div>)}
    </div>
  </section>
}
